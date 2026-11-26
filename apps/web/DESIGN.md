---
name: Lockd
description: Money-first SaaS workspace for freelance escrow, in the class of Stripe, Razorpay and Vercel dashboards.
colors:
  accent: "oklch(0.511 0.262 276.966)"
  surface: "#ffffff"
  surface-subtle: "#fafafa"
  ink: "#09090b"
  ink-muted: "#71717a"
  hairline: "#e4e4e7"
  state-released: "#16a34a"
  state-delivered: "#ea580c"
  state-dispute: "#dc2626"
  state-viewed: "#2563eb"
typography:
  display:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.035em"
  page-title:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Figtree, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
rounded:
  control: "6px"
  panel: "12px"
  hero-card: "16px"
spacing:
  gutter-phone: "16px"
  gutter-desk: "32px"
  section: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
  panel:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
  status-locked:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent}"
---

# Lockd design system

## Overview

The category standard, executed carefully: Lockd should sit next to Stripe, Razorpay and Vercel without looking out of place. Calm neutral surfaces, hairline borders, one indigo accent, tabular money. The product's one signal is **where the money is**, so every screen leads with the amount and its state. Built on Astryx (`@astryxdesign/core` with the neutral theme); colours, spacing and type come from Astryx tokens (`var(--color-*)`, `var(--spacing-*)`), never hard-coded. Light by default (laptop use in daylight and offices), full dark mode from the account menu.

## Colors

### Primary
`accent` (the neutral theme's near-black) is reserved for primary actions; **Locked** money uses the purple badge: the lock badge, the progress steps, the "lock now" figure on the client page.

### Neutral
White panels on a near-white page (`bg.subtle`), zinc text, hairline borders. No gradients.

### Named Rules
- **One meaning per state colour:** gray = sent/expired, blue = viewed, cyan = accepted, accent = locked, orange = delivered/awaiting approval, green = released, red = dispute. Defined once in `STATUS_META` (`src/components/lockd/kit.tsx`).
- Colour never decorates; it always states where money is or what can be pressed.

## Typography

Inter (via `next/font`) for everything; JetBrains Mono only for hashes, links and codes. Money always uses tabular figures (`className="tabular"`).

### Hierarchy
Page title 2xl semibold, tracking -0.025em; panel title sm semibold; body sm; helper xs muted. Landing hero up to 6xl, tracking -0.035em.

## Layout

App: Saas UI `AppShell` + `Sidebar` (240px, sticky; off-canvas drawer below `md`). Pages use `AppPage` (breadcrumb, title + status badge, actions, max 1200px). Detail pages are two columns on `lg` (work on the left, quote/invoice/proof in a 340px rail). Client link page: single 2xl column, phone-first. Gutters 16px phone / 32px desktop.

## Elevation & Depth

Flat. Elevation is one hairline border (`Panel`). The only shadow is the landing page's example deal card.

## Shapes

6px controls, 12px panels, 16px hero card, full-round badges and step dots.

## Components

### Buttons
Primary: `colorPalette="accent" variant="solid"`. Secondary: `outline`. Tertiary/inline: `ghost`. Destructive (dispute): red solid, never the default action.

### Cards / Containers
`Panel` (title, description, actions, body). Never nested panels; inner groups use `bg.muted` boxes.

### Inputs / Fields
Chakra `Field` with label, required indicator, helper text. Rupee amounts use an `InputGroup` with a ₹ prefix.

### Navigation
Sidebar groups: work (Jobs, New quote), Lockd staff (Disputes), Pitch (Demo controls). Account menu at the bottom: theme toggle, sign out.

### Deal progress (signature component)
`DealProgress`: five steps (Quote sent → Accepted → Money locked → Delivered → Released), accent while healthy, red while frozen; on phones a one-line caption names the next step.

## Do's and Don'ts

- Do lead every screen with the amount and its state.
- Do keep one primary action per state (Accept, Lock with UPI, Deliver, Approve).
- Don't invent customers, testimonials or numbers; the only real figure is the 1.5% fee.
- Don't use emoji as icons; use lucide-react at 12–18px.
- Don't add gradients, glass, or side-stripe cards.
