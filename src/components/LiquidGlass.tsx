"use client";

import type React from "react";
import { useEffect, useId, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Public props                                                        */
/* ------------------------------------------------------------------ */

export interface LiquidGlassOwnProps {
    borderRadius?: number;
    blur?: number;
    contrast?: number;
    brightness?: number;
    saturation?: number;
    shadowIntensity?: number;
    displacementScale?: number;
    elasticity?: number;
    className?: string;
    style?: React.CSSProperties;
    children?: React.ReactNode;
    filterId?: string;
}

/**
 * Polymorphic props: when `as="button"`, native button props
 * (`onClick`, `disabled`, `type`, `aria-*`, ...) are accepted and typed.
 * When `as` is omitted, defaults to `div`.
 */
export type LiquidGlassProps<C extends React.ElementType = "div"> =
    LiquidGlassOwnProps & {
        as?: C;
    } & Omit<React.ComponentPropsWithoutRef<C>, keyof LiquidGlassOwnProps | "as">;

/* ------------------------------------------------------------------ */
/* Shader helpers                                                      */
/* ------------------------------------------------------------------ */

const XLINK_NS = "http://www.w3.org/1999/xlink";

function smoothStep(a: number, b: number, t: number): number {
    const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
}

function length(x: number, y: number): number {
    return Math.sqrt(x * x + y * y);
}

/** Signed distance field for a rounded rectangle centered at (0, 0). */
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

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export default function LiquidGlass<C extends React.ElementType = "div">({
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
    filterId,
    as,
    ...rest
}: LiquidGlassProps<C>) {
    // Cast to `any` internally so JSX accepts arbitrary native props/spread.
    // The public API is still strictly typed by LiquidGlassProps<C>.
    const Component = (as ?? "div") as React.ComponentType<any>;

    const containerRef = useRef<HTMLElement | null>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const feImageRef = useRef<SVGFEImageElement | null>(null);
    const feDisplacementMapRef = useRef<SVGFEDisplacementMapElement | null>(null);

    const reactId = useId();
    const id =
        filterId ||
        `liquid-glass-${reactId.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

    const [size, setSize] = useState({ width: 300, height: 200 });
    const { width, height } = size;

    const canvasDPI = 1;

    // -----------------------------------------------------------------
    // Track border-box size (NOT contentRect — padding/borders must be
    // included so the filter covers the full painted element).
    // -----------------------------------------------------------------
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;

        const applySize = (w: number, h: number) => {
            const rw = Math.max(1, Math.round(w));
            const rh = Math.max(1, Math.round(h));
            setSize((prev) =>
                prev.width === rw && prev.height === rh
                    ? prev
                    : { width: rw, height: rh }
            );
        };

        const rect = el.getBoundingClientRect();
        applySize(rect.width, rect.height);

        if (typeof ResizeObserver === "undefined") return;

        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const box = entry.borderBoxSize?.[0];
                const w = box ? box.inlineSize : entry.contentRect.width;
                const h = box ? box.blockSize : entry.contentRect.height;
                applySize(w, h);
            }
        });

        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const useDisplacement = displacementScale > 0 && elasticity > 0;

    // -----------------------------------------------------------------
    // Build the displacement map.
    //
    // feDisplacementMap: output = input(x + (R-0.5)*scale, y + (G-0.5)*scale)
    //
    // Encode raw displacement as:
    //   R = dx / (2 * maxAbs) + 0.5
    //   G = dy / (2 * maxAbs) + 0.5
    // and set:
    //   scale = 2 * maxAbs * displacementScale / canvasDPI
    //
    // Per-pixel raw displacement is clamped to avoid huge horizontal
    // offsets on very wide elements (e.g. taskbars).
    // -----------------------------------------------------------------
    useEffect(() => {
        const canvas = canvasRef.current;
        const feImage = feImageRef.current;
        const feDisplacementMap = feDisplacementMapRef.current;
        if (!canvas || !feImage || !feDisplacementMap) return;

        if (!useDisplacement || width <= 0 || height <= 0) {
            feDisplacementMap.setAttribute("scale", "0");
            return;
        }

        const context = canvas.getContext("2d");
        if (!context) return;

        const w = Math.max(1, Math.floor(width * canvasDPI));
        const h = Math.max(1, Math.floor(height * canvasDPI));

        if (canvas.width !== w) canvas.width = w;
        if (canvas.height !== h) canvas.height = h;

        const ds = displacementScale;

        const maxDisplacementPx = Math.min(width, height) * 0.35;
        const maxDisplacementCanvas = maxDisplacementPx * canvasDPI;
        const maxRaw = maxDisplacementCanvas / ds;

        const data = new Uint8ClampedArray(w * h * 4);
        const rawValues = new Float32Array(w * h * 2);
        let maxAbs = 0;
        let rawIndex = 0;

        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const ux = (x + 0.5) / w;
                const uy = (y + 0.5) / h;

                const ix = ux - 0.5;
                const iy = uy - 0.5;

                const distanceToEdge = roundedRectSDF(
                    ix,
                    iy,
                    0.3,
                    0.2,
                    elasticity
                );
                const displacement = smoothStep(0.8, 0, distanceToEdge - 0.15);
                const scaled = smoothStep(0, 1, displacement);

                const px = ix * scaled + 0.5;
                const py = iy * scaled + 0.5;

                let dx = px * w - x;
                let dy = py * h - y;

                if (dx > maxRaw) dx = maxRaw;
                else if (dx < -maxRaw) dx = -maxRaw;

                if (dy > maxRaw) dy = maxRaw;
                else if (dy < -maxRaw) dy = -maxRaw;

                rawValues[rawIndex++] = dx;
                rawValues[rawIndex++] = dy;
                maxAbs = Math.max(maxAbs, Math.abs(dx), Math.abs(dy));
            }
        }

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
        feImage.setAttribute("href", dataUrl);
        feImage.setAttributeNS(XLINK_NS, "xlink:href", dataUrl);

        const scale = (2 * maxAbs * ds) / canvasDPI;
        feDisplacementMap.setAttribute("scale", scale.toString());
    }, [width, height, elasticity, displacementScale, useDisplacement]);

    // -----------------------------------------------------------------
    // Styles
    // -----------------------------------------------------------------
    const filterUrl = useDisplacement ? `url(#${id}_filter) ` : "";
    const backdropFilter = `${filterUrl}blur(${blur}px) contrast(${contrast}) brightness(${brightness}) saturate(${saturation})`;

    const filterStyle: React.CSSProperties = {
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
        ...(shadowIntensity > 0
            ? {
                boxShadow: `0 4px 8px rgba(0, 0, 0, ${shadowIntensity}), 0 -10px 25px inset rgba(0, 0, 0, 0.15)`,
            }
            : {}),
        ...(borderRadius !== undefined
            ? { borderRadius: `${borderRadius}px` }
            : {}),
    };

    const mergedStyle: React.CSSProperties = {
        ...filterStyle,
        ...style,
        // Critical filter props should win even if consumer's style has
        // leftover `backdropFilter: "none"` (as in README example).
        backdropFilter,
        WebkitBackdropFilter: backdropFilter,
    };

    return (
        <>
            {/* Hidden SVG filter */}
            <svg
                ref={svgRef}
                xmlns="http://www.w3.org/2000/svg"
                xmlnsXlink={XLINK_NS}
                width="0"
                height="0"
                style={{
                    position: "fixed",
                    top: 0,
                    left: 0,
                    pointerEvents: "none",
                }}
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

            {/* Hidden canvas for the displacement map */}
            <canvas
                ref={canvasRef}
                width={width * canvasDPI}
                height={height * canvasDPI}
                style={{ display: "none" }}
            />

            {/* Main glass container — polymorphic */}
            <Component
                ref={containerRef as React.Ref<any>}
                className={`liquid-glass ${className}`}
                style={mergedStyle}
                {...rest}
            >
                {children}
            </Component>
        </>
    );
}