# Liquid Glass

**Beautiful liquid-like glassmorphism effect for React — with real-time displacement distortion.**

A lightweight, performant, and fully customizable React component that creates a stunning liquid glass / fluid glassmorphism effect using SVG filters and canvas-generated displacement maps.

![Version](https://img.shields.io/badge/version-1.0.3-22d3ee?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-22d3ee?style=flat-square)
![React](https://img.shields.io/badge/react-18%20%7C%2019-22d3ee?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-ready-22d3ee?style=flat-square)

![Liquid Glass Preview](/example/screenshots/image.png)

---

## Table of Contents

- [Liquid Glass](#liquid-glass)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
  - [Installation](#installation)
  - [Quick Start](#quick-start)
  - [How It Works](#how-it-works)
  - [Props Reference](#props-reference)
    - [Component-specific props (`LiquidGlassOwnProps`)](#component-specific-props-liquidglassownprops)
    - [Polymorphic props (`LiquidGlassProps<C>`)](#polymorphic-props-liquidglasspropsc)
  - [Polymorphic `as` Prop \& TypeScript](#polymorphic-as-prop--typescript)
  - [Recipes \& Presets](#recipes--presets)
  - [Usage Scenarios](#usage-scenarios)
    - [Buttons](#buttons)
    - [Inputs \& Form Controls](#inputs--form-controls)
    - [Forms](#forms)
    - [Dialogs \& Modals](#dialogs--modals)
    - [Windows, Menus \& Notifications](#windows-menus--notifications)
    - [Toolbars \& OS Chrome Panels](#toolbars--os-chrome-panels)
    - [Cards \& Nested Glass](#cards--nested-glass)
    - [Theme-Aware Tinting](#theme-aware-tinting)
  - [Accessibility](#accessibility)
  - [Performance Notes](#performance-notes)
  - [Edge Cases \& Troubleshooting](#edge-cases--troubleshooting)
  - [Requirements \& Browser Support](#requirements--browser-support)
  - [Development](#development)
  - [License](#license)
  - [Author \& Team](#author--team)

---

## Features

- ✨ **Real-time liquid distortion** — refraction at edges driven by an SVG `feDisplacementMap`
- 🎨 **Highly customizable** — blur, contrast, brightness, saturation, shadow, displacement scale, elasticity, border radius
- 📏 **Fully responsive** — observes the border-box via `ResizeObserver`, so padding and borders are included
- ⚡ **Lightweight & performant** — no external runtime dependencies; displacement can be disabled completely
- 🔧 **Full styling control** — style the container however you want; all native props are forwarded
- 📦 **TypeScript first** — polymorphic component with strict native prop typing (`as="button"` → `onClick`, `disabled`, `type`, …)
- 🌳 **Tree-shakable** — `sideEffects: false`
- ⚛️ **React 18 & 19 compatible**
- ♿ **Accessible by design** — works with native focus rings, ARIA attributes, and keyboard interaction

---

## Installation

```bash
npm install @persian-caesar/liquid-glass
# or
yarn add @persian-caesar/liquid-glass
# or
pnpm add @persian-caesar/liquid-glass
```

---

## Quick Start

```tsx
import { LiquidGlass } from "@persian-caesar/liquid-glass";

export default function App() {
  return (
    <LiquidGlass
      borderRadius={24}
      blur={0.5}
      displacementScale={1.2}
      elasticity={0.65}
      className="w-full max-w-md p-8 text-white"
      style={{ background: "rgba(255, 255, 255, 0.08)" }}
    >
      <h1 className="text-3xl font-bold mb-4">Hello Liquid Glass</h1>
      <p>Any content you want — fully stylable container.</p>
    </LiquidGlass>
  );
}
```

Because the component is polymorphic, you can render it as a button, anchor, section, or any other element:

```tsx
<LiquidGlass
  as="button"
  onClick={() => console.log("clicked")}
  disabled={false}
  type="button"
  borderRadius={12}
  blur={0.6}
  displacementScale={1.4}
  elasticity={0.7}
  className="px-4 py-2.5 text-sm font-medium text-white"
  style={{
    background: "linear-gradient(135deg, rgba(34,211,238,0.35), rgba(99,102,241,0.35))",
    border: "1px solid rgba(34,211,238,0.45)",
  }}
>
  Get started
</LiquidGlass>
```

---

## How It Works

The component combines four browser primitives:

1. **Canvas → displacement map**
   A hidden `<canvas>` generates a pixel map where the **R** channel encodes horizontal displacement (`dx`) and the **G** channel encodes vertical displacement (`dy`). Each value is normalized around `0.5` so that `0.5` means “no shift”.
   The shape of the distortion comes from a **rounded-rectangle signed distance field (SDF)** evaluated over normalized UV coordinates. Near the edges the SDF drives the displacement through two smoothstep curves, producing the characteristic liquid edge refraction.

2. **SVG filter → `feDisplacementMap`**
   The canvas is converted to a data URL and injected into a hidden `<svg>` as `<feImage>`. An `<feDisplacementMap>` uses that image with `xChannelSelector="R"` and `yChannelSelector="G"` to shift the backdrop pixels.
   The final `scale` attribute is computed so the maximum shift matches `displacementScale` in CSS pixels:

   ```text
   output(x, y) = input(
     x + (R - 0.5) * scale,
     y + (G - 0.5) * scale
   )
   scale = 2 * maxAbs * displacementScale / canvasDPI
   ```

3. **`backdrop-filter`**
   The container applies:

   ```css
   backdrop-filter: url(#<filterId>) blur(...) contrast(...) brightness(...) saturate(...);
   ```

   When `displacementScale` or `elasticity` is `0`, the `url(#...)` part is omitted entirely, leaving a cheap pure-CSS frosted glass surface.

4. **`ResizeObserver` on the border-box**
   The filter region is generated with `filterUnits="userSpaceOnUse"` using the element’s **border-box** dimensions, not `contentRect`. This guarantees padding and borders are covered by the displacement map, preventing missing corners or clipped effects.
   Displacement is clamped to `min(width, height) * 0.35` so very wide/short elements (like taskbars) cannot produce runaway offsets.

Safari compatibility is handled with `WebkitBackdropFilter`, and the `<feImage>` receives both `href` and `xlink:href`.

---

## Props Reference

### Component-specific props (`LiquidGlassOwnProps`)

| Prop                | Type                  | Default | Description                                                              |
| ------------------- | --------------------- | ------- | ------------------------------------------------------------------------ |
| `borderRadius`      | `number`              | `20`    | Border radius in pixels. Pass `0` for flat panels/toolbars.              |
| `blur`              | `number`              | `0.25`  | Backdrop blur intensity (CSS px).                                        |
| `contrast`          | `number`              | `1.2`   | Contrast adjustment.                                                     |
| `brightness`        | `number`              | `1.05`  | Brightness adjustment.                                                   |
| `saturation`        | `number`              | `1.1`   | Saturation adjustment.                                                   |
| `shadowIntensity`   | `number`              | `0.25`  | Drop shadow + inset shadow strength. `0` disables shadows.               |
| `displacementScale` | `number`              | `1`     | Strength of the liquid distortion. `0` disables the SVG filter entirely. |
| `elasticity`        | `number`              | `0.6`   | Size of the rounded-rect SDF — how “liquid” the edges feel.              |
| `className`         | `string`              | `""`    | Additional CSS classes appended to the container.                        |
| `style`             | `React.CSSProperties` | `{}`    | Custom styles merged over internal styles.                               |
| `children`          | `React.ReactNode`     | -       | Content inside the glass.                                                |
| `filterId`          | `string`              | auto    | Custom SVG filter ID (advanced; must be unique on the page).             |

### Polymorphic props (`LiquidGlassProps<C>`)

When you pass `as`, the component accepts **all native props of that element**, fully typed:

```ts
export type LiquidGlassProps<C extends React.ElementType = "div"> =
  LiquidGlassOwnProps & {
    as?: C;
  } & Omit<React.ComponentPropsWithoutRef<C>, keyof LiquidGlassOwnProps | "as">;
```

Examples:

- `as="button"` → `onClick`, `disabled`, `type`, `form`, `aria-*`, `title`, …
- `as="a"` → `href`, `target`, `rel`, `download`, …
- `as="input"` → `value`, `onChange`, `placeholder`, …
- `as` omitted → native `<div>` props.

---

## Polymorphic `as` Prop & TypeScript

```tsx
import type { LiquidGlassProps, LiquidGlassOwnProps } from "@persian-caesar/liquid-glass";

// Reusable wrapper typed against your element of choice
function GlassButton(props: LiquidGlassProps<"button">) {
  return <LiquidGlass {...props} />;
}

<GlassButton
  type="submit"
  onClick={() => console.log("submitted")}
  disabled={false}
  borderRadius={12}
>
  Submit
</GlassButton>;
```

- Native props such as `onClick`, `disabled`, `type`, `aria-label`, and `href` are forwarded via `...rest` to the rendered element.
- Invalid combinations are caught at compile time (e.g. passing `href` to `as="button"`).
- If you need to type a wrapper around `LiquidGlass` without fixing the element, use `LiquidGlassOwnProps` and add the element props yourself.

---

## Recipes & Presets

Ready-to-copy parameter sets for common surfaces:

```tsx
const PRESETS = {
  "Windows 11 Acrylic": {
    blur: 2.5,
    contrast: 1.1,
    brightness: 1.05,
    saturation: 1.25,
    shadowIntensity: 0.18,
    displacementScale: 0.35,
    elasticity: 0.35,
    borderRadius: 8,
    background: "rgba(30, 41, 59, 0.55)",
  },
  "macOS Glass": {
    blur: 0.8,
    contrast: 1.15,
    brightness: 1.02,
    saturation: 1.15,
    shadowIntensity: 0.22,
    displacementScale: 0.55,
    elasticity: 0.5,
    borderRadius: 14,
    background: "rgba(255, 255, 255, 0.08)",
  },
  "VisionOS Glass": {
    blur: 1.6,
    contrast: 1.2,
    brightness: 1.05,
    saturation: 1.3,
    shadowIntensity: 0.35,
    displacementScale: 1.4,
    elasticity: 0.75,
    borderRadius: 32,
    background: "rgba(255, 255, 255, 0.12)",
  },
  "Liquid Button": {
    blur: 0.4,
    contrast: 1.2,
    brightness: 1.1,
    saturation: 1.3,
    shadowIntensity: 0.3,
    displacementScale: 2.2,
    elasticity: 1.1,
    borderRadius: 999,
    background: "rgba(34, 211, 238, 0.15)",
  },
  "Frosted Card": {
    blur: 0.5,
    contrast: 1.2,
    brightness: 1.05,
    saturation: 1.1,
    shadowIntensity: 0.25,
    displacementScale: 1,
    elasticity: 0.6,
    borderRadius: 20,
    background: "rgba(255, 255, 255, 0.08)",
  },
  "Crystal Modal": {
    blur: 1.2,
    contrast: 1.25,
    brightness: 1.08,
    saturation: 1.35,
    shadowIntensity: 0.5,
    displacementScale: 1.8,
    elasticity: 0.85,
    borderRadius: 28,
    background: "rgba(15, 23, 42, 0.55)",
  },
} as const;
```

---

## Usage Scenarios

### Buttons

```tsx
// Primary
<LiquidGlass
  as="button"
  borderRadius={12}
  blur={0.6}
  contrast={1.15}
  brightness={1.05}
  saturation={1.2}
  shadowIntensity={0.35}
  displacementScale={1.4}
  elasticity={0.7}
  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white transition-all focus-visible:ring-2 focus-visible:ring-cyan-400/70"
  style={{
    background: "linear-gradient(135deg, rgba(34,211,238,0.35), rgba(99,102,241,0.35))",
    border: "1px solid rgba(34,211,238,0.45)",
  }}
>
  Get started
</LiquidGlass>

// Icon button
<LiquidGlass
  as="button"
  aria-label="Add item"
  borderRadius={12}
  blur={0.5}
  displacementScale={1.5}
  elasticity={0.8}
  className="grid h-11 w-11 place-items-center text-white"
  style={{
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.14)",
  }}
>
  +
</LiquidGlass>

// Loading / disabled
<LiquidGlass
  as="button"
  type="button"
  onClick={triggerLoading}
  disabled={loading}
  borderRadius={12}
  displacementScale={1.2}
  elasticity={0.6}
  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white disabled:opacity-80"
>
  {loading ? "Processing…" : "Click to load"}
</LiquidGlass>
```

### Inputs & Form Controls

```tsx
// Text input wrapper
<LiquidGlass
  borderRadius={12}
  blur={0.4}
  contrast={1.1}
  brightness={1.03}
  saturation={1.05}
  shadowIntensity={0.1}
  displacementScale={0.9}
  elasticity={0.55}
  className="flex items-center gap-2 px-3 py-2.5"
  style={{
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.12)",
  }}
>
  <span className="text-white/40">@</span>
  <input
    type="email"
    placeholder="you@example.com"
    className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
  />
</LiquidGlass>

// Search with keyboard hint
<LiquidGlass
  borderRadius={999}
  blur={0.5}
  displacementScale={1}
  elasticity={0.7}
  className="flex w-full items-center gap-2 px-3 py-2.5"
  style={{
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
  }}
>
  <input
    type="search"
    placeholder="Search anything…"
    className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
  />
  <kbd className="rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-white/50">
    ⌘K
  </kbd>
</LiquidGlass>
```

### Forms

```tsx
<form onSubmit={(e) => { e.preventDefault(); }} className="space-y-4">
  <div className="space-y-2">
    <label htmlFor="login-email" className="block text-xs font-medium text-white/70">
      Email
    </label>
    <div
      className="flex items-center gap-2 rounded-xl px-3 py-2.5"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      <input
        id="login-email"
        type="email"
        placeholder="you@example.com"
        className="w-full bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
      />
    </div>
  </div>

  <LiquidGlass
    as="button"
    type="submit"
    borderRadius={12}
    blur={0.6}
    displacementScale={1.4}
    elasticity={0.7}
    className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white"
    style={{
      background: "linear-gradient(135deg, rgba(34,211,238,0.4), rgba(99,102,241,0.4))",
      border: "1px solid rgba(34,211,238,0.5)",
    }}
  >
    Sign in
  </LiquidGlass>
</form>
```

Wrap the whole form card in a larger `LiquidGlass` with `borderRadius={24}`, `blur={1}`, `displacementScale={1.1}`, `elasticity={0.7}`, and a dark tint such as `rgba(15, 23, 42, 0.55)` for a complete sign-in panel.

### Dialogs & Modals

```tsx
<div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center p-4">
  <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-md" onClick={onClose} />
  <div className="relative z-10 w-full max-w-md">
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
      <h3 className="text-lg font-semibold">Delete this file?</h3>
      <p className="mt-1.5 text-sm text-white/60">
        This action cannot be undone.
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <LiquidGlass
          as="button"
          onClick={onClose}
          borderRadius={10}
          displacementScale={0.9}
          elasticity={0.55}
          className="rounded-xl px-4 py-2 text-sm font-medium text-white/80 hover:text-white"
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          Cancel
        </LiquidGlass>
        <LiquidGlass
          as="button"
          onClick={onClose}
          borderRadius={10}
          displacementScale={1.2}
          elasticity={0.65}
          className="rounded-xl px-4 py-2 text-sm font-medium text-white"
          style={{
            background: "rgba(244,63,94,0.35)",
            border: "1px solid rgba(244,63,94,0.55)",
          }}
        >
          Delete
        </LiquidGlass>
      </div>
    </LiquidGlass>
  </div>
</div>
```

Handle `Escape` to close, lock body scroll while open, and restore focus on close in your dialog wrapper.

### Windows, Menus & Notifications

```tsx
// Finder-like window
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
  {/* content */}
</LiquidGlass>

// Dropdown menu
<LiquidGlass
  borderRadius={10}
  blur={0.7}
  displacementScale={1}
  elasticity={0.6}
  className="text-white"
  style={{ background: "rgba(15, 23, 42, 0.65)" }}
>
  <ul className="divide-y divide-white/5 text-sm">
    <li className="cursor-pointer px-4 py-2.5 hover:bg-white/10">New File</li>
    <li className="cursor-pointer px-4 py-2.5 hover:bg-white/10">Open…</li>
    <li className="cursor-pointer px-4 py-2.5 hover:bg-white/10">Save</li>
  </ul>
</LiquidGlass>

// Notification toast
<LiquidGlass
  borderRadius={18}
  blur={0.8}
  displacementScale={1.3}
  elasticity={0.75}
  shadowIntensity={0.45}
  className="flex items-start gap-3 p-4 text-white"
  style={{ background: "rgba(34, 211, 238, 0.14)" }}
>
  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-400/25">
    🔔
  </div>
  <div>
    <p className="text-sm font-semibold">New message</p>
    <p className="mt-0.5 text-xs text-white/70">Ada commented on your pull request.</p>
  </div>
</LiquidGlass>
```

### Toolbars & OS Chrome Panels

For flat panels such as taskbars, status bars, and toolbars, disable displacement entirely to keep rendering cheap and avoid artifacts on very wide elements:

```tsx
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
  {/* toolbar buttons */}
</LiquidGlass>
```

With `displacementScale={0}` or `elasticity={0}`, the SVG filter is not attached at all; only the pure CSS `backdrop-filter` pipeline runs.

### Cards & Nested Glass

```tsx
<LiquidGlass
  borderRadius={28}
  blur={0.8}
  contrast={1.15}
  brightness={1.03}
  saturation={1.12}
  shadowIntensity={0.3}
  displacementScale={0.9}
  elasticity={0.6}
  className="p-8 text-white"
  style={{ background: "rgba(255,255,255,0.06)" }}
>
  <h3 className="text-lg font-semibold">Outer layer</h3>
  <div className="mt-4 grid gap-4 sm:grid-cols-2">
    <LiquidGlass
      borderRadius={20}
      blur={0.6}
      displacementScale={1.5}
      elasticity={0.75}
      className="p-5 text-white"
      style={{ background: "rgba(34, 211, 238, 0.15)" }}
    >
      Inner · cyan
    </LiquidGlass>
    <LiquidGlass
      borderRadius={20}
      blur={0.6}
      displacementScale={1.5}
      elasticity={0.75}
      className="p-5 text-white"
      style={{ background: "rgba(244, 63, 94, 0.15)" }}
    >
      Inner · rose
    </LiquidGlass>
  </div>
</LiquidGlass>
```

Each instance generates its own displacement map and filter ID, so nesting works out of the box.

### Theme-Aware Tinting

The effect is theme-agnostic — only the tint changes:

```tsx
const tint = {
  dark: {
    background: "rgba(15, 23, 42, 0.55)",
    color: "#fff",
    border: "1px solid rgba(255, 255, 255, 0.1)",
  },
  light: {
    background: "rgba(255, 255, 255, 0.55)",
    color: "#0f172a",
    border: "1px solid rgba(0, 0, 0, 0.08)",
  },
} as const;

<LiquidGlass
  borderRadius={20}
  blur={0.6}
  displacementScale={1.2}
  elasticity={0.65}
  className="p-6"
  style={tint.dark}
>
  Themed surface
</LiquidGlass>;
```

---

## Accessibility

- The component renders a real HTML element via `as`, so focus order, keyboard activation, and native semantics are preserved.
- Forward `aria-*`, `role`, `title`, `disabled`, `type`, and other native props directly; they are typed and passed through.
- Always add a visible focus style in your `className`, for example `focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2`.
- For dialogs, set `role="dialog"` and `aria-modal="true"` on the wrapper, close on `Escape`, and restore focus to the trigger on close.
- Decorative background layers should use `aria-hidden`.

---

## Performance Notes

- **Disable displacement when not needed.** Setting `displacementScale={0}` or `elasticity={0}` skips canvas generation and omits the SVG filter from `backdrop-filter`. This is recommended for wide panels, toolbars, and taskbars.
- **Canvas resolution** is capped at CSS-pixel resolution (`canvasDPI = 1`). This keeps map generation fast. If you need sharper displacement on HiDPI displays, you can fork the component and raise `canvasDPI` (at the cost of more pixels per frame).
- **Resize debouncing.** The component regenerates the map when the border-box size changes. If you resize elements continuously, debounce the resize or animate with CSS transforms instead of width/height.
- **Multiple instances.** Every instance owns one hidden `<svg>` and one hidden `<canvas>`. For pages with many glass elements, share the tint/recipe constants and disable displacement on static panels.
- **No runtime dependencies** — the component only uses React and browser APIs.

---

## Edge Cases & Troubleshooting

| Symptom                                                       | Cause                                                                              | Fix                                                                                                                                                           |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A corner looks empty / effect missing near one side           | Filter region smaller than the painted element (content-box instead of border-box) | The component uses `borderBoxSize` and `filterUnits="userSpaceOnUse"` with exact border-box width/height. Make sure you are on version ≥ 1.0.3.               |
| Huge horizontal distortion on wide elements                   | Displacement proportional to width                                                 | The component clamps raw displacement to `min(width, height) * 0.35`. If you still want more, increase `displacementScale` moderately; avoid more than `3–4`. |
| Effect does nothing                                           | `displacementScale` or `elasticity` is `0`                                         | Both must be `> 0` for the SVG filter to apply.                                                                                                               |
| Distortion looks weak                                         | Very large element with default `displacementScale`                                | Try `displacementScale` between `1.2` and `2.5`, or increase `elasticity`.                                                                                    |
| `borderRadius={0}` still shows edge distortion                | SDF still operates on the full rectangle                                           | Pass `displacementScale={0}` (and optionally `elasticity={0}`) for flat panels.                                                                               |
| Filter ID collision when rendering many instances             | Custom `filterId` reused                                                           | Omit `filterId` to let the component generate unique IDs via `useId`, or pass truly unique values.                                                            |
| Safari rendering differences                                  | Older Safari needs `-webkit-backdrop-filter`                                       | Handled automatically. For very old versions, `<feImage>` also receives `xlink:href`.                                                                         |
| Blurred text inside                                           | `blur` is applied to the backdrop, not the content                                 | Content is not blurred. If text looks soft, check that another ancestor is not applying a blur filter.                                                        |
| Styles look broken with Tailwind                              | Unlayered CSS reset overriding utilities                                           | In Tailwind v4, keep resets inside `@layer base` or rely on Tailwind’s preflight. Do not add an unlayered `* { margin: 0; padding: 0 }`.                      |
| TypeScript error on `onClick` / `disabled` with `as="button"` | Old prop type was not polymorphic                                                  | Upgrade to 1.0.3; `LiquidGlassProps<C>` now extends `ComponentPropsWithoutRef<C>`.                                                                            |

---

## Requirements & Browser Support

- **React**: `^18.0.0 || ^19.0.0`
- **React DOM**: `^18.0.0 || ^19.0.0`
- Modern browser with:
  - `ResizeObserver`
  - SVG Filters (`feDisplacementMap`, `feImage`)
  - `backdrop-filter` (or `-webkit-backdrop-filter`)

**Supported:** Chrome, Firefox, Safari, Edge.
Older browsers gracefully degrade to a plain glassmorphism look (blur + contrast + brightness + saturation).

---

## Development

```bash
git clone https://github.com/Persian-Caesar/Liquid-Glass.git
cd Liquid-Glass
npm install
npm run dev     # watch mode
npm run build   # production build
npm test        # run the example app (vite)
```

Project layout:

```
src/
  components/LiquidGlass.tsx
  index.ts
example/
  App.tsx
  index.css
  index.html
  main.tsx
```

Build output is ESM in `dist/` with generated `.d.ts` declarations.

---

## License

[MIT License](./LICENSE)

Copyright (c) 2026 Sobhan (Sobhan-SRZA from Persian Caesar)

---

## Author & Team

Made with ❤️ by **Sobhan-SRZA** and the **Persian Caesar** team.

- 🌐 Sobhan-SRZA: [https://srza.ir](https://srza.ir)
- 🌐 Persian Caesar: [https://persiancaesar.ir](https://persiancaesar.ir)
- 🐙 GitHub: [Persian-Caesar](https://github.com/persian-caesar/)
- 📦 npm: [@persian-caesar/liquid-glass](https://www.npmjs.com/package/@persian-caesar/liquid-glass)
- 💬 Issues: [GitHub Issues](https://github.com/Persian-Caesar/Liquid-Glass/issues)

---

**Version:** 1.0.3