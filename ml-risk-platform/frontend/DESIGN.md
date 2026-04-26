# Design System Document: The Sovereign Ledger Direction

## 1. Overview & Creative North Star
The creative North Star for this design system is **"The Architectural Ledger."** In the context of institutional banking risk, the UI must feel as permanent and unshakeable as a marble edifice, yet as transparent and fluid as modern glass architecture. 

We are moving away from the "standard dashboard" look—characterized by heavy borders and generic blue boxes—to an editorial experience. This is achieved through intentional asymmetry, high-density data visualization that breathes through generous white space, and a reliance on tonal depth rather than structural lines. The goal is to convey authoritative precision; every pixel must feel like a deliberate investment.

## 2. Colors & Surface Philosophy
The palette is rooted in the "Sovereign Navy," providing a deep, intellectual foundation contrasted with crisp, airy whites.

### The "No-Line" Rule
To achieve a high-end, bespoke feel, **1px solid borders are strictly prohibited for sectioning.** Boundaries between content areas must be defined exclusively through background color shifts. For instance, a main content area using `surface` should be distinguished from a sidebar using `surface-container-low`. This creates a sophisticated, "carved" look rather than a "pasted" one.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers. Use the surface-container tiers to create nested depth:
- **Base Level:** `surface` (The foundation).
- **Secondary Sections:** `surface-container-low` (Subtle recession for sidebars or navigation).
- **Primary Cards/Modules:** `surface-container-lowest` (Pure white, appearing to float slightly above the base).
- **Interactive Overlays:** `surface-container-high` (Used for drawers or temporary states).

### The "Glass & Gradient" Rule
To prevent the navy from feeling "flat" or "dated," use Glassmorphism for floating elements (like tooltips or dropdowns). Apply `surface-container-lowest` with a 70% opacity and a `20px` backdrop blur. For main CTAs and hero headers, utilize a subtle linear gradient (135°) transitioning from `primary` to `primary_container`. This adds "visual soul"—a professional polish that flat hex codes cannot replicate.

## 3. Typography
The system utilizes **Inter**, a typeface chosen for its mathematical precision and Swiss-inspired legibility.

- **Display & Headlines:** Use `display-md` and `headline-lg` to ground the page. These should have a tight letter-spacing (-0.02em) to feel "heavy" and authoritative.
- **Data Density:** `body-md` and `label-md` are the workhorses. For risk metrics and ledger entries, use `label-md` with a slightly increased tracking (+0.05em) and Medium weight to ensure clarity in high-density environments.
- **The Editorial Contrast:** Pair large, light-weight headlines (`headline-lg`, Regular) with small, bold labels (`label-sm`, Bold/Uppercase). This contrast creates an institutional "report" feel rather than a "web app" feel.

## 4. Elevation & Depth
In this design system, depth is a function of light and layering, not shadows.

- **The Layering Principle:** Stacking `surface-container-lowest` on top of `surface-container-low` creates a soft, natural lift. This is our primary method of containment.
- **Ambient Shadows:** When a "floating" effect is mandatory (e.g., a modal), use an ultra-diffused shadow. 
    - **Y-Offset:** 16px | **Blur:** 48px | **Opacity:** 4% | **Color:** `on-surface`.
    - This mimics natural, ambient light rather than a harsh digital drop shadow.
- **The "Ghost Border" Fallback:** If a border is required for accessibility in a high-density table, use a "Ghost Border": `outline-variant` at **15% opacity**. It should be felt, not seen.
- **Glassmorphism:** Use for floating navigation bars or contextual menus. It allows the rich navy and status colors to bleed through, making the layout feel integrated and modern.

## 5. Components

### Buttons
- **Primary:** Gradient fill (`primary` to `primary_container`). Radius: `md` (0.375rem). No border.
- **Secondary:** Surface-container-highest fill with `on-surface-variant` text.
- **Tertiary:** Text-only, using `primary` with an underlined hover state.

### Cards & Data Lists
**Card Design:** Forbid divider lines. Separate content using the Spacing Scale (e.g., 24px vertical gaps) or subtle shifts from `surface-container-lowest` to `surface-container-low`.
**Risk Indicators:** Use `error`, `tertiary_fixed` (amber), and `on-secondary_container` (green) not as large blocks of color, but as "Status Pips"—small, 8px circles or subtle 2px left-accent borders on cards.

### Input Fields
- **Default State:** `surface-container-lowest` background with a `ghost border` (`outline-variant` @ 20%).
- **Focus State:** 2px solid `primary_fixed`. The transition should be an instantaneous, crisp "snap" to emphasize precision.

### High-Density Tables
- **Header:** `surface-container-highest` with `label-sm` uppercase text.
- **Rows:** Alternate between `surface` and `surface-container-low` for zebra-striping. Never use 1px lines to separate rows.

## 6. Do’s and Don’ts

### Do
- **Do** embrace white space. In a risk platform, space equals clarity and calm.
- **Do** use `primary_fixed_dim` for subtle backgrounds in active menu items.
- **Do** use intentional asymmetry (e.g., a wide left column for data and a slim right column for metadata).

### Don't
- **Don't** use 100% opaque borders. They clutter the UI and break the "Architectural" feel.
- **Don't** use generic "Success Green." Use the specified `on-tertiary_container` and related tokens for a more sophisticated, institutional palette.
- **Don't** use large radius corners (`xl` or `full`) for functional components. Stick to `sm` and `md` to maintain a professional, stable geometry.