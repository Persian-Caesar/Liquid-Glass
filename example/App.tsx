"use client";

import {
    useEffect,
    useState,
    type ReactNode,
} from "react";
import { LiquidGlass } from "@persian-caesar/liquid-glass";

/* =====================================================================
 * DESIGN TOKENS
 * ===================================================================== */

const FOCUS_RING =
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950";

/* =====================================================================
 * BACKGROUNDS — gradients + curated Unsplash imagery
 * ===================================================================== */

type BackgroundId = "gradient" | "aurora" | "ocean" | "hills" | "abstract" | "grid";

interface BackgroundOption {
    id: BackgroundId;
    label: string;
    url?: string;
}

const BACKGROUNDS: BackgroundOption[] = [
    { id: "gradient", label: "Gradient" },
    {
        id: "aurora",
        label: "Aurora",
        url: "/images/bg-aurora.jpg",
    },
    {
        id: "ocean",
        label: "Ocean",
        url: "/images/bg-ocean.jpg",
    },
    {
        id: "abstract",
        label: "Abstract",
        url: "/images/bg-abstract.jpg",
    },
    {
        id: "hills",
        label: "Hills",
        url: "/images/bg-hills.png",
    },
    { id: "grid", label: "Grid" },
];

function Background({ id }: { id: BackgroundId }) {
    const option = BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];

    return (
        <div className="fixed inset-0 h-full w-full -z-10 overflow-hidden bg-slate-950">
            {/* Base gradient */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse 80% 60% at 50% -10%, #0e7490 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 90% 110%, #7e22ce 0%, transparent 55%), linear-gradient(180deg, #020617 0%, #0f172a 100%)",
                }}
            />

            {/* Colored blobs (always visible, tinted by image if any) */}
            <div className="pointer-events-none absolute inset-0 opacity-70">
                <div
                    className="absolute -top-40 -left-32 h-[46rem] w-[46rem] rounded-full blur-[120px]"
                    style={{
                        background:
                            "conic-gradient(from 120deg, #22d3ee, #6366f1, #ec4899, #22d3ee)",
                    }}
                />
                <div
                    className="absolute -bottom-48 -right-32 h-[42rem] w-[42rem] rounded-full blur-[120px]"
                    style={{
                        background:
                            "conic-gradient(from 20deg, #f43f5e, #eab308, #22d3ee, #f43f5e)",
                    }}
                />
            </div>

            {/* Optional image overlay */}
            {option.url && (
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url("${option.url}")`,
                        opacity: 0.55,
                    }}
                />
            )}

            {/* Grid pattern */}
            {id === "grid" && (
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
                        backgroundSize: "56px 56px",
                    }}
                />
            )}

            {/* Vignette */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        "radial-gradient(ellipse at center, transparent 40%, rgba(2,6,23,0.85) 100%)",
                }}
            />
        </div>
    );
}

/* =====================================================================
 * LAYOUT PRIMITIVES
 * ===================================================================== */

function Section({
    id,
    number,
    title,
    description,
    children,
}: {
    id: string;
    number: string;
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <section id={id} className="scroll-mt-24 space-y-8">
            <header className="space-y-2">
                <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs tracking-widest text-cyan-400/80">
                        {number}
                    </span>
                    <h2 className="text-2xl font-semibold tracking-tight text-white">
                        {title}
                    </h2>
                </div>
                {description && (
                    <p className="max-w-2xl text-sm leading-relaxed text-white/50">
                        {description}
                    </p>
                )}
            </header>
            {children}
        </section>
    );
}

function Demo({
    label,
    hint,
    children,
    tall,
}: {
    label: string;
    hint?: string;
    children: ReactNode;
    tall?: boolean;
}) {
    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-2 px-1">
                <span className="text-xs font-medium text-white/70">{label}</span>
                {hint && (
                    <span className="truncate text-[10px] text-white/35">{hint}</span>
                )}
            </div>
            <div
                className={`flex items-center justify-center rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 ${tall ? "min-h-[220px]" : "min-h-[120px]"
                    }`}
            >
                {children}
            </div>
        </div>
    );
}

function Chip({
    active,
    onClick,
    children,
}: {
    active?: boolean;
    onClick?: () => void;
    children: ReactNode;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${FOCUS_RING} ${active
                ? "border-cyan-400/60 bg-cyan-400/15 text-cyan-200"
                : "border-white/10 bg-white/[0.03] text-white/60 hover:border-white/25 hover:text-white"
                }`}
        >
            {children}
        </button>
    );
}

function Slider({
    label,
    value,
    min,
    max,
    step = 0.01,
    onChange,
}: {
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    onChange: (v: number) => void;
}) {
    return (
        <label className="flex items-center gap-3 text-xs">
            <span className="w-32 shrink-0 font-mono text-white/70">{label}</span>
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-cyan-400"
            />
            <span className="w-12 shrink-0 text-right font-mono tabular-nums text-cyan-300">
                {value.toFixed(2)}
            </span>
        </label>
    );
}

/* =====================================================================
 * ICONS — tiny inline SVGs (no external dependency)
 * ===================================================================== */

function Icon({
    name,
    size = 16,
    className = "",
}: {
    name:
    | "search"
    | "mail"
    | "lock"
    | "user"
    | "check"
    | "x"
    | "chevron"
    | "sun"
    | "moon"
    | "bell"
    | "volume"
    | "wifi"
    | "clock"
    | "arrow-right"
    | "plus"
    | "eye"
    | "eye-off"
    | "folder"
    | "github"
    | "sparkles"
    | "loader";
    size?: number;
    className?: string;
}) {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.75,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        className,
    };

    switch (name) {
        case "search":
            return (
                <svg {...common}>
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                </svg>
            );
        case "mail":
            return (
                <svg {...common}>
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                </svg>
            );
        case "lock":
            return (
                <svg {...common}>
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
            );
        case "user":
            return (
                <svg {...common}>
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21a8 8 0 0 1 16 0" />
                </svg>
            );
        case "check":
            return (
                <svg {...common}>
                    <path d="m5 12 5 5 9-11" />
                </svg>
            );
        case "x":
            return (
                <svg {...common}>
                    <path d="M6 6l12 12M18 6 6 18" />
                </svg>
            );
        case "chevron":
            return (
                <svg {...common}>
                    <path d="m6 9 6 6 6-6" />
                </svg>
            );
        case "sun":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
            );
        case "moon":
            return (
                <svg {...common}>
                    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                </svg>
            );
        case "bell":
            return (
                <svg {...common}>
                    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10 21a2 2 0 0 0 4 0" />
                </svg>
            );
        case "volume":
            return (
                <svg {...common}>
                    <path d="M11 5 6 9H2v6h4l5 4V5Z" />
                    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
                </svg>
            );
        case "wifi":
            return (
                <svg {...common}>
                    <path d="M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01" />
                </svg>
            );
        case "clock":
            return (
                <svg {...common}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                </svg>
            );
        case "arrow-right":
            return (
                <svg {...common}>
                    <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
            );
        case "plus":
            return (
                <svg {...common}>
                    <path d="M12 5v14M5 12h14" />
                </svg>
            );
        case "eye":
            return (
                <svg {...common}>
                    <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
            );
        case "eye-off":
            return (
                <svg {...common}>
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a3 3 0 0 0 4.2 4.2" />
                    <path d="M6.5 6.5C4.4 7.9 2 12 2 12s4 7 10 7c1.8 0 3.4-.6 4.8-1.4M17.9 17.9C19.7 16.6 22 12 22 12s-4-7-10-7c-.9 0-1.8.2-2.6.4" />
                </svg>
            );
        case "folder":
            return (
                <svg {...common}>
                    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                </svg>
            );
        case "github":
            return (
                <svg {...common}>
                    <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
                </svg>
            );
        case "sparkles":
            return (
                <svg {...common}>
                    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />
                </svg>
            );
        case "loader":
            return (
                <svg {...common} className={`animate-spin ${className}`}>
                    <path d="M21 12a9 9 0 1 1-6.2-8.6" />
                </svg>
            );
    }
}

