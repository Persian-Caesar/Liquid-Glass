"use client";

import type React from "react";
import { useEffect, useId, useRef, useState } from "react";

export interface LiquidGlassProps {
    // Core effect options
    borderRadius?: number;
    blur?: number;
    contrast?: number;
    brightness?: number;
    saturation?: number;
    shadowIntensity?: number;
    displacementScale?: number;
    elasticity?: number;

    // Customization
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;

    // Advanced
    as?: React.ElementType;
    filterId?: string;
}

const XLINK_NS = "http://www.w3.org/1999/xlink";

/** Hermite smoothstep between a and b. */
function smoothStep(a: number, b: number, t: number): number {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
}

function length(x: number, y: number): number {
    return Math.sqrt(x * x + y * y);
}

/**
 * Signed distance field for a rounded rectangle centered at (0, 0).
 * w/h are half-extents in normalized UV space.
 */
function roundedRectSDF(
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number
): number {
    const qx = Math.abs(x) - w + radius;
    const qy = Math.abs(y) - h + radius;
    return (
        Math.min(Math.max(qx, qy), 0) +
        length(Math.max(qx, 0), Math.max(qy, 0)) -
        radius
    );
}

const LiquidGlass: React.FC<LiquidGlassProps> = ({
    // Default matches README ("20"). Pass 0 explicitly for flat panels.
    borderRadius = 20,
    blur = 0.25,
    contrast = 1.2,
    brightness = 1.05,
    saturation = 1.1,
    shadowIntensity = 0.25,
    displacementScale = 1,
    elasticity = 0.6,

    className = "",
    style = {},
    children,
    as: Component = "div",
    filterId,
}) => {
    // Use HTMLElement so the component can be rendered with `as` (div, section, ...).
    const containerRef = useRef<HTMLElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const feImageRef = useRef<SVGFEImageElement | null>(null);
    const feDisplacementMapRef = useRef<SVGFEDisplacementMapElement | null>(null);

    const reactId = useId();
    // Sanitize the React id (it contains ":" by default) for use in SVG ids / URLs.
    const id = filterId || `liquid-glass-${reactId.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

    // Start with a reasonable default; ResizeObserver updates it on mount.
    const [size, setSize] = useState({ width: 300, height: 200 });
    const { width, height } = size;

    // The displacement map is generated at CSS pixel resolution.
    // Increase to window.devicePixelRatio for sharper maps on HiDPI displays if needed.
    const canvasDPI = 1;

    // ---------------------------------------------------------------------
    // 1) Track the element's border-box size.
    //
    // We must use borderBoxSize (not contentRect), otherwise padding/borders
    // make the filter region smaller than the painted element and the edge
    // (e.g. the top-right corner next to the clock) stays outside the effect.
    // ---------------------------------------------------------------------
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const applySize = (w: number, h: number) => {
            const rw = Math.max(1, Math.round(w));
            const rh = Math.max(1, Math.round(h));
            setSize((prev) =>
                prev.width === rw && prev.height === rh ? prev : { width: rw, height: rh }
            );
        };

        // Initial measurement (before ResizeObserver fires).
        const rect = el.getBoundingClientRect();
        applySize(rect.width, rect.height);

        if (typeof ResizeObserver === "undefined") return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                // borderBoxSize is an array in modern browsers.
                const box = entry.borderBoxSize?.[0];
                const w = box ? box.inlineSize : entry.contentRect.width;
                const h = box ? box.blockSize : entry.contentRect.height;
                applySize(w, h);
            }
        });

        resizeObserver.observe(el);
        return () => resizeObserver.disconnect();
    }, []);

    // ---------------------------------------------------------------------
    // 2) Generate the normalized displacement map and apply the scale.
    //
    // feDisplacementMap formula:
    //   output(x, y) = input(
    //     x + (R(x,y) - 0.5) * scale,
    //     y + (G(x,y) - 0.5) * scale
    //   )
    //
    // We encode the raw displacement (dx, dy) as:
    //   R = dx / (2 * maxAbs) + 0.5
    //   G = dy / (2 * maxAbs) + 0.5
    //
    // and set:
    //   scale = 2 * maxAbs * displacementScale / canvasDPI
    //
    // so the final offset is `dx / canvasDPI * displacementScale` in CSS px.
    //
    // Raw displacement is also clamped per-pixel so wide elements (e.g. a
    // taskbar) cannot produce huge horizontal offsets. The clamp is applied
    // in canvas pixels based on the desired maximum CSS-pixel displacement.
    // ---------------------------------------------------------------------
    useEffect(() => {
        const canvas = canvasRef.current;
        const feImage = feImageRef.current;
        const feDisplacementMap = feDisplacementMapRef.current;
        if (!canvas || !feImage || !feDisplacementMap) return;

        const context = canvas.getContext("2d");
        if (!context) return;

        const w = Math.max(1, Math.floor(width * canvasDPI));
        const h = Math.max(1, Math.floor(height * canvasDPI));

        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;

        const ds = Math.max(0, displacementScale);

        // Cap the final displacement to a fraction of the smaller dimension.
        // This keeps the effect consistent for very wide / very short elements.
        const maxDisplacementPx = Math.min(width, height) * 0.35;
        const maxDisplacementCanvas = maxDisplacementPx * canvasDPI;
        const maxRaw = ds > 1e-6 ? maxDisplacementCanvas / ds : 0;

        const data = new Uint8ClampedArray(w * h * 4);
        const rawValues = new Float32Array(w * h * 2);
        let maxAbs = 0;
        let rawIndex = 0;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                // Pixel-center UV in [0, 1].
                const ux = (x + 0.5) / w;
                const uy = (y + 0.5) / h;

                const ix = ux - 0.5;
                const iy = uy - 0.5;

                const distanceToEdge = roundedRectSDF(ix, iy, 0.3, 0.2, elasticity);
                const displacement = smoothStep(0.8, 0, distanceToEdge - 0.15);
                const scaled = smoothStep(0, 1, displacement);

                // Sample position in UV space, then convert to canvas pixels.
                const px = ix * scaled + 0.5;
                const py = iy * scaled + 0.5;

                let dx = px * w - x;
                let dy = py * h - y;

                // Per-pixel clamp so corners on wide elements do not sample
                // hundreds of pixels away (which causes visible artifacts).
                if (maxRaw > 0) {
                    if (dx > maxRaw) dx = maxRaw;
                    else if (dx < -maxRaw) dx = -maxRaw;

                    if (dy > maxRaw) dy = maxRaw;
                    else if (dy < -maxRaw) dy = -maxRaw;
                } else {
                    dx = 0;
                    dy = 0;
                }

                rawValues[rawIndex++] = dx;
                rawValues[rawIndex++] = dy;
                maxAbs = Math.max(maxAbs, Math.abs(dx), Math.abs(dy));
            }
        }

        // Avoid division by zero when displacement is disabled.
        if (!(maxAbs > 1e-6)) maxAbs = 1;

        let valueIndex = 0;
        for (let i = 0; i < data.length; i += 4) {
            const dx = rawValues[valueIndex++];
            const dy = rawValues[valueIndex++];

            const r = dx / (2 * maxAbs) + 0.5;
            const g = dy / (2 * maxAbs) + 0.5;

            data[i] = Math.round(Math.max(0, Math.min(1, r)) * 255);
            data[i + 1] = Math.round(Math.max(0, Math.min(1, g)) * 255);
            data[i + 2] = 0;
            data[i + 3] = 255;
        }

        context.putImageData(new ImageData(data, w, h), 0, 0);

        const dataUrl = canvas.toDataURL();

        // Set both `href` (SVG 2) and `xlink:href` (older Safari) for compatibility.
        feImage.setAttribute("href", dataUrl);
        feImage.setAttributeNS(XLINK_NS, "xlink:href", dataUrl);

        // Final displacement scale in user-space (CSS) pixels.
        const scale = (2 * maxAbs * ds) / canvasDPI;
        feDisplacementMap.setAttribute("scale", scale.toString());
    }, [width, height, elasticity, displacementScale, canvasDPI]);

    const backdropFilter = `url(#${id}_filter) blur(${blur}px) contrast(${contrast}) brightness(${brightness}) saturate(${saturation})`;

    const filterStyle: React.CSSProperties = {
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        boxShadow:
            shadowIntensity > 0
                ? `0 4px 8px rgba(0, 0, 0, ${shadowIntensity}), 0 -10px 25px inset rgba(0, 0, 0, 0.15)`
                : undefined,
    };

    if (borderRadius !== undefined) {
        filterStyle.borderRadius = `${borderRadius}px`;
    }

    return (
        <>
            {/*
             * Hidden SVG filter.
             *
             * IMPORTANT: use `userSpaceOnUse` with the exact border-box size and
             * explicit pixel width/height on `feImage`. Using `objectBoundingBox`
             * with negative margins + percentage `feImage` sizes caused one corner
             * (top-right) to fall outside the generated displacement map.
             */}
            <svg
                ref={svgRef}
                xmlns="http://www.w3.org/2000/svg"
                width="0"
                height="0"
                style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none" }}
            >
                <defs>
                    <filter
                        id={`${id}_filter`}
                        filterUnits="userSpaceOnUse"
                        primitiveUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                        x={0}
                        y={0}
                        width={width}
                        height={height}
                    >
                        <feImage
                            ref={feImageRef}
                            id={`${id}_map`}
                            x={0}
                            y={0}
                            width={width}
                            height={height}
                            preserveAspectRatio="none"
                        />
                        <feDisplacementMap
                            ref={feDisplacementMapRef}
                            in="SourceGraphic"
                            in2={`${id}_map`}
                            xChannelSelector="R"
                            yChannelSelector="G"
                            scale={0}
                        />
                    </filter>
                </defs>
            </svg>

            {/* Hidden canvas used to build the displacement map. */}
            <canvas
                ref={canvasRef}
                width={width * canvasDPI}
                height={height * canvasDPI}
                style={{ display: "none" }}
            />

            {/* Main glass container — fully stylable by the consumer. */}
            <Component
                ref={containerRef as React.Ref<any>}
                className={`liquid-glass ${className}`}
                style={{
                    ...filterStyle,
                    ...style,
                }}
            >
                {children}
            </Component>
        </>
    );
};

export default LiquidGlass;