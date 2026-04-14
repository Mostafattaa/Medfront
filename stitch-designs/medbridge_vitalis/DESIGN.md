```markdown
# Design System Strategy: The Clinical Pulse

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Clinical Pulse."** In a life-critical context like blood and plasma donation in Egypt, the interface must do more than function; it must breathe with authority and urgency. We move away from the "template" look of standard medical apps by embracing a high-end editorial aesthetic—think of a premium medical journal met with cutting-edge digital precision.

This system utilizes **intentional asymmetry**, high-contrast typographic scales, and **tonal layering** to guide the user’s eye to what matters most: saving a life. We avoid the "boxed-in" feel of traditional Material Design, opting instead for an expansive, airy layout where information is "carved" out of the surface rather than trapped inside lines.

---

## 2. Colors & Surface Philosophy
The palette is a high-fidelity interpretation of life-giving fluids and clinical environments.

*   **Primary (The Life Force):** `#b7131a` (Primary). This is our "Urgency Red." Use it for critical CTAs and blood-specific alerts.
*   **Secondary (The Clinical Foundation):** `#0060a8` (Secondary). This blue represents the hospital infrastructure and professional trust.
*   **Tertiary (The Plasma Specialty):** `#8a30b0` (Tertiary). Reserved exclusively for plasma-related badges and sections to ensure zero cognitive friction between donation types.

### The "No-Line" Rule
To achieve a premium, seamless feel, **1px solid borders are strictly prohibited** for sectioning. Boundaries must be defined through background color shifts.
*   **Action:** Place a `surface-container-low` card against a `surface` background. The change in tone is the border.
*   **Nesting:** Use the hierarchy of `surface-container-lowest` to `surface-container-highest` to create depth. An inner card should always be one "tier" removed from its parent container.

### The "Glass & Gradient" Rule
To avoid a flat, "out-of-the-box" look:
*   **Signature Textures:** Use a subtle linear gradient (Primary to Primary-Container) for hero buttons and urgent blood-request cards. This adds a "liquid" depth appropriate for the brand.
*   **Glassmorphism:** Use `surface` colors with 80% opacity and a `20px` backdrop-blur for floating navigation bars or specialized "Blood Type" overlays.

---

## 3. Typography: Montserrat Editorial
We use **Montserrat** (Weights: 400, 500, 600, 700, 800) to convey a sense of modern urgency.

*   **Display (800 weight):** Used for impact metrics (e.g., "450ml Donated"). Large, bold, and authoritative.
*   **Headlines (700 weight):** Used for section titles. Ensure generous letter-spacing (-0.02em) to maintain a premium feel.
*   **Title & Body (500/400 weight):** Use `title-md` for interactive labels and `body-lg` for instructional text. 
*   **Labels (600 weight):** Always uppercase with +5% letter-spacing when used for `BloodTypeBadges` to ensure instant legibility in high-stress environments.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are often too "muddy" for a clean medical UI. We use **Tonal Layering** and **Ambient Light.**

*   **The Layering Principle:** Depth is achieved by stacking. A `surface-container-lowest` card (Pure White) sitting on a `surface` background (#f8f9fa) creates a natural lift.
*   **Ambient Shadows:** When an element must float (e.g., a Bottom Sheet), use an extra-diffused shadow: `0 12px 32px rgba(25, 28, 29, 0.04)`. The shadow color is a low-opacity version of `on-surface`, never pure black.
*   **The "Ghost Border" Fallback:** If accessibility requires a container definition in a low-contrast area, use the `outline-variant` token at **15% opacity**. It should be felt, not seen.

---

## 5. Components

### Buttons & Interaction
*   **Primary Action:** Gradient fill (Primary to Primary-Container), `xl` (1.5rem) rounded corners. Use `800` weight Montserrat text.
*   **Secondary/Hospital Action:** `surface-container-high` background with `secondary` text. No border.
*   **Tertiary (Plasma):** `tertiary-container` background with `on-tertiary-container` text.

### Specialized Badges
*   **BloodTypeBadge:** A `48px` circular container using `primary` for the background and `surface` for the text. Use `headline-sm` (Montserrat 700) for the blood group (e.g., "A+").
*   **DonationTypeBadge:** A pill-shaped chip using `xl` rounding. Use `tertiary` for Plasma and `primary` for Blood.

### Cards & Lists
*   **The Divider Rule:** Forbid 1px dividers. Separate list items using `16px` of vertical white space or by alternating background tones between `surface` and `surface-container-low`.
*   **Hospital Cards:** Use `surface-container-lowest` with a "Ghost Border" and an `md` (0.75rem) corner radius.

### Input Fields
*   **State:** Use `surface-container-highest` for the field background.
*   **Active State:** No heavy border; instead, use a `2px` thick indicator on the bottom using the `primary` token and a subtle `surface-tint` glow.

---

## 6. Do's and Don'ts

### Do:
*   **Do** use asymmetrical margins. A wider left-hand margin for headlines creates an editorial, high-end feel.
*   **Do** prioritize "Breathing Room." If a screen feels crowded, increase the spacing scale rather than adding lines or boxes.
*   **Do** use `on-surface-variant` for secondary text to maintain a soft, professional contrast.

### Don't:
*   **Don't** use 100% black text. Always use `on-surface` (#191c1d) for better readability on digital screens.
*   **Don't** use standard Material Design "Elevated Cards" with heavy shadows. They feel dated and "heavy."
*   **Don't** mix the Plasma Purple (#7b1fa2) with the Medical Blue (#1e88e5) in the same component. Keep these visual "lanes" separate to prevent user error.

---

## 7. Spacing & Rhythm
This system relies on a **Linear 8pt Grid**, but emphasizes "The Void." Use large `xl` (32px+) gaps between major sections to signal a transition in information hierarchy. This "Negative Space" is a key tool in conveying the "Professional" and "Modern" pillars of the brand.```