/* =====================================================================
 * HEADER — sticky navigation
 * ===================================================================== */

const NAV_ITEMS = [
    { id: "hero", label: "Overview" },
    { id: "buttons", label: "Buttons" },
    { id: "inputs", label: "Inputs" },
    { id: "forms", label: "Forms" },
    { id: "dialogs", label: "Dialogs" },
    { id: "windows", label: "Windows" },
    { id: "comparison", label: "Compare" },
    { id: "presets", label: "Presets" },
];

function Header() {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <header
            className={`sticky top-0 z-40 transition-colors ${scrolled ? "border-b border-white/5" : "border-b border-transparent"
                }`}
        >
            <LiquidGlass
                borderRadius={0}
                blur={1.5}
                contrast={1.1}
                brightness={1.02}
                saturation={1.1}
                shadowIntensity={0}
                displacementScale={0}
                elasticity={0}
                className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
                style={{ background: "rgba(2, 6, 23, 0.55)" }}
            >
                <a
                    href="#hero"
                    className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-white ${FOCUS_RING}`}
                >
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/30">
                        <Icon name="sparkles" size={15} />
                    </span>
                    <span>Liquid Glass</span>
                </a>

                <nav className="hidden items-center gap-1 md:flex">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.id}
                            href={`#${item.id}`}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white ${FOCUS_RING}`}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                <a
                    href="https://github.com/Persian-Caesar/Liquid-Glass"
                    target="_blank"
                    rel="noreferrer noopener"
                    className={`flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white ${FOCUS_RING}`}
                >
                    <Icon name="github" size={14} />
                    <span className="hidden sm:inline">GitHub</span>
                </a>
            </LiquidGlass>
        </header>
    );
}

/* =====================================================================
 * HERO — live playground
 * ===================================================================== */

interface PlaygroundConfig {
    blur: number;
    contrast: number;
    brightness: number;
    saturation: number;
    shadowIntensity: number;
    displacementScale: number;
    elasticity: number;
    borderRadius: number;
}

const DEFAULT_CONFIG: PlaygroundConfig = {
    blur: 0.5,
    contrast: 1.2,
    brightness: 1.05,
    saturation: 1.1,
    shadowIntensity: 0.25,
    displacementScale: 1,
    elasticity: 0.6,
    borderRadius: 24,
};

function Hero() {
    const [config, setConfig] = useState<PlaygroundConfig>(DEFAULT_CONFIG);
    const [bg, setBg] = useState<BackgroundId>("gradient");
    const [copied, setCopied] = useState(false);

    const set = <K extends keyof PlaygroundConfig>(
        key: K,
        value: PlaygroundConfig[K]
    ) => setConfig((c) => ({ ...c, [key]: value }));

    const copyConfig = () => {
        const json = JSON.stringify(config, null, 2);
        navigator.clipboard?.writeText(json).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
        });
    };

    return (
        <section id="hero" className="scroll-mt-24 space-y-10">
            <Background id={bg} />

            {/* Title block */}
            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-white/60">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    Live playground
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                    Liquid Glass
                </h1>
                <p className="max-w-2xl text-base leading-relaxed text-white/60">
                    A real-time glassmorphism effect for React powered by SVG
                    displacement maps and canvas. Every surface you see on this page is
                    rendered by the same component — tweak the sliders to see how each
                    parameter bends the light.
                </p>
                <div className="flex flex-wrap gap-2">
                    {[
                        "React 18 & 19",
                        "TypeScript",
                        "Tree-shakable",
                        "Zero runtime deps",
                    ].map((t) => (
                        <span
                            key={t}
                            className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[10px] font-medium text-white/60"
                        >
                            {t}
                        </span>
                    ))}
                </div>
            </div>

            {/* Playground */}
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                {/* Preview */}
                <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden rounded-3xl border border-white/5">
                    {/* Background controls (floating) */}
                    <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-1.5">
                        {BACKGROUNDS.map((b) => (
                            <Chip
                                key={b.id}
                                active={bg === b.id}
                                onClick={() => setBg(b.id)}
                            >
                                {b.label}
                            </Chip>
                        ))}
                    </div>

                    <LiquidGlass
                        {...config}
                        className="flex min-h-[300px] w-full max-w-xl flex-col items-center justify-center gap-5 p-10 text-white"
                        style={{ background: "rgba(255, 255, 255, 0.08)" }}
                    >
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-cyan-200/80">
                            <Icon name="sparkles" size={14} />
                            Preview
                        </div>
                        <h2 className="text-center text-2xl font-bold">
                            Hello, Liquid Glass
                        </h2>
                        <p className="max-w-md text-center text-sm text-white/70">
                            The edges refract the background while the centre stays clear.
                            Drag the sliders to change the effect in real time.
                        </p>
                        <div className="mt-2 flex gap-2">
                            {[
                                "bg-amber-300/80",
                                "bg-amber-600/80",
                                "bg-rose-500/80",
                                "bg-cyan-400/80",
                            ].map((c) => (
                                <div key={c} className={`h-14 w-14 rounded-xl ${c}`} />
                            ))}
                        </div>
                    </LiquidGlass>
                </div>

                {/* Controls */}
                <aside className="space-y-3 rounded-2xl border border-white/10 bg-slate-950/60 p-5 backdrop-blur-xl">
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-white/40">
                            Props
                        </span>
                        <button
                            type="button"
                            onClick={copyConfig}
                            className={`rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-white/60 transition-colors hover:border-cyan-400/50 hover:text-cyan-200 ${FOCUS_RING}`}
                        >
                            {copied ? "copied ✓" : "copy json"}
                        </button>
                    </div>

                    <div className="space-y-2.5 pt-1">
                        <Slider
                            label="borderRadius"
                            value={config.borderRadius}
                            min={0}
                            max={80}
                            step={1}
                            onChange={(v) => set("borderRadius", v)}
                        />
                        <Slider
                            label="blur"
                            value={config.blur}
                            min={0}
                            max={4}
                            onChange={(v) => set("blur", v)}
                        />
                        <Slider
                            label="contrast"
                            value={config.contrast}
                            min={0.5}
                            max={2}
                            onChange={(v) => set("contrast", v)}
                        />
                        <Slider
                            label="brightness"
                            value={config.brightness}
                            min={0.5}
                            max={2}
                            onChange={(v) => set("brightness", v)}
                        />
                        <Slider
                            label="saturation"
                            value={config.saturation}
                            min={0}
                            max={2}
                            onChange={(v) => set("saturation", v)}
                        />
                        <Slider
                            label="shadowIntensity"
                            value={config.shadowIntensity}
                            min={0}
                            max={1}
                            onChange={(v) => set("shadowIntensity", v)}
                        />
                        <Slider
                            label="displacementScale"
                            value={config.displacementScale}
                            min={0}
                            max={4}
                            onChange={(v) => set("displacementScale", v)}
                        />
                        <Slider
                            label="elasticity"
                            value={config.elasticity}
                            min={0}
                            max={1.5}
                            onChange={(v) => set("elasticity", v)}
                        />
                    </div>

                    <div className="border-t border-white/10 pt-3">
                        <button
                            type="button"
                            onClick={() => setConfig(DEFAULT_CONFIG)}
                            className={`w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:border-white/25 hover:text-white ${FOCUS_RING}`}
                        >
                            Reset to defaults
                        </button>
                    </div>
                </aside>
            </div>
        </section>
    );
}

/* =====================================================================
 * SECTION — Buttons
 * ===================================================================== */

const BUTTON_BASE =
    "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-150 select-none";

