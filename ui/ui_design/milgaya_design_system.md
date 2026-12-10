---
name: "MilGaya Design System"
description: "Warm Minimalism, Premium Monochrome, and Subtle Terracotta design system for MilGaya — Lost & Found, Reconnected."
---

## Overview

MilGaya is a centralized lost-and-found platform serving Rawalpindi and Islamabad, Pakistan. The visual identity combines **Warm Minimalism**, **Premium Monochrome**, **Subtle Terracotta Accents**, and **Modern Editorial Typography**—human warmth paired with technological precision.

The interface uses warm cream (`#FAF8F4`), crisp white cards (`#FFFFFF`), and soft sand surfaces (`#F0EDE7`) with charcoal (`#34312E`) and warm brown (`#81766D`) typography. Blue and emerald green are strictly avoided.

## Colors

The palette centers on warm neutrals and terracotta:
- **Main background:** `#FAF8F4` (`surface`)
- **Card background:** `#FFFFFF` (`surface-container`)
- **Secondary surfaces:** `#F0EDE7` (`surface-secondary`)
- **Primary text:** `#34312E` (`on-surface`)
- **Secondary text:** `#81766D` (`on-surface-variant`)
- **Primary accent (Terracotta):** `#A35F3E` (`primary` for high-contrast white-text buttons) and `#B97857` (`terracotta` for highlights, active indicators, and editorial accents)
- **Warm accent:** `#9B795F` (`warm-accent`)
- **Soft highlight:** `#D5BBA5` (`soft-highlight`)
- **Borders:** `#E7E1D8` (`border`)

```yaml
colors:
  primary: "#A35F3E"
  on-primary: "#FFFFFF"
  primary-hover: "#8C4E31"
  terracotta: "#B97857"
  warm-accent: "#9B795F"
  soft-highlight: "#D5BBA5"
  primary-container: "#F5EAE3"
  on-primary-container: "#6D3A22"
  secondary: "#34312E"
  on-secondary: "#FFFFFF"
  background: "#FAF8F4"
  on-background: "#34312E"
  surface: "#FAF8F4"
  on-surface: "#34312E"
  surface-container: "#FFFFFF"
  surface-secondary: "#F0EDE7"
  on-surface-variant: "#6B6159"
  on-surface-muted: "#6E645C"
  border: "#E7E1D8"
  border-strong: "#D5BBA5"
  success: "#5E6D4E"
  on-success: "#FFFFFF"
  success-container: "#EFF3EA"
  on-success-container: "#3B4730"
  warning: "#9B6A2F"
  on-warning: "#FFFFFF"
  warning-container: "#FBF3E6"
  on-warning-container: "#6D481C"
  error: "#A6443A"
  on-error: "#FFFFFF"
  error-container: "#FAECEA"
  on-error-container: "#7A2E26"
```

## Typography

Three distinct typographic personalities create contrast between geometric precision, straight editorial clarity, and organic human warmth:
1. **Geometric / Technical (`Space Grotesk`):** Used for navigation pills, interface labels, badges, and technical metadata (`label-*`, `mono-sm`).
2. **Straight / Bold (`Plus Jakarta Sans`):** Used for major headings, section titles, card titles, and body copy (`headline-*`, `title-*`, `body-*`).
3. **Editorial Script / Serif Italic (`Instrument Serif`):** Used selectively for emotional hero phrases, brand identity highlights, and the flowing accent in *MilGaya* (`editorial-*`). Never used for paragraphs, buttons, or form labels.

```yaml
typography:
  editorial-lg:
    fontFamily: "Instrument Serif"
    fontSize: 48px
    fontWeight: 400
    lineHeight: 54px
    letterSpacing: -0.01em
  editorial-lg-mobile:
    fontFamily: "Instrument Serif"
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.01em
  display-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.01em
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.01em
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
  title-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  label-lg:
    fontFamily: "Space Grotesk"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
  label-md:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
  label-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.02em
  mono-sm:
    fontFamily: "Space Grotesk"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.03em
```

## Layout & Spacing

The application uses a spacious **Fixed-Max-Width Grid** (`max-w-7xl`, 1280px) with generous whitespace, `24px` desktop margins, and `16px` mobile margins. Multi-column grids adapt cleanly across desktop, tablet, and mobile.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on warm tonal contrast between `#FAF8F4` (canvas), `#FFFFFF` (cards), and `#F0EDE7` (secondary surfaces), bounded by `1px solid #E7E1D8` borders. Avoid heavy shadows, gradients, and blurs.

## Shapes

All interactive buttons MUST be **fully rounded capsule / pill-shaped (`rounded-full`)** and **content-hugging (`w-fit` / `inline-flex`)**—never rectangular and never stretched full-width. Cards use `12px` (`md`), inputs and image containers use `8px` (`DEFAULT`), and navigation pills use `full`.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Subtle, polished hover transitions (`150ms ease-out`) on color and border only.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, human, and reassuring—combining civic trust with editorial clarity.
- **Terminology:** `Lost Report`, `Found Report`, `Potential Match`, `Claim`.
- **Privacy:** Hide sensitive personal details until a claim is approved.

## Do's and Don'ts

- **Do:** Use fully rounded capsule/pill buttons (`rounded-full`) whose width fits their text content (`w-fit`).
- **Do:** Combine `Space Grotesk` (labels/nav), `Plus Jakarta Sans` (headings/body), and `Instrument Serif` italic (editorial highlights).
- **Don't:** Use blue, dark blue, or emerald green as primary or accent colors.
- **Don't:** Use rectangular buttons or stretch buttons across the full width of a form or card.

## Components

- `components/button.html` — `button-primary`, `button-secondary`, `button-with-icon`, `button-icon`, `button-destructive`
- `components/card.html` — `card-elevated`, `card-action`, `card-interactive`
- `components/input-field.html` — `input-field-text`, `input-field-icon`, `input-field-error`
- `components/badge.html` — `badge-found`, `badge-lost`, `badge-pending`, `badge-match`, `badge-numeric`, `badge-dot`
- `components/table.html` — `table-standard`
- `components/modal.html` — `modal-standard`