function ButtonsSection() {
    const [loading, setLoading] = useState(false);
    const [pressed, setPressed] = useState(false);

    const triggerLoading = () => {
        setLoading(true);
        setTimeout(() => setLoading(false), 1800);
    };

    return (
        <Section
            id="buttons"
            number="01"
            title="Buttons"
            description="Every button is a LiquidGlass surface. Tint, radius, and distortion give each state a distinct feel."
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Primary */}
                <Demo label="Primary" hint="cyan tint · medium radius">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.6}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.2}
                        shadowIntensity={0.35}
                        displacementScale={1.4}
                        elasticity={0.7}
                        as="button"
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background:
                                "linear-gradient(135deg, rgba(34,211,238,0.35), rgba(99,102,241,0.35))",
                            border: "1px solid rgba(34,211,238,0.45)",
                        }}
                    >
                        Get started
                        <Icon name="arrow-right" size={14} />
                    </LiquidGlass>
                </Demo>

                {/* Secondary */}
                <Demo label="Secondary" hint="neutral tint">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.5}
                        contrast={1.1}
                        brightness={1.05}
                        saturation={1.1}
                        shadowIntensity={0.2}
                        displacementScale={1.2}
                        elasticity={0.6}
                        as="button"
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        Learn more
                    </LiquidGlass>
                </Demo>

                {/* Ghost */}
                <Demo label="Ghost" hint="subtle, border-only">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.3}
                        contrast={1.1}
                        brightness={1.05}
                        saturation={1.05}
                        shadowIntensity={0}
                        displacementScale={0.8}
                        elasticity={0.5}
                        as="button"
                        className={`${BUTTON_BASE} text-white/80 hover:text-white ${FOCUS_RING}`}
                        style={{
                            background: "transparent",
                            border: "1px solid rgba(255,255,255,0.12)",
                        }}
                    >
                        Cancel
                    </LiquidGlass>
                </Demo>

                {/* Icon button */}
                <Demo label="Icon button" hint="square · 44px">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.5}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.25}
                        displacementScale={1.5}
                        elasticity={0.8}
                        as="button"
                        className={`grid h-11 w-11 place-items-center text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                        aria-label="Add item"
                    >
                        <Icon name="plus" size={18} />
                    </LiquidGlass>
                </Demo>

                {/* With icon */}
                <Demo label="With icon" hint="search style">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.5}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.25}
                        displacementScale={1.3}
                        elasticity={0.65}
                        as="button"
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        <Icon name="search" size={15} />
                        Search
                    </LiquidGlass>
                </Demo>

                {/* Loading */}
                <Demo label="Loading" hint="spinner state">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.5}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.25}
                        displacementScale={1.2}
                        elasticity={0.6}
                        as="button"
                        onClick={triggerLoading}
                        disabled={loading}
                        className={`${BUTTON_BASE} text-white disabled:opacity-80 ${FOCUS_RING}`}
                        style={{
                            background:
                                "linear-gradient(135deg, rgba(34,211,238,0.3), rgba(99,102,241,0.3))",
                            border: "1px solid rgba(34,211,238,0.45)",
                        }}
                    >
                        {loading ? (
                            <>
                                <Icon name="loader" size={15} />
                                Processing…
                            </>
                        ) : (
                            <>Click to load</>
                        )}
                    </LiquidGlass>
                </Demo>

                {/* Toggle / press */}
                <Demo label="Press feedback" hint="scale on active">
                    <LiquidGlass
                        borderRadius={999}
                        blur={0.5}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.2}
                        shadowIntensity={pressed ? 0.5 : 0.25}
                        displacementScale={pressed ? 2 : 1.2}
                        elasticity={0.8}
                        as="button"
                        onMouseDown={() => setPressed(true)}
                        onMouseUp={() => setPressed(false)}
                        onMouseLeave={() => setPressed(false)}
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(244,63,94,0.22)",
                            border: "1px solid rgba(244,63,94,0.5)",
                            transform: pressed ? "scale(0.97)" : "scale(1)",
                        }}
                    >
                        {pressed ? "Pressed" : "Press me"}
                    </LiquidGlass>
                </Demo>

                {/* Disabled */}
                <Demo label="Disabled" hint="reduced opacity">
                    <LiquidGlass
                        borderRadius={12}
                        blur={0.5}
                        contrast={1.1}
                        brightness={1}
                        saturation={1}
                        shadowIntensity={0.1}
                        displacementScale={0.8}
                        elasticity={0.5}
                        as="button"
                        disabled
                        className={`${BUTTON_BASE} cursor-not-allowed text-white/40 ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.04)",
                            border: "1px solid rgba(255,255,255,0.08)",
                        }}
                    >
                        Disabled
                    </LiquidGlass>
                </Demo>

                {/* Floating action */}
                <Demo label="Floating action" hint="pill · strong distortion" tall>
                    <LiquidGlass
                        borderRadius={999}
                        blur={0.5}
                        contrast={1.2}
                        brightness={1.1}
                        saturation={1.3}
                        shadowIntensity={0.4}
                        displacementScale={2.6}
                        elasticity={1.1}
                        as="button"
                        className={`grid h-16 w-16 place-items-center text-2xl text-white ${FOCUS_RING}`}
                        style={{
                            background:
                                "linear-gradient(135deg, rgba(168,85,247,0.35), rgba(236,72,153,0.35))",
                            border: "1px solid rgba(168,85,247,0.5)",
                        }}
                        aria-label="Create"
                    >
                        <Icon name="plus" size={22} />
                    </LiquidGlass>
                </Demo>
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Inputs
 * ===================================================================== */

function InputsSection() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("secret123");
    const [showPassword, setShowPassword] = useState(false);
    const [query, setQuery] = useState("");
    const [select, setSelect] = useState("dark");
    const [toggled, setToggled] = useState(true);

    const emailInvalid = email.length > 0 && !email.includes("@");

    const inputBase =
        "w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none";
    const wrapperBase =
        "flex items-center gap-2 rounded-xl px-3 py-2.5 transition-colors";

    return (
        <Section
            id="inputs"
            number="02"
            title="Inputs"
            description="Text inputs, search fields, selects, and toggles — all sharing the same glass surface and consistent focus states."
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Basic */}
                <Demo label="Text input" hint="with label">
                    <div className="w-full space-y-2">
                        <label
                            htmlFor="input-name"
                            className="block text-xs font-medium text-white/70"
                        >
                            Full name
                        </label>
                        <LiquidGlass
                            borderRadius={12}
                            blur={0.4}
                            contrast={1.1}
                            brightness={1.03}
                            saturation={1.05}
                            shadowIntensity={0.1}
                            displacementScale={0.9}
                            elasticity={0.55}
                            className={wrapperBase}
                            style={{
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.12)",
                            }}
                        >
                            <Icon name="user" size={15} className="text-white/40" />
                            <input
                                id="input-name"
                                type="text"
                                placeholder="Ada Lovelace"
                                className={inputBase}
                            />
                        </LiquidGlass>
                    </div>
                </Demo>

                {/* Email with validation */}
                <Demo label="Email input" hint="error state">
                    <div className="w-full space-y-2">
                        <label
                            htmlFor="input-email"
                            className="block text-xs font-medium text-white/70"
                        >
                            Email
                        </label>
                        <LiquidGlass
                            borderRadius={12}
                            blur={0.4}
                            contrast={1.1}
                            brightness={1.03}
                            saturation={1.05}
                            shadowIntensity={0.1}
                            displacementScale={0.9}
                            elasticity={0.55}
                            className={wrapperBase}
                            style={{
                                background: "rgba(255,255,255,0.05)",
                                border: emailInvalid
                                    ? "1px solid rgba(244,63,94,0.6)"
                                    : "1px solid rgba(255,255,255,0.12)",
                            }}
                        >
                            <Icon
                                name="mail"
                                size={15}
                                className={emailInvalid ? "text-rose-400" : "text-white/40"}
                            />
                            <input
                                id="input-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="you@example.com"
                                className={inputBase}
                            />
                            {emailInvalid && (
                                <Icon name="x" size={14} className="text-rose-400" />
                            )}
                        </LiquidGlass>
                        {emailInvalid && (
                            <p className="text-[11px] text-rose-400">
                                Please enter a valid email address.
                            </p>
                        )}
                    </div>
                </Demo>

                {/* Password */}
                <Demo label="Password input" hint="show/hide toggle">
                    <div className="w-full space-y-2">
                        <label
                            htmlFor="input-password"
                            className="block text-xs font-medium text-white/70"
                        >
                            Password
                        </label>
                        <LiquidGlass
                            borderRadius={12}
                            blur={0.4}
                            contrast={1.1}
                            brightness={1.03}
                            saturation={1.05}
                            shadowIntensity={0.1}
                            displacementScale={0.9}
                            elasticity={0.55}
                            className={wrapperBase}
                            style={{
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.12)",
                            }}
                        >
                            <Icon name="lock" size={15} className="text-white/40" />
                            <input
                                id="input-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={inputBase}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className={`rounded-md p-1 text-white/40 transition-colors hover:text-white ${FOCUS_RING}`}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                            >
                                <Icon name={showPassword ? "eye-off" : "eye"} size={15} />
                            </button>
                        </LiquidGlass>
                    </div>
                </Demo>

                {/* Search */}
                <Demo label="Search" hint="with keyboard hint">
                    <LiquidGlass
                        borderRadius={999}
                        blur={0.5}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.15}
                        displacementScale={1}
                        elasticity={0.7}
                        className={`${wrapperBase} w-full`}
                        style={{
                            background: "rgba(255,255,255,0.06)",
                            border: "1px solid rgba(255,255,255,0.12)",
                        }}
                    >
                        <Icon name="search" size={15} className="text-white/40" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search anything…"
                            className={inputBase}
                        />
                        <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/50 sm:inline">
                            ⌘K
                        </kbd>
                    </LiquidGlass>
                </Demo>

                {/* Select */}
                <Demo label="Select" hint="native select">
                    <div className="relative w-full">
                        <LiquidGlass
                            borderRadius={12}
                            blur={0.4}
                            contrast={1.1}
                            brightness={1.03}
                            saturation={1.05}
                            shadowIntensity={0.1}
                            displacementScale={0.9}
                            elasticity={0.55}
                            className={`${wrapperBase} relative`}
                            style={{
                                background: "rgba(255,255,255,0.05)",
                                border: "1px solid rgba(255,255,255,0.12)",
                            }}
                        >
                            <select
                                value={select}
                                onChange={(e) => setSelect(e.target.value)}
                                className={`${inputBase} appearance-none pr-6`}
                            >
                                <option value="dark" className="bg-slate-900">
                                    Dark theme
                                </option>
                                <option value="light" className="bg-slate-900">
                                    Light theme
                                </option>
                                <option value="system" className="bg-slate-900">
                                    System
                                </option>
                            </select>
                            <Icon
                                name="chevron"
                                size={14}
                                className="pointer-events-none absolute right-3 text-white/40"
                            />
                        </LiquidGlass>
                    </div>
                </Demo>

                {/* Toggle */}
                <Demo label="Toggle switch" hint="on / off">
                    <button
                        type="button"
                        role="switch"
                        aria-checked={toggled}
                        onClick={() => setToggled((v) => !v)}
                        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${FOCUS_RING}`}
                        style={{
                            background: toggled
                                ? "rgba(34,211,238,0.45)"
                                : "rgba(255,255,255,0.1)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        <span
                            className={`absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-md transition-transform ${toggled ? "translate-x-7" : "translate-x-1"
                                }`}
                        />
                    </button>
                </Demo>
            </div>

            {/* Textarea — full width */}
            <Demo label="Textarea" hint="multiline · resize-none">
                <div className="w-full space-y-2">
                    <label
                        htmlFor="input-message"
                        className="block text-xs font-medium text-white/70"
                    >
                        Message
                    </label>
                    <LiquidGlass
                        borderRadius={14}
                        blur={0.4}
                        contrast={1.1}
                        brightness={1.03}
                        saturation={1.05}
                        shadowIntensity={0.1}
                        displacementScale={0.9}
                        elasticity={0.55}
                        className="w-full"
                        style={{
                            background: "rgba(255,255,255,0.05)",
                            border: "1px solid rgba(255,255,255,0.12)",
                        }}
                    >
                        <textarea
                            id="input-message"
                            rows={4}
                            placeholder="Write something long-form…"
                            className="w-full resize-none bg-transparent p-3 text-sm text-white placeholder:text-white/30 outline-none"
                        />
                    </LiquidGlass>
                </div>
            </Demo>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Forms
 * ===================================================================== */

function FormsSection() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);
    const [newsletter, setNewsletter] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    return (
        <Section
            id="forms"
            number="03"
            title="Forms"
            description="Realistic forms — login, newsletter — where every field uses the same surface."
        >
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Login */}
                <Demo label="Sign in" hint="email + password + actions" tall>
                    <LiquidGlass
                        borderRadius={24}
                        blur={1}
                        contrast={1.15}
                        brightness={1.03}
                        saturation={1.15}
                        shadowIntensity={0.35}
                        displacementScale={1.1}
                        elasticity={0.7}
                        className="relative isolate w-full max-w-md overflow-hidden p-8 text-white"
                        style={{ background: "rgba(15, 23, 42, 0.55)" }}
                    >
                        <div
                            className="absolute inset-0 -z-10 bg-cover bg-center opacity-30"
                            style={{
                                backgroundImage:
                                    'url("/images/bg-hills.png")',
                            }}
                        />

                        <div className="mb-6 space-y-1.5">
                            <h3 className="text-xl font-semibold">Welcome back</h3>
                            <p className="text-sm text-white/50">
                                Sign in to your account to continue.
                            </p>
                        </div>

                        <form
                            className="space-y-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                            }}
                        >
                            <div className="space-y-2">
                                <label
                                    htmlFor="login-email"
                                    className="block text-xs font-medium text-white/70"
                                >
                                    Email
                                </label>
                                <div
                                    className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                    }}
                                >
                                    <Icon name="mail" size={15} className="text-white/40" />
                                    <input
                                        id="login-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="login-password"
                                        className="block text-xs font-medium text-white/70"
                                    >
                                        Password
                                    </label>
                                    <a
                                        href="#"
                                        className={`text-[11px] text-cyan-300/80 hover:text-cyan-200 ${FOCUS_RING}`}
                                    >
                                        Forgot?
                                    </a>
                                </div>
                                <div
                                    className="flex items-center gap-2 rounded-xl px-3 py-2.5"
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                    }}
                                >
                                    <Icon name="lock" size={15} className="text-white/40" />
                                    <input
                                        id="login-password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2 text-xs text-white/70">
                                <input
                                    type="checkbox"
                                    checked={remember}
                                    onChange={(e) => setRemember(e.target.checked)}
                                    className="h-4 w-4 rounded border-white/20 bg-white/5 accent-cyan-400"
                                />
                                Remember me for 30 days
                            </label>

                            <LiquidGlass
                                borderRadius={12}
                                blur={0.6}
                                contrast={1.15}
                                brightness={1.05}
                                saturation={1.2}
                                shadowIntensity={0.35}
                                displacementScale={1.4}
                                elasticity={0.7}
                                as="button"
                                type="submit"
                                className={`${BUTTON_BASE} w-full text-white ${FOCUS_RING}`}
                                style={{
                                    background:
                                        "linear-gradient(135deg, rgba(34,211,238,0.4), rgba(99,102,241,0.4))",
                                    border: "1px solid rgba(34,211,238,0.5)",
                                }}
                            >
                                Sign in
                                <Icon name="arrow-right" size={14} />
                            </LiquidGlass>
                        </form>

                        <div className="mt-6 flex items-center gap-3 text-[11px] text-white/40">
                            <div className="h-px flex-1 bg-white/10" />
                            or continue with
                            <div className="h-px flex-1 bg-white/10" />
                        </div>

                        <div className="mt-4 grid grid-cols-3 gap-2">
                            {["Google", "GitHub", "Apple"].map((provider) => (
                                <LiquidGlass
                                    key={provider}
                                    borderRadius={10}
                                    blur={0.4}
                                    contrast={1.1}
                                    brightness={1.03}
                                    saturation={1.1}
                                    shadowIntensity={0.15}
                                    displacementScale={1}
                                    elasticity={0.6}
                                    as="button"
                                    className={`rounded-xl px-3 py-2 text-xs font-medium text-white/80 hover:text-white ${FOCUS_RING}`}
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                    }}
                                >
                                    {provider}
                                </LiquidGlass>
                            ))}
                        </div>
                    </LiquidGlass>
                </Demo>

                {/* Newsletter */}
                <Demo label="Newsletter" hint="single input + button" tall>
                    <LiquidGlass
                        borderRadius={24}
                        blur={1}
                        contrast={1.15}
                        brightness={1.03}
                        saturation={1.2}
                        shadowIntensity={0.35}
                        displacementScale={1.3}
                        elasticity={0.75}
                        className="w-full max-w-md overflow-hidden p-8 text-white"
                        style={{ background: "rgba(15, 23, 42, 0.55)" }}
                    >
                        {/* Decorative image */}
                        <div
                            className="absolute inset-0 -z-10 bg-cover bg-center opacity-30"
                            style={{
                                backgroundImage:
                                    'url("/images/bg-hills.png")',
                            }}
                        />
                        <div className="space-y-4">
                            <div className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 shadow-lg shadow-cyan-500/30">
                                <Icon name="sparkles" size={18} />
                            </div>
                            <div className="space-y-1.5">
                                <h3 className="text-xl font-semibold">
                                    Stay in the loop
                                </h3>
                                <p className="text-sm text-white/60">
                                    Get occasional updates about new releases and tips.
                                    No spam, ever.
                                </p>
                            </div>

                            {subscribed ? (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-400/10 px-3 py-3 text-sm text-emerald-200">
                                    <Icon name="check" size={16} />
                                    You&apos;re subscribed. Check your inbox!
                                </div>
                            ) : (
                                <form
                                    className="flex flex-col gap-2 sm:flex-row"
                                    onSubmit={(e) => {
                                        e.preventDefault();
                                        if (newsletter.includes("@")) setSubscribed(true);
                                    }}
                                >
                                    <div
                                        className="flex flex-1 items-center gap-2 rounded-xl px-3 py-2.5"
                                        style={{
                                            background: "rgba(255,255,255,0.05)",
                                            border: "1px solid rgba(255,255,255,0.12)",
                                        }}
                                    >
                                        <Icon name="mail" size={15} className="text-white/40" />
                                        <input
                                            type="email"
                                            value={newsletter}
                                            onChange={(e) => setNewsletter(e.target.value)}
                                            placeholder="you@example.com"
                                            className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
                                        />
                                    </div>
                                    <LiquidGlass
                                        borderRadius={12}
                                        blur={0.6}
                                        contrast={1.15}
                                        brightness={1.05}
                                        saturation={1.2}
                                        shadowIntensity={0.35}
                                        displacementScale={1.4}
                                        elasticity={0.7}
                                        as="button"
                                        type="submit"
                                        className={`${BUTTON_BASE} shrink-0 text-white ${FOCUS_RING}`}
                                        style={{
                                            background:
                                                "linear-gradient(135deg, rgba(34,211,238,0.4), rgba(99,102,241,0.4))",
                                            border: "1px solid rgba(34,211,238,0.5)",
                                        }}
                                    >
                                        Subscribe
                                    </LiquidGlass>
                                </form>
                            )}
                            <p className="text-[11px] text-white/40">
                                By subscribing you agree to our Privacy Policy.
                            </p>
                        </div>
                    </LiquidGlass>
                </Demo>
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Dialogs
 * ===================================================================== */

function Modal({
    open,
    onClose,
    children,
    label,
}: {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    label: string;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
            <div
                className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
                onClick={onClose}
            />
            <div className="relative z-10 w-full max-w-md animate-in">
                {children}
            </div>
        </div>
    );
}

function DialogsSection() {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [commandOpen, setCommandOpen] = useState(false);

    return (
        <Section
            id="dialogs"
            number="04"
            title="Dialogs"
            description="Modals, confirms, and command palettes — floating glass surfaces above a dimmed backdrop."
        >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {/* Confirm */}
                <Demo label="Confirm dialog" hint="click to open" tall>
                    <LiquidGlass
                        borderRadius={16}
                        blur={0.6}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.3}
                        displacementScale={1.3}
                        elasticity={0.7}
                        as="button"
                        onClick={() => setConfirmOpen(true)}
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        Open confirm
                    </LiquidGlass>

                    <Modal
                        open={confirmOpen}
                        onClose={() => setConfirmOpen(false)}
                        label="Confirm delete"
                    >
                        <LiquidGlass
                            borderRadius={24}
                            blur={1.2}
                            contrast={1.15}
                            brightness={1.03}
                            saturation={1.15}
                            shadowIntensity={0.6}
                            displacementScale={1.4}
                            elasticity={0.75}
                            className="p-6 text-white"
                            style={{ background: "rgba(15, 23, 42, 0.7)" }}
                        >
                            <div className="flex items-start gap-4">
                                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-500/20 text-rose-300">
                                    <Icon name="x" size={18} />
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="text-lg font-semibold">
                                        Delete this file?
                                    </h3>
                                    <p className="text-sm text-white/60">
                                        This action cannot be undone. The file will be permanently
                                        removed from your account.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end gap-2">
                                <LiquidGlass
                                    borderRadius={10}
                                    blur={0.4}
                                    contrast={1.1}
                                    brightness={1.03}
                                    saturation={1.05}
                                    shadowIntensity={0.1}
                                    displacementScale={0.9}
                                    elasticity={0.55}
                                    as="button"
                                    onClick={() => setConfirmOpen(false)}
                                    className={`rounded-xl px-4 py-2 text-sm font-medium text-white/80 hover:text-white ${FOCUS_RING}`}
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                    }}
                                >
                                    Cancel
                                </LiquidGlass>
                                <LiquidGlass
                                    borderRadius={10}
                                    blur={0.5}
                                    contrast={1.15}
                                    brightness={1.05}
                                    saturation={1.2}
                                    shadowIntensity={0.3}
                                    displacementScale={1.2}
                                    elasticity={0.65}
                                    as="button"
                                    onClick={() => setConfirmOpen(false)}
                                    className={`rounded-xl px-4 py-2 text-sm font-medium text-white ${FOCUS_RING}`}
                                    style={{
                                        background: "rgba(244,63,94,0.35)",
                                        border: "1px solid rgba(244,63,94,0.55)",
                                    }}
                                >
                                    Delete
                                </LiquidGlass>
                            </div>
                        </LiquidGlass>
                    </Modal>
                </Demo>

                {/* Settings modal */}
                <Demo label="Settings modal" hint="with toggles" tall>
                    <LiquidGlass
                        borderRadius={16}
                        blur={0.6}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.3}
                        displacementScale={1.3}
                        elasticity={0.7}
                        as="button"
                        onClick={() => setSettingsOpen(true)}
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        Open settings
                    </LiquidGlass>

                    <Modal
                        open={settingsOpen}
                        onClose={() => setSettingsOpen(false)}
                        label="Settings"
                    >
                        <LiquidGlass
                            borderRadius={24}
                            blur={1.2}
                            contrast={1.15}
                            brightness={1.03}
                            saturation={1.15}
                            shadowIntensity={0.6}
                            displacementScale={1.4}
                            elasticity={0.75}
                            className="p-6 text-white"
                            style={{ background: "rgba(15, 23, 42, 0.7)" }}
                        >
                            <div className="mb-5 flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Settings</h3>
                                <button
                                    type="button"
                                    onClick={() => setSettingsOpen(false)}
                                    className={`rounded-lg p-1.5 text-white/50 hover:bg-white/5 hover:text-white ${FOCUS_RING}`}
                                    aria-label="Close"
                                >
                                    <Icon name="x" size={16} />
                                </button>
                            </div>

                            <div className="space-y-3">
                                {[
                                    { label: "Notifications", desc: "Push alerts on new items", on: true },
                                    { label: "Sound effects", desc: "Play subtle UI sounds", on: false },
                                    { label: "Auto-update", desc: "Install updates automatically", on: true },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">{item.label}</p>
                                            <p className="text-xs text-white/50">{item.desc}</p>
                                        </div>
                                        <Toggle initial={item.on} />
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex justify-end gap-2">
                                <LiquidGlass
                                    borderRadius={10}
                                    blur={0.4}
                                    contrast={1.1}
                                    brightness={1.03}
                                    saturation={1.05}
                                    shadowIntensity={0.1}
                                    displacementScale={0.9}
                                    elasticity={0.55}
                                    as="button"
                                    onClick={() => setSettingsOpen(false)}
                                    className={`rounded-xl px-4 py-2 text-sm font-medium text-white/80 hover:text-white ${FOCUS_RING}`}
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        border: "1px solid rgba(255,255,255,0.12)",
                                    }}
                                >
                                    Cancel
                                </LiquidGlass>
                                <LiquidGlass
                                    borderRadius={10}
                                    blur={0.5}
                                    contrast={1.15}
                                    brightness={1.05}
                                    saturation={1.2}
                                    shadowIntensity={0.3}
                                    displacementScale={1.2}
                                    elasticity={0.65}
                                    as="button"
                                    onClick={() => setSettingsOpen(false)}
                                    className={`rounded-xl px-4 py-2 text-sm font-medium text-white ${FOCUS_RING}`}
                                    style={{
                                        background:
                                            "linear-gradient(135deg, rgba(34,211,238,0.4), rgba(99,102,241,0.4))",
                                        border: "1px solid rgba(34,211,238,0.5)",
                                    }}
                                >
                                    Save changes
                                </LiquidGlass>
                            </div>
                        </LiquidGlass>
                    </Modal>
                </Demo>

                {/* Command palette */}
                <Demo label="Command palette" hint="⌘K style" tall>
                    <LiquidGlass
                        borderRadius={16}
                        blur={0.6}
                        contrast={1.15}
                        brightness={1.05}
                        saturation={1.15}
                        shadowIntensity={0.3}
                        displacementScale={1.3}
                        elasticity={0.7}
                        as="button"
                        onClick={() => setCommandOpen(true)}
                        className={`${BUTTON_BASE} text-white ${FOCUS_RING}`}
                        style={{
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                    >
                        Open palette
                    </LiquidGlass>

                    <Modal
                        open={commandOpen}
                        onClose={() => setCommandOpen(false)}
                        label="Command palette"
                    >
                        <LiquidGlass
                            borderRadius={20}
                            blur={1.4}
                            contrast={1.15}
                            brightness={1.03}
                            saturation={1.2}
                            shadowIntensity={0.6}
                            displacementScale={1.3}
                            elasticity={0.7}
                            className="overflow-hidden text-white"
                            style={{ background: "rgba(15, 23, 42, 0.75)" }}
                        >
                            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                                <Icon name="search" size={16} className="text-white/40" />
                                <input
                                    autoFocus
                                    type="text"
                                    placeholder="Type a command or search…"
                                    className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
                                />
                                <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/50">
                                    ESC
                                </kbd>
                            </div>
                            <ul className="max-h-72 overflow-y-auto p-2 text-sm">
                                {[
                                    { icon: "sparkles", label: "New project", hint: "⌘N" },
                                    { icon: "folder", label: "Open folder", hint: "⌘O" },
                                    { icon: "user", label: "Invite team member", hint: "" },
                                    { icon: "bell", label: "Notification settings", hint: "" },
                                    { icon: "sun", label: "Toggle theme", hint: "⌘⇧T" },
                                ].map((item) => (
                                    <li key={item.label}>
                                        <button
                                            type="button"
                                            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-white/80 transition-colors hover:bg-white/10 hover:text-white ${FOCUS_RING}`}
                                            onClick={() => setCommandOpen(false)}
                                        >
                                            <span className="flex items-center gap-3">
                                                <Icon
                                                    name={item.icon as "sparkles"}
                                                    size={15}
                                                    className="text-white/50"
                                                />
                                                {item.label}
                                            </span>
                                            {item.hint && (
                                                <kbd className="font-mono text-[10px] text-white/40">
                                                    {item.hint}
                                                </kbd>
                                            )}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </LiquidGlass>
                    </Modal>
                </Demo>
            </div>
        </Section>
    );
}

function Toggle({ initial }: { initial: boolean }) {
    const [on, setOn] = useState(initial);
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            onClick={() => setOn((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${FOCUS_RING}`}
            style={{
                background: on ? "rgba(34,211,238,0.45)" : "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.14)",
            }}
        >
            <span
                className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-white shadow-md transition-transform ${on ? "translate-x-6" : "translate-x-1"
                    }`}
            />
        </button>
    );
}

/* =====================================================================
 * SECTION — Windows & Cards
 * ===================================================================== */

function WindowsSection() {
    return (
        <Section
            id="windows"
            number="05"
            title="Windows & cards"
            description="Application chrome, notifications, sidebars, and toolbars — the patterns where liquid glass feels native."
        >
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {/* macOS-like window */}
                <LiquidGlass
                    borderRadius={14}
                    blur={0.9}
                    contrast={1.15}
                    brightness={1.03}
                    saturation={1.12}
                    shadowIntensity={0.35}
                    displacementScale={0.7}
                    elasticity={0.55}
                    className="overflow-hidden text-white"
                    style={{ background: "rgba(30, 41, 59, 0.55)" }}
                >
                    <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                        <span className="h-3 w-3 rounded-full bg-rose-400" />
                        <span className="h-3 w-3 rounded-full bg-amber-400" />
                        <span className="h-3 w-3 rounded-full bg-emerald-400" />
                        <span className="ml-2 text-xs text-white/60">Finder</span>
                    </div>
                    <ul className="divide-y divide-white/5 text-sm">
                        {["Documents", "Projects", "Downloads", "Pictures"].map((f) => (
                            <li
                                key={f}
                                className="flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors hover:bg-white/5"
                            >
                                <Icon name="folder" size={16} className="text-cyan-300/80" />
                                {f}
                            </li>
                        ))}
                    </ul>
                </LiquidGlass>

                {/* Dropdown menu */}
                <LiquidGlass
                    borderRadius={10}
                    blur={0.7}
                    contrast={1.2}
                    brightness={1.05}
                    saturation={1.15}
                    shadowIntensity={0.4}
                    displacementScale={1}
                    elasticity={0.6}
                    className="text-white"
                    style={{ background: "rgba(15, 23, 42, 0.65)" }}
                >
                    <ul className="divide-y divide-white/5 text-sm">
                        {["New File", "Open…", "Save", "Export as PDF", "Print", "Close"].map(
                            (item) => (
                                <li
                                    key={item}
                                    className="cursor-pointer px-4 py-2.5 transition-colors hover:bg-white/10"
                                >
                                    {item}
                                </li>
                            )
                        )}
                    </ul>
                </LiquidGlass>

                {/* Notification */}
                <LiquidGlass
                    borderRadius={18}
                    blur={0.8}
                    contrast={1.15}
                    brightness={1.05}
                    saturation={1.2}
                    shadowIntensity={0.45}
                    displacementScale={1.3}
                    elasticity={0.75}
                    className="flex items-start gap-3 p-4 text-white"
                    style={{ background: "rgba(34, 211, 238, 0.14)" }}
                >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-400/25 text-cyan-200">
                        <Icon name="bell" size={18} />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">New message</p>
                        <p className="mt-0.5 text-xs text-white/70">
                            Ada commented on your pull request.
                        </p>
                    </div>
                    <button
                        type="button"
                        className={`rounded-md p-1 text-white/40 hover:text-white ${FOCUS_RING}`}
                        aria-label="Dismiss"
                    >
                        <Icon name="x" size={14} />
                    </button>
                </LiquidGlass>

                {/* Sidebar */}
                <LiquidGlass
                    borderRadius={16}
                    blur={1.2}
                    contrast={1.1}
                    brightness={1.02}
                    saturation={1.1}
                    shadowIntensity={0.25}
                    displacementScale={0.7}
                    elasticity={0.45}
                    className="min-h-[260px] p-4 text-white"
                    style={{ background: "rgba(2, 6, 23, 0.6)" }}
                >
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                        Navigation
                    </p>
                    <ul className="space-y-1 text-sm">
                        {[
                            { label: "Home", active: true },
                            { label: "Inbox", active: false },
                            { label: "Starred", active: false },
                            { label: "Sent", active: false },
                            { label: "Drafts", active: false },
                        ].map((item) => (
                            <li key={item.label}>
                                <button
                                    type="button"
                                    className={`w-full rounded-md px-2.5 py-1.5 text-left transition-colors ${FOCUS_RING} ${item.active
                                        ? "bg-cyan-400/15 text-cyan-200"
                                        : "text-white/70 hover:bg-white/5 hover:text-white"
                                        }`}
                                >
                                    {item.label}
                                </button>
                            </li>
                        ))}
                    </ul>
                </LiquidGlass>

                {/* Toolbar */}
                <LiquidGlass
                    borderRadius={0}
                    blur={0.6}
                    contrast={1.15}
                    brightness={1.05}
                    saturation={1.15}
                    shadowIntensity={0.2}
                    displacementScale={0}
                    elasticity={0}
                    className="flex items-center gap-2 border-t border-white/10 px-3 py-2 text-white"
                    style={{ background: "rgba(2, 6, 23, 0.65)" }}
                >
                    <span className="text-sm font-medium">Menu</span>
                    <div className="mx-1 h-5 w-px bg-white/15" />
                    {[
                        { icon: "folder", label: "Files" },
                        { icon: "user", label: "Account" },
                        { icon: "bell", label: "Notifications" },
                    ].map((item) => (
                        <button
                            key={item.label}
                            type="button"
                            className={`rounded-md p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white ${FOCUS_RING}`}
                            aria-label={item.label}
                        >
                            <Icon name={item.icon as "folder"} size={16} />
                        </button>
                    ))}
                    <span className="ml-auto flex items-center gap-3 font-mono text-xs text-white/60">
                        <Icon name="wifi" size={14} />
                        <Icon name="volume" size={14} />
                        <span className="tabular-nums">01:06 AM</span>
                    </span>
                </LiquidGlass>

                {/* Image card */}
                <LiquidGlass
                    borderRadius={18}
                    blur={0.7}
                    contrast={1.15}
                    brightness={1.03}
                    saturation={1.2}
                    shadowIntensity={0.4}
                    displacementScale={1.1}
                    elasticity={0.7}
                    className="overflow-hidden text-white"
                    style={{ background: "rgba(15, 23, 42, 0.5)" }}
                >
                    <div
                        className="h-32 bg-cover bg-center"
                        style={{
                            backgroundImage:
                                'url("https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=800&q=80")',
                        }}
                    />
                    <div className="p-4">
                        <h3 className="text-sm font-semibold">Mountain retreat</h3>
                        <p className="mt-1 text-xs text-white/60">
                            A quiet place in the Dolomites.
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                            <span className="font-mono text-xs text-cyan-300">
                                $340 / night
                            </span>
                            <button
                                type="button"
                                className={`rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white ${FOCUS_RING}`}
                            >
                                Book
                            </button>
                        </div>
                    </div>
                </LiquidGlass>
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Comparison
 * ===================================================================== */

function ComparisonSection() {
    const baseClass =
        "flex min-h-[180px] flex-col items-center justify-center p-6 text-white";

    return (
        <Section
            id="comparison"
            number="06"
            title="Comparison"
            description="Same content, same background — only the surface treatment changes."
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div
                    className={baseClass}
                    style={{
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 20,
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                    }}
                >
                    <span className="text-[10px] uppercase tracking-widest text-white/40">
                        Plain
                    </span>
                    <p className="mt-2 text-center text-sm text-white/70">
                        Just a translucent div.
                    </p>
                </div>

                <div
                    className={baseClass}
                    style={{
                        background: "rgba(255, 255, 255, 0.06)",
                        borderRadius: 20,
                        border: "1px solid rgba(255, 255, 255, 0.1)",
                        backdropFilter: "blur(0.5px)",
                        WebkitBackdropFilter: "blur(0.5px)",
                    }}
                >
                    <span className="text-[10px] uppercase tracking-widest text-white/40">
                        Blur only
                    </span>
                    <p className="mt-2 text-center text-sm text-white/70">
                        backdrop-filter: blur()
                    </p>
                </div>

                <div
                    className={baseClass}
                    style={{
                        background: "rgba(255, 255, 255, 0.08)",
                        borderRadius: 20,
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                        boxShadow: "0 4px 8px rgba(0,0,0,0.25)",
                        backdropFilter:
                            "blur(0.8px) contrast(1.2) brightness(1.05) saturate(1.1)",
                        WebkitBackdropFilter:
                            "blur(0.8px) contrast(1.2) brightness(1.05) saturate(1.1)",
                    }}
                >
                    <span className="text-[10px] uppercase tracking-widest text-white/40">
                        Glassmorphism
                    </span>
                    <p className="mt-2 text-center text-sm text-white/70">
                        blur + contrast + saturate
                    </p>
                </div>

                <LiquidGlass
                    borderRadius={20}
                    blur={0.8}
                    contrast={1.2}
                    brightness={1.05}
                    saturation={1.1}
                    shadowIntensity={0.25}
                    displacementScale={1.4}
                    elasticity={0.65}
                    className={baseClass}
                    style={{ background: "rgba(255, 255, 255, 0.08)" }}
                >
                    <span className="text-[10px] uppercase tracking-widest text-cyan-300">
                        Liquid Glass
                    </span>
                    <p className="mt-2 text-center text-sm text-white/80">
                        + SVG displacement map
                    </p>
                </LiquidGlass>
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Presets
 * ===================================================================== */

interface Preset {
    name: string;
    description: string;
    props: PlaygroundConfig;
    background: string;
}

const PRESETS: Preset[] = [
    {
        name: "Windows 11 Acrylic",
        description: "Heavy blur, subtle distortion — feels like acrylic.",
        props: {
            blur: 2.5,
            contrast: 1.1,
            brightness: 1.05,
            saturation: 1.25,
            shadowIntensity: 0.18,
            displacementScale: 0.35,
            elasticity: 0.35,
            borderRadius: 8,
        },
        background: "rgba(30, 41, 59, 0.55)",
    },
    {
        name: "macOS Glass",
        description: "Light blur, delicate distortion around the edges.",
        props: {
            blur: 0.8,
            contrast: 1.15,
            brightness: 1.02,
            saturation: 1.15,
            shadowIntensity: 0.22,
            displacementScale: 0.55,
            elasticity: 0.5,
            borderRadius: 14,
        },
        background: "rgba(255, 255, 255, 0.08)",
    },
    {
        name: "VisionOS Glass",
        description: "Strong refraction — thick, tactile, liquid.",
        props: {
            blur: 1.6,
            contrast: 1.2,
            brightness: 1.05,
            saturation: 1.3,
            shadowIntensity: 0.35,
            displacementScale: 1.4,
            elasticity: 0.75,
            borderRadius: 32,
        },
        background: "rgba(255, 255, 255, 0.12)",
    },
    {
        name: "Liquid Button",
        description: "Small element with heavy elasticity — feels alive.",
        props: {
            blur: 0.4,
            contrast: 1.2,
            brightness: 1.1,
            saturation: 1.3,
            shadowIntensity: 0.3,
            displacementScale: 2.2,
            elasticity: 1.1,
            borderRadius: 32,
        },
        background: "rgba(34, 211, 238, 0.15)",
    },
    {
        name: "Frosted Card",
        description: "Balanced recipe for cards and panels.",
        props: {
            blur: 0.5,
            contrast: 1.2,
            brightness: 1.05,
            saturation: 1.1,
            shadowIntensity: 0.25,
            displacementScale: 1,
            elasticity: 0.6,
            borderRadius: 20,
        },
        background: "rgba(255, 255, 255, 0.08)",
    },
    {
        name: "Crystal Modal",
        description: "Strong shadow + strong distortion — dramatic.",
        props: {
            blur: 1.2,
            contrast: 1.25,
            brightness: 1.08,
            saturation: 1.35,
            shadowIntensity: 0.5,
            displacementScale: 1.8,
            elasticity: 0.85,
            borderRadius: 28,
        },
        background: "rgba(15, 23, 42, 0.55)",
    },
];

function PresetsSection() {
    return (
        <Section
            id="presets"
            number="07"
            title="Presets"
            description="Battle-tested recipes for the most common surfaces. Copy any of them into your app."
        >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {PRESETS.map((preset) => (
                    <LiquidGlass
                        key={preset.name}
                        {...preset.props}
                        className="flex min-h-[200px] flex-col justify-between p-5 text-white"
                        style={{ background: preset.background }}
                    >
                        <div>
                            <h3 className="text-base font-semibold">{preset.name}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-white/70">
                                {preset.description}
                            </p>
                        </div>
                        <ul className="mt-5 space-y-0.5 font-mono text-[10px] leading-tight text-white/55">
                            <li>blur: {preset.props.blur}</li>
                            <li>displacementScale: {preset.props.displacementScale}</li>
                            <li>elasticity: {preset.props.elasticity}</li>
                            <li>borderRadius: {preset.props.borderRadius}</li>
                        </ul>
                    </LiquidGlass>
                ))}
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Parameter sweep
 * ===================================================================== */

function VariationRow({
    title,
    description,
    values,
    prop,
    base,
}: {
    title: string;
    description: string;
    values: number[];
    prop: keyof Pick<
        PlaygroundConfig,
        | "blur"
        | "displacementScale"
        | "elasticity"
        | "borderRadius"
        | "shadowIntensity"
    >;
    base: PlaygroundConfig;
}) {
    return (
        <div className="space-y-3">
            <div>
                <h3 className="text-sm font-semibold text-white">{title}</h3>
                <p className="text-xs text-white/50">{description}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {values.map((v) => (
                    <LiquidGlass
                        key={`${prop}-${v}`}
                        {...base}
                        {...{ [prop]: v }}
                        className="flex min-h-[140px] flex-col items-center justify-center p-4 text-white"
                        style={{ background: "rgba(255, 255, 255, 0.08)" }}
                    >
                        <span className="font-mono text-xs text-cyan-300">
                            {prop} = {v}
                        </span>
                        <span className="mt-1 text-[10px] text-white/45">
                            drag the background to see it move
                        </span>
                    </LiquidGlass>
                ))}
            </div>
        </div>
    );
}

function ParameterSweepSection() {
    const base: PlaygroundConfig = {
        blur: 0.4,
        contrast: 1.2,
        brightness: 1.05,
        saturation: 1.1,
        shadowIntensity: 0.25,
        displacementScale: 1,
        elasticity: 0.6,
        borderRadius: 20,
    };

    return (
        <Section
            id="sweep"
            number="08"
            title="Parameter sweep"
            description="One prop at a time — the rest stay at the base recipe, so you can isolate the effect of each control."
        >
            <div className="space-y-10">
                <VariationRow
                    title="blur"
                    description="Controls how frosted the backdrop is."
                    values={[0, 0.4, 1.5, 4]}
                    prop="blur"
                    base={base}
                />
                <VariationRow
                    title="displacementScale"
                    description="How much the refraction map shifts pixels."
                    values={[0, 0.5, 1.5, 3]}
                    prop="displacementScale"
                    base={base}
                />
                <VariationRow
                    title="elasticity"
                    description="Size of the rounded-rect SDF radius — how 'liquid' the edge feels."
                    values={[0, 0.3, 0.8, 1.4]}
                    prop="elasticity"
                    base={base}
                />
                <VariationRow
                    title="borderRadius"
                    description="CSS radius on the container. Displacement follows the border-box."
                    values={[0, 12, 24, 48]}
                    prop="borderRadius"
                    base={base}
                />
                <VariationRow
                    title="shadowIntensity"
                    description="Drop shadow + inset shadow strength. 0 disables it."
                    values={[0, 0.15, 0.35, 0.7]}
                    prop="shadowIntensity"
                    base={base}
                />
            </div>
        </Section>
    );
}

/* =====================================================================
 * SECTION — Edge cases
 * ===================================================================== */

function EdgeCasesSection() {
    const base: PlaygroundConfig = {
        blur: 0.5,
        contrast: 1.15,
        brightness: 1.05,
        saturation: 1.15,
        shadowIntensity: 0.25,
        displacementScale: 1,
        elasticity: 0.6,
        borderRadius: 12,
    };

    return (
        <Section
            id="edges"
            number="09"
            title="Edge cases"
            description="Displacement is clamped by min(width, height), so extreme aspect ratios stay clean — no corner bleed, no runaway offsets."
        >
            <div className="space-y-6">
                <Demo
                    label="Very wide · h=56px"
                    hint="typical for toolbars and status bars"
                >
                    <LiquidGlass
                        {...base}
                        className="flex h-14 w-full items-center justify-center text-xs text-white"
                        style={{ background: "rgba(255, 255, 255, 0.08)" }}
                    >
                        very wide · h=56px
                    </LiquidGlass>
                </Demo>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    <Demo label="Tall · w=56px" hint="rotation works too">
                        <LiquidGlass
                            {...base}
                            className="flex h-56 w-14 items-center justify-center text-white"
                            style={{ background: "rgba(255, 255, 255, 0.08)" }}
                        >
                            <span className="rotate-90 whitespace-nowrap text-xs">
                                tall
                            </span>
                        </LiquidGlass>
                    </Demo>

                    <Demo label="Square · 64²">
                        <LiquidGlass
                            {...base}
                            borderRadius={10}
                            className="flex h-16 w-16 items-center justify-center text-xs text-white"
                            style={{ background: "rgba(255, 255, 255, 0.08)" }}
                        >
                            64²
                        </LiquidGlass>
                    </Demo>

                    <Demo label="Small · 40²">
                        <LiquidGlass
                            {...base}
                            borderRadius={8}
                            className="flex h-10 w-10 items-center justify-center text-[10px] text-white"
                            style={{ background: "rgba(255, 255, 255, 0.08)" }}
                        >
                            40²
                        </LiquidGlass>
                    </Demo>

                    <Demo label="Tiny · 24²">
                        <LiquidGlass
                            {...base}
                            borderRadius={6}
                            className="flex h-6 w-6 items-center justify-center text-[8px] text-white"
                            style={{ background: "rgba(255, 255, 255, 0.08)" }}
                        >
                            24
                        </LiquidGlass>
                    </Demo>
                </div>
            </div>
        </Section>
    );
}

/* =====================================================================
 * FOOTER
 * ===================================================================== */

function Footer() {
    return (
        <footer className="border-t border-white/10 pt-8 pb-4">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                <div className="flex items-center gap-2 text-xs text-white/40">
                    <Icon name="sparkles" size={14} />
                    Liquid Glass — MIT License
                </div>
                <div className="flex items-center gap-4 text-xs text-white/40">
                    <a
                        href="https://github.com/Persian-Caesar/Liquid-Glass"
                        target="_blank"
                        rel="noreferrer noopener"
                        className={`hover:text-white ${FOCUS_RING}`}
                    >
                        GitHub
                    </a>
                    <a
                        href="https://www.npmjs.com/package/@persian-caesar/liquid-glass"
                        target="_blank"
                        rel="noreferrer noopener"
                        className={`hover:text-white ${FOCUS_RING}`}
                    >
                        npm
                    </a>
                </div>
            </div>
        </footer>
    );
}

/* =====================================================================
 * APP
 * ===================================================================== */

export default function App() {
    return (
        <div className="relative min-h-screen text-white antialiased">
            <Header />
            <main className="mx-auto max-w-7xl space-y-24 px-4 py-12 sm:px-6 lg:px-8">
                <Hero />
                <ButtonsSection />
                <InputsSection />
                <FormsSection />
                <DialogsSection />
                <WindowsSection />
                <ComparisonSection />
                <PresetsSection />
                <ParameterSweepSection />
                <EdgeCasesSection />
                <Footer />
            </main>
        </div>
    );
}