# Design Language: Catalytic Apparatus Modernism

> The official brand and interface specification for **Sveltyzer** — a compiled, native-first SvelteKit + Tauri application framework. Informed by the transparent clarity of **mid-century borosilicate laboratory glassware**, the unbroken routing of **flame-bent distillation conduits**, and the surgical restraint of **Swiss/German scientific instrumentation**.
> **Status:** Core visual specification for Sveltyzer web properties, documentation, marketing artifacts, and native desktop application shells. Built to unify brand identity with compiled software ergonomics.

---

## 1. The essence

**Working name:** Catalytic Apparatus Modernism (CAM).

**One-sentence description:** Build software, visuals, and developer tools that feel **distilled rather than assembled** — calm borosilicate-clean vessels, continuous mandrel-bent pathways, surgical porcelain surfaces, calibrated measurement marks, and a single unmistakable thermal-vermilion reaction point.

**The central idea:** *A precision laboratory instrument built for daily craft — quiet until it reacts.* It should feel engineered by an optical and scientific glassware house, never dressed up in generic SaaS neon or novelty science-fair clip art.

**Five core characteristics:**

1. **Continuous conduit geometry:** Forms travel in unbroken, constant-gauge paths and smooth concentric bends rather than fragmented, bolted panels.
2. **Vessel containment:** Outer silhouettes stay calm, flat-bottomed, and geometrically grounded so high-energy internal processes remain effortless to read.
3. **Hard-edge occlusion depth:** Spatial hierarchy comes from clean overlapping planes and crisp directional cast shadows — never muddy Gaussian blurs or foggy glassmorphism.
4. **Thermal contrast:** Surgical laboratory neutrals (porcelain, quartz, kiln-slate) hold the visual field so a single vermilion catalytic signal commands instant focus.
5. **Compiled honesty:** Mirroring Svelte and Rust compiling away runtime bloat, nothing ornamental survives the build — every border, tick mark, and highlight performs operational work.

**Emotional targets:** lucid · distilled · immediate · calibrated · tactile · lightweight · deliberate · kiln-fired · exact.

**Avoid the wrong impression:** not a cartoon chemistry set, not bubbling green-slime potions, not purple-gradient AI SaaS boilerplate, not dusty retro-paper nostalgia, and not sluggish Electron-style chrome bloat.

---

## 2. Why it feels distinctive

Sveltyzer's visual identity pulls from three distinct physical craft traditions. Treat them as a **calibrated system of proportions**, not a single gimmick stamped across every screen.

### A. Borosilicate vessel clarity — laboratory glassware lineage

Heat-resistant laboratory glassware solves an exact engineering problem: hold volatile thermal reactions inside a vessel so clear, balanced, and uniform that the operator sees the reaction rather than the container.

* Anchor compositions on wide, stable bases with clean vertical proportions and uncluttered interior volume.
* Maintain uniform boundary thickness across structural outlines so containers read as blown or extruded rather than haphazardly boxed.
* Use **transparent containment**: keep chrome, window frames, and card borders ultra-quiet so user content and live state sit clearly inside the vessel.
* Let crisp rim edges and subtle specular boundaries define planes instead of heavy drop shadows.
* Leave generous calm headroom above primary focal points — the visual equivalent of the open neck of a flask where vapor and energy resolve.

**Design lesson:** The container exists to make the reaction legible. When the frame shouts, the tool fails.

### B. Continuous bent-conduit flow — distillation coil & enamel ribbon lineage

Directly anchored by the Sveltyzer mark, this pillar gives the brand its unmistakable kinetic signature: a single, continuous, constant-width conduit looping back on itself with crisp layered overlaps.

* Express pipelines, state transitions, and brand graphics as **unbroken directional paths** flowing from input to output.
* Bend curves around shared geometric centers (mandrel radii) so parallel walls stay concentric through every turn.
* Indicate z-order and depth using **razor-sharp occlusion shadows** tucked tightly underneath overlapping folds — zero soft feathering.
* Keep interior channels crisp white or high-contrast neutral so looped geometry stays airy and immediately readable even at `16px` favicon scale.
* Reserve tiny geometric spark markers (open rings, sharp 4-point vectors) strictly for points of transformation — compilation, live reload, or export.

**Design lesson:** Energy looks sharpest when routed through a clean, continuous channel rather than scattered across a canvas.

### C. Calibrated instrument utility — German & Swiss workbench lineage

Mid-century precision audio, optical, and measurement hardware proved that high-density technical tools can feel serene when every control sits on a rational grid and color is treated as signal rather than paint.

* Pair stark matte porcelain or slate housings with hairline graduation ticks, aligned labels, and disciplined spacing.
* Treat bright vermilion strictly as an **active actuator** — the primary trigger, the live indicator, the focal entry point.
* Keep controls flush, tactile, and immediately responsive, with clear mechanical states (idle, armed, engaged, verified).
* Separate prose from instrumentation: readable human copy stays clean, while measurements, build sizes, paths, and versions switch to tabular monospace.

**Design lesson:** Calibration creates calm. When every element sits on an obvious measurement grid, dense native apps feel effortless.

### How to blend the three

**Default blend for Sveltyzer:** **50% borosilicate vessel clarity + 30% continuous bent-conduit flow + 20% calibrated instrument utility.**

Use these ratios as art-direction ballast. Most of an interface should breathe with clear vessel restraint, letting conduit graphics carry brand identity and instrument calibration handle dense technical data.

---

## 3. Form grammar: the rules of shape

### Grounded silhouette first

Every icon, illustration, and hero composition must read cleanly in single-color flat ink with all shading removed.

Use:

* **Stable, bottom-weighted footprints** (conical vessels, anchored cards, grounded desktop toolbars) that convey native solidity.
* **Concentric corner geometry** where nested elements strictly obey $R_{\text{outer}} = R_{\text{inner}} + d_{\text{padding}}$.
* **Constant-gauge strokes** for iconography, diagrams, and brand illustrations (no arbitrary thick-to-thin brush tapering).
* **Crisp hairline dividers** (`1px`) separating functional zones like etched glass graduations.
* **Selective micro-sparks** (4-point crisp stars or hollow droplets) limited to one accent cluster per focal area.

### Mandrel-bent curvature

Curves behave like flame-worked glass tubing or mandrel-bent metal conduit, not freehand blobs. Straight segments transition tangentially into circular arcs of disciplined radii (`6px`, `12px`, `20px`, or full semicircle folds in conduit graphics). Avoid wavy organic squiggles or jagged sci-fi polygon notches.

### Overlap & occlusion rules

Depth in Sveltyzer is **layered and physical**, never blurry:

* Where one graphic ribbon, badge, or stacked sheet crosses another, define separation with either a **clean white knock-out gap** or a **hard-edged directional cast shadow** (`15%–22%` opacity darkened tone, `0px` blur).
* Never float UI cards in giant cloudy shadows. Keep elevation close to the workbench surface.

### Negative space & breathing room

Treat empty canvas as **laboratory air** — it prevents visual contamination between distinct controls. Keep generous quiet space around the flask mark, section headlines, and primary CTAs. Inside dense desktop workbenches, maintain crisp, uniform micro-gutters (`8px`–`12px`) so controls never bleed into each other.

### Grounded symmetry with internal kinetics

Anchor outer frames symmetrically (centered marks, balanced column grids, level toolbars), then introduce energy inside the container through diagonal conduit folds, ascending spark motifs, or asymmetric split-pane content.

---

## 4. Material and finish language

| Material expression | Appearance | Suggested usage |
| --- | --- | --- |
| **Kiln porcelain** | Crisp, matte mineral off-white with zero glare | Default light canvas, editorial pages, documentation |
| **Frosted quartz** | Ultra-clean subtle off-white surface with hairline edge | Raised cards, sidebars, secondary workbench panes |
| **Clear borosilicate** | Crisp refractive border with subtle `8px` backdrop clarity | Native Tauri floating sheets, command palettes, top bars |
| **Vitreous vermilion enamel** | Dense, kiln-fired orange-red with flat graphic punch | Brand mark, primary triggers, active conduit paths |
| **Crucible slate** | Deep, warm-neutral dark mineral matte (never blue-black) | Dark-mode workbench, code blocks, terminal panes |
| **Anodized stand aluminum** | Quiet, low-reflectance neutral gray | Hairline dividers, window chrome, muted icons, borders |

**Finish rules:**

* Lead with **matte mineral clarity** (`Kiln porcelain` / `Crucible slate`) before any reflective or translucent treatment.
* Restrict any single view to **two neutral materials + one catalytic enamel accent**.
* Keep transparency restrained and high-clarity — never let heavy milky blur muddy text contrast.
* In brand illustrations and 3D renders, contrast smooth glazed vermilion enamel against matte chalk ceramic and clear borosilicate glass.
* On the web and in desktop WebViews, imply material honesty through crisp 1px borders, exact tonal steps, and hard occlusion shadows rather than heavy texture bitmaps.

---

## 5. Color system

Sveltyzer is **light-first by default** (bright laboratory clarity that immediately separates it from dark-only developer clichés), paired with an equally engineered **Crucible dark mode** for long desktop coding and creative sessions.

### Core mineral neutrals

| Token | Hex | Role |
| --- | --- | --- |
| `porcelain-0` | `#FFFFFF` | Pure vessel interior, elevated surfaces, mark channels |
| `chalk-50` | `#FAF9F7` | Primary light workbench & studio canvas |
| `quartz-100` | `#F2F0EC` | Secondary panels, inset inputs, sidebar wells |
| `beaker-200` | `#E3DFD8` | Crisp hairline borders, structural graduations |
| `pipette-400` | `#9E988E` | Muted metadata, inactive icons, placeholder ticks |
| `slate-600` | `#57534E` | Secondary body copy, captions, helper labels |
| `crucible-900` | `#1C1917` | Primary dark ink (light mode) & raised dark surfaces |
| `kiln-950` | `#110F0E` | Deep dark-mode canvas & terminal backdrop |

### Catalytic & reagent accents

| Token | Hex | Intended character |
| --- | --- | --- |
| `catalyst-vermilion` | `#FF3E00` | Signature brand ignition, primary CTA, active conduit |
| `kiln-ember` | `#D42E00` | Pressed actuator state, hard fold shadows on vermilion |
| `vermilion-wash` | `#FFF1EC` | Quiet tinted highlight behind active rows or callouts |
| `distill-teal` | `#0F766E` | Verified build, native export ready, passing check |
| `reagent-amber` | `#B45309` | Compiler warning, pending state, diagnostic caution |
| `litmus-cobalt` | `#1D4ED8` | External technical references, neutral info markers |

**Color ratio guideline:** Aim for **82% mineral neutrals / 12% structural quartz & borders / 6% catalytic vermilion (or functional reagent)**.

**Light mode (default):** warm chalk canvas + pure porcelain vessels + hairline beaker borders + deep crucible ink + sharp vermilion trigger.

**Dark mode (Crucible):** warm kiln-950 backdrop + crucible-900 panels + subtle warm-ash borders (`#2D2926`) + clean chalk ink + vivid vermilion signal.

**Bad:** giant full-bleed orange backgrounds behind paragraphs, purple/magenta SaaS glow blobs, cool blue-tinted dark grays that clash with vermilion, or mixing three reagent accents on the same card.

---

## 6. Typography

**Character:** crisp, rational, and Swiss-bench legible — human enough for clear onboarding, exact enough for compiler telemetry.

* **Display:** a tight, confident neo-grotesk or geometric sans with crisp terminals and open counters. Keep headlines concise, sentence-case or tightly tracked (`-0.025em` to `-0.035em`), and grounded.
* **Body:** a neutral, high-x-height sans engineered for sustained reading inside docs and native desktop interfaces.
* **Telemetry & Code:** a crisp monospace with unmistakable `0`/`O` and `1`/`l` distinction for CLI flags, bundle sizes (`1.8 MB`), route paths, Rust crates, and graduated labels.
* **Weights:** Regular (`400`) for body copy; Medium (`500`) for navigation and controls; Semibold (`600`) for headers and active labels; Bold (`700`) reserved strictly for primary hero statements and numerical callouts.
* **Numerals:** Enforce `font-variant-numeric: tabular-nums` across all metrics, build timers, versions, and tables so live updates never jitter horizontally.
* **Graduated section markers:** Pair hairline rules with compact uppercase mono indices (`01 / STATIC ADAPTER`, `02 / TAURI IPC`) tracked at `+0.08em`.

**Recommended open-source stack:** **Instrument Sans** or **Plus Jakarta Sans** for display; **Inter** for UI and long-form body; **JetBrains Mono** or **Geist Mono** for code and instrumentation. (Verify font licenses prior to bundling inside offline Tauri binaries.)

Avoid wide stretched sci-fi headers, decorative slab serifs, low-contrast light-weight gray paragraphs, and all-caps body blocks.

---

## 7. Composition, grid & native framing

Treat every layout as either a **calibrated specification sheet** (web/docs) or a **quiet laboratory workbench** (native desktop apps).

### Web & documentation layouts

* Build on a disciplined **12-column desktop grid** (`max-width: 1200px`, `24px` gutters) and **4-column mobile grid**.
* Use exposed hairline rules (`1px solid var(--svz-border)`) to structure sections into clear rectangular chambers without enclosing everything in heavy boxes.
* **Recommended page cadence:** grounded vessel headline + live interactive/compiled proof → visual conduit architecture diagram → compact feature specification matrix → real benchmark numbers (cold start, binary size, RAM) → direct single-command install.
* Pair high-impact conduit graphics with generous porcelain whitespace — never stack two dense visual blocks back-to-back without a quiet typographic breather.

### Native Tauri desktop shell framing

Sveltyzer exists to ship lean native desktop apps, not bloated browser tabs wearing window chrome.

* **Zero hero waste:** Desktop shells open directly into functional workspace planes — compact `36px–40px` integrated titlebar/toolbar, collapsible left rail (`220px–240px`), primary work vessel, optional right inspector.
* **Visible separation of planes:** Use subtle tonal shifts (`chalk-50` rail beside `porcelain-0` main canvas) separated by crisp `1px` borders rather than nesting cards inside cards inside cards.
* **Compact density:** Favor `4px` base spacing increments and crisp `32px` control heights for primary desktop toolbars so power users see more of their actual work.

---

## 8. UI component language

Translate **vessel containment, continuous conduits, and calibrated controls** into usable components — never literal beaker shapes around text inputs.

### Vessels (cards & containers)

* Crisp `1px` borders on `porcelain-0` (light) or `crucible-900` (dark) surfaces with disciplined radii (`8px`–`12px`).
* Ground primary cards with a razor-thin bottom lip (`0 1px 0 var(--svz-border)`) or subtle inset framing — skip cloudy `24px`-blur shadows.
* Allow **one signature hero card or architectural callout** per page to carry a vermilion conduit accent stripe or clipped reaction badge; keep surrounding containers completely calm.

### Actuators (buttons, toggles & inputs)

* **Primary actuator:** Solid `catalyst-vermilion` (`#FF3E00`) with pure white semibold label for the single primary action on screen; or solid `crucible-900` for high-frequency utility commits inside dense apps.
* **Secondary actuator:** `porcelain-0` surface with crisp `1px` `beaker-200` border and subtle `0 1px 0` tactile edge.
* **Tactile feedback:** On hover, border tightens or vermilion shifts cleanly toward `kiln-ember`; on active press, displace downward by `1px` (`translateY(1px)`) and collapse the bottom lip so it clicks like a calibrated bench switch.
* **Inputs:** Clean `quartz-100` recessed wells that lift to `porcelain-0` with a crisp `2px` vermilion focus ring on engagement.

### Conduits (navigation, tabs & progress)

* Active tabs, sidebar items, and step indicators connect via a crisp `2px` vermilion bar or solid conduit indicator that glides smoothly along the track.
* Progress indicators and build pipelines should read like calibrated graduated tubes: clean hairline track, crisp vermilion fill, tabular percentage readout aligned to the right.

### Icons

* Uniform `1.75px` or `2px` stroke weight with clean rounded joins and mandrel-like corner arcs matching the Sveltyzer brand mark.
* Keep icons strictly operational (compile, route, bundle, export, inspect). Never scatter decorative flasks, atoms, or sparkles next to ordinary settings items.

### Data visualization & benchmarks

* Prioritize honest zero-based bar comparisons, clean step lines, and crisp tabular tables (ideal for comparing Sveltyzer binary sizes, memory footprints, and build times).
* Use hairline neutral gridlines, subtle tick marks, and `catalyst-vermilion` strictly for the Sveltyzer data series while comparison series stay in muted mineral grays.

### Motion

Sveltyzer compiles away framework overhead — its motion must feel **instantaneous, snappy, and mechanically damped**, never floaty or theatrical.

* **Micro-interaction / actuator snap:** `90–140ms`
* **Panel / drawer / command palette:** `170–220ms`
* **Conduit trace / hero reveal:** `280–420ms`
* **Primary curve:** `cubic-bezier(0.16, 1, 0.3, 1)` (immediate departure, crisp zero-bounce settle)

Never use bouncy rubber springs, perpetual floating animations, or pulsing glow halos. Always honor `prefers-reduced-motion: reduce` by collapsing translations to instant opacity swaps.

---

## 9. Digital design tokens

Drop-in CSS baseline ready for SvelteKit (`src/app.css`) and Tauri desktop shells.

```css
:root {
  /* Mineral neutrals — Light (Porcelain default) */
  --svz-bg: #faf9f7;
  --svz-surface: #ffffff;
  --svz-surface-inset: #f2f0ec;
  --svz-text: #1c1917;
  --svz-text-muted: #57534e;
  --svz-text-subtle: #9e988e;
  --svz-border: #e3dfd8;
  --svz-border-strong: #c9c3b8;

  /* Catalytic & reagent signals */
  --svz-accent: #ff3e00;
  --svz-accent-hover: #d42e00;
  --svz-accent-wash: #fff1ec;
  --svz-accent-ink: #ffffff;
  --svz-success: #0f766e;
  --svz-warning: #b45309;
  --svz-info: #1d4ed8;

  /* Hard-edge tactile elevation (zero muddy blur) */
  --svz-shadow-lip: 0 1px 0 rgba(28, 25, 23, 0.08);
  --svz-shadow-fold: 2px 2px 0 rgba(28, 25, 23, 0.06);
  --svz-shadow-sheet: 0 12px 32px -12px rgba(28, 25, 23, 0.14), 0 0 0 1px var(--svz-border);

  /* Concentric mandrel radii */
  --svz-radius-xs: 4px;
  --svz-radius-sm: 6px;
  --svz-radius-md: 10px;
  --svz-radius-lg: 16px;
  --svz-radius-full: 9999px;

  /* Calibrated 4px spacing scale */
  --svz-space-1: 4px;
  --svz-space-2: 8px;
  --svz-space-3: 12px;
  --svz-space-4: 16px;
  --svz-space-6: 24px;
  --svz-space-8: 32px;
  --svz-space-12: 48px;
  --svz-space-16: 64px;

  /* Typography */
  --svz-font-display: 'Instrument Sans', 'Plus Jakarta Sans', system-ui, sans-serif;
  --svz-font-body: Inter, system-ui, -apple-system, sans-serif;
  --svz-font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;

  /* Compiled snap motion */
  --svz-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --svz-dur-fast: 110ms;
  --svz-dur-base: 190ms;
  --svz-dur-slow: 340ms;
}

[data-theme="dark"] {
  /* Crucible workbench mode */
  --svz-bg: #110f0e;
  --svz-surface: #1c1917;
  --svz-surface-inset: #161412;
  --svz-text: #f5f3ef;
  --svz-text-muted: #a8a29e;
  --svz-text-subtle: #78716c;
  --svz-border: #2d2926;
  --svz-border-strong: #443e3a;

  --svz-accent: #ff4d14;
  --svz-accent-hover: #ff6a3d;
  --svz-accent-wash: rgba(255, 62, 0, 0.14);
  --svz-accent-ink: #ffffff;
  --svz-success: #2dd4bf;
  --svz-warning: #f59e0b;
  --svz-info: #60a5fa;

  --svz-shadow-lip: 0 1px 0 rgba(0, 0, 0, 0.45);
  --svz-shadow-fold: 2px 2px 0 rgba(0, 0, 0, 0.35);
  --svz-shadow-sheet: 0 16px 40px -12px rgba(0, 0, 0, 0.6), 0 0 0 1px var(--svz-border);
}

```

**Accessibility requirement:** Never use `catalyst-vermilion` (`#FF3E00`) for small body text on white or dark surfaces without checking contrast (use `#C83000` for small vermilion text links on light chalk, and `#FF784D` on dark crucible). Pair color states with clear icons or text labels.

---

## 10. Brand mark, iconography & 3D asset construction

When extending the Sveltyzer flask-and-conduit mark into diagrams, app icons, splash screens, or 3D renders, preserve its physical construction logic:

1. **Establish the vessel perimeter first:** Flat horizontal base, balanced trapezoidal taper, clean upright neck with subtle outward lip flare.
2. **Route one continuous conduit inside:** Maintain a uniform stroke thickness throughout the entire loop. Every inner curve shares a center with its outer curve.
3. **Cut crisp overlap shadows:** Where the conduit crosses behind or in front of the vessel wall or itself, apply a tight, hard-edged darker vermilion shadow (`#C82A00`) — never an airbrushed gradient smear.
4. **Keep the channel open:** Leave a clean white or background-toned hollow channel inside the conduit loop so the silhouette stays breathable and unmistakable at small native app-icon sizes (`32×32`, `64×64`).
5. **Place one catalytic spark cluster:** Position at most 2–3 crisp vector primitives (open circle, small four-point spark) centered above the vessel mouth to imply reaction without cluttering the silhouette.
6. **For 3D assets:** Model real wall thickness on clear borosilicate glass vessels (`IOR ~1.47`) enclosing smooth, glazed ceramic-vermilion tubing, lit on a bright matte porcelain sweep with crisp caustics and clean directional shadows.

---

## 11. Imagery, art direction & photography

Preferred visual formats for Sveltyzer releases, docs, and showcases:

* **High-key studio specimen:** A single borosilicate vessel or glazed vermilion conduit object centered on matte chalk porcelain, sharp softbox reflections, clean architectural shadow.
* **Orthographic pipeline schematic:** Flat, constant-stroke technical flowcharts showing SvelteKit → `adapter-static` → Rust/Tauri native binary using clean mandrel bends and single-vermilion active paths.
* **Native app frame showcase:** Real, crisp desktop app screenshots set inside minimal native OS chrome on a quiet chalk or crucible studio plane — never tilted at wild 3D perspective angles.
* **Macro calibration detail:** Tight close-up of a crisp typography spec, etched glass graduation scale, or enamel bend highlighting tactile surface craft.

Grade all photography toward **warm neutral daylight (`5500K`), clean white highlights, and crisp charcoal shadows**, keeping color saturation exclusively inside the vermilion focal element.

---

## 12. Handling the mid-century lab & Swiss influence properly

Mid-century European scientific design (1930s Bauhaus glassware through 1970s Swiss/German laboratory hardware) is Sveltyzer's historical anchor — **not a costume**.

**Retain:**

* Radical structural transparency (seeing how the vessel and mechanism work);
* Disciplined modular grids and rational typographic hierarchy;
* Honest matte mineral surfaces paired with one fearless functional vermilion;
* Zero decorative filler ("less, but better" applied to compiled software).

**Discard:**

* Yellowed paper grain, faux-aged halftone noise, and vintage sepia filters;
* Rigid print-poster grids that break responsive desktop panes or accessibility;
* Novelty mad-scientist tropes (bubbling test tubes, cartoon beakers, glowing green liquids);
* Cold, lifeless sterile minimalism that strips away the warm kinetic punch of the coiled conduit mark.

**Key distinction:** Mid-century lab utility is the engineering philosophy; Catalytic Apparatus Modernism is a living native software system.

---

## 13. Context variants

Select the matching mode based on what you are building:

| Variant | Design priority | Best uses |
| --- | --- | --- |
| **Workbench** *(Default)* | High clarity, compact spacing, crisp 1px panes, zero visual noise | Native Tauri desktop apps, creator tools, local AI wrappers, settings UIs |
| **Catalyst / Hero** | Bold conduit graphics, dramatic whitespace, crisp vermilion focal punch | Sveltyzer homepage, release announcements, social launch cards, repo banners |
| **Spec Sheet / Docs** | Exposed hairline grid, generous reading measure, tabular mono telemetry | Documentation sites, API references, benchmark reports, migration guides |
| **Crucible (Dark)** | Deep warm-slate matte planes, low eye-strain contrast, luminous vermilion signal | Video/media editors, developer consoles, late-night desktop studios |

When unsure, default to **Workbench** on light porcelain. It delivers Sveltyzer's signature clarity immediately without overwhelming everyday utility.

---

## 14. Application recipes

### Framework landing page (`sveltyzer.*`)

* **Hero:** Left-aligned crisp headline + 2-line compiled-native value prop + single `catalyst-vermilion` CTA and copyable CLI command; right side holds a clean vessel-and-conduit interactive visual or real native binary size readout.
* **Architecture strip:** Horizontal mandrel-bent conduit diagram tracing SvelteKit static build straight into a native Tauri binary.
* **Benchmark section:** Exposed hairline Spec Sheet table comparing cold start, RAM usage, and installer size (tabular monospace, vermilion highlight strictly on Sveltyzer).
* **Starter showcase:** Flat, crisp screenshots of real native desktop shells on `quartz-100` surfaces.

### Native SvelteKit + Tauri desktop app shell

* **Window chrome:** Integrated compact titlebar (`38px`) blending seamlessly into `chalk-50` or `kiln-950` with subtle bottom hairline border.
* **Layout:** Left navigation rail (`quartz-100` / `crucible-900`) with single `2px` vermilion active indicator; primary workspace on pure `porcelain-0` / `kiln-950`.
* **Feedback:** Instant `110ms` actuator snap, inline graduated progress rails for Rust/local compute jobs, calm toast notifications anchored cleanly at the corner.

### Documentation & developer portal

* **Navigation:** Persistent quiet tree on the left, clean `68ch` reading column in the center, compact mono Table of Contents on the right.
* **Code blocks:** Deep `crucible-900` vessels even in light mode (giving code immediate physical weight) with a flush top header strip showing filename and copy actuator.
* **Callouts:** `vermilion-wash` left-bordered strips for critical build notes; `quartz-100` strips for general technical context.

### App icon, repo banner & social cards

* **App icon:** Centered Sveltyzer flask-and-conduit mark on pure porcelain squircle (or crucible dark squircle), generous outer margin (`18%`), crisp hard-edge overlap shadows preserved.
* **Social / OG card:** Asymmetric 2-zone split — large cropped conduit mark or orthographic schematic on one side, bold tight-tracked title + mono version tag (`v1.0 / SVELTE + TAURI`) on the other, separated by a crisp hairline rule.

---

## 15. Reusable prompts

### A. Universal Sveltyzer art direction prompt

> Design **[ASSET / INTERFACE]** in Sveltyzer's Catalytic Apparatus Modernism language. Combine the transparent restraint of mid-century borosilicate laboratory glassware, the kinetic flow of continuous mandrel-bent vermilion enamel conduits, and the calm precision of German/Swiss scientific instruments. Ground the composition on warm matte porcelain (`#FAF9F7`) or deep crucible slate (`#110F0E`) with crisp 1px mineral borders, tabular monospace instrumentation, and hard-edged directional overlap shadows rather than blurry drop shadows. Reserve vivid vermilion (`#FF3E00`) strictly for the primary focal action or active conduit. Zero purple SaaS gradients, zero cartoon chemistry clichés, zero decorative clutter.

### B. Brand icon & conduit illustration prompt

> Create a crisp vector brand illustration for **[CONCEPT]** matching the Sveltyzer visual mark: constant-gauge smooth mandrel-bent tubing looping cleanly inside a minimal geometric laboratory vessel silhouette. Pure white background, vibrant solid vermilion-orange (`#FF3E00`) outer conduit with clean white interior channels and razor-sharp dark-vermilion (`#C82A00`) hard-edged cast shadows strictly where loops overlap. Add at most one minimal 4-point geometric spark and tiny hollow circle above the focal opening. Flat modern precision vector craft, zero gradients, zero textures, readable at 32px.

### C. SvelteKit + Tauri desktop UI prompt

> Design a native desktop application interface for **[APP PURPOSE]** using Sveltyzer's Workbench variant. Light-first warm porcelain palette (`#FAF9F7` shell, `#FFFFFF` active work pane, `#E3DFD8` hairline 1px borders, `#1C1917` charcoal ink), compact 38px integrated titlebar, collapsible icon-and-label sidebar with a crisp 2px `#FF3E00` active rail indicator, tabular JetBrains Mono metrics, and zero fluffy drop shadows. Make every control feel instantaneous, flat, tactile, and natively compiled rather than a bloated web page inside a frame.

### D. 3D studio hero render prompt

> Render a minimalist studio product still life representing **[CONCEPT]**: a clear, precision-blown borosilicate glass laboratory vessel with realistic thin wall refraction resting on a matte warm-chalk porcelain surface, enclosing a smooth, continuous mandrel-bent coil of glossy vermilion-orange (`#FF3E00`) glazed ceramic tubing. High-key bright daylight softbox lighting, crisp clean glass caustics, sharp studio shadows, ultra-minimal architectural composition, generous negative space. No text, no watermarks, no glowing neon.

### E. One-line shorthand

> **Catalytic Apparatus Modernism: borosilicate vessel clarity + continuous mandrel-bent vermilion conduits + Swiss laboratory bench calibration, hard-edge overlap depth, mineral matte neutrals, and zero compiled-out ornament.**

---

## 16. Anti-patterns and corrections

| Weak choice | Why it breaks Sveltyzer | Better direction |
| --- | --- | --- |
| Bubbling green-liquid / cartoon beaker graphics | Turns a serious native framework into clip art | Abstract into clean vessel silhouettes and crisp mandrel conduits |
| Heavy frosted glassmorphism + rainbow blobs | Looks sluggish, bloated, and generic | Crisp `1px` mineral borders on flat porcelain or crucible planes |
| Large soft drop shadows (`blur: 40px`) | Feels floaty and ungrounded | Hairline bottom lips (`0 1px 0`) and hard-edged overlap shadows |
| Orange backgrounds covering huge areas | Causes instant eye fatigue and kills signal hierarchy | Keep 80%+ mineral neutrals; reserve `#FF3E00` for ignition points |
| Tapered brush curves or mixed stroke weights | Clashes with the constant-gauge flask-and-coil logo | Use uniform stroke widths and concentric circular bend radii |
| Slow springy bounce animations | Contradicts Svelte + Rust compiled speed | Fast `110ms–190ms` damped snaps (`cubic-bezier(0.16, 1, 0.3, 1)`) |
| Cool blue-gray dark mode (`#0F172A`) | Clashes harshly with warm vermilion enamel | Use warm mineral darks (`#110F0E` / `#1C1917` Crucible slate) |
| Web-marketing padding inside desktop apps | Makes Tauri apps feel like wrapped websites | Tight `4px` workbench grid, `38px` titlebar, high information clarity |
| Decorative sparkles beside every heading | Dilutes the catalytic spark into generic "AI magic" | Limit micro-sparks strictly to the brand mark or single build trigger |

---

## 17. Evaluation rubric

Score each criterion from **0 = absent**, **1 = partial**, **2 = exemplary**. Ship only at **16/20 or higher**, with zero contrast or ergonomics failures.

1. The layout breathes with calm, uncluttered vessel containment.
2. Graphic lines and corners obey consistent gauge and concentric mandrel radii.
3. Depth is conveyed through clean tonal planes or hard-edged overlaps, never blurry shadows.
4. Mineral neutrals dominate while `#FF3E00` acts unmistakably as the single focal signal.
5. Typography cleanly separates human prose from tabular monospace telemetry.
6. Every rule, tick, border, and icon performs real functional work.
7. Motion feels compiled, immediate, and mechanically damped (with reduced-motion support).
8. Desktop views feel genuinely native to the OS rather than padded web templates.
9. The piece clearly belongs to the same family as the Sveltyzer flask-and-coil mark.
10. Contrast, keyboard navigation, and scannability hold up in both Porcelain and Crucible modes.

**Three final litmus checks:**

* If you remove the Sveltyzer wordmark, does the piece still feel unmistakably distilled, calibrated, and native?
* Does the vermilion accent guide the user's eye to the single most important action within half a second?
* Could you delete any visual element without losing clarity — and if so, why hasn't it been compiled away?

---

## 18. Design lineage and reference map

The physical principles above draw from verifiable industrial and typographic design foundations; all CSS tokens, art-direction blends, and native UI rules are original specifications tailored for Sveltyzer.

1. **Wilhelm Wagenfeld — Jenaer Glaswerk Schott & Gen. Heat-Resistant Glassware (1932)** ([MoMA: Teapot](https://www.moma.org/collection/works/2787), [MoMA: Cup and Saucer](https://www.moma.org/collection/works/3943)): Foundational model for uniform borosilicate wall clarity, functional spout geometry, and honest transparent containment.
2. **Otto Schott & Corning Borosilicate Physics** ([Corning Museum of Glass — What is Pyrex or borosilicate glass?](https://info.cmog.org/node/626)): Material inspiration for low thermal expansion, high-temperature shaping, and durability under rapid state transitions.
3. **Dieter Rams — Ten Principles for Good Design (c. 1976)** ([Design Manifestos archive](https://designmanifestos.org/dieter-rams-ten-principles-for-good-design/)): Philosophical grounding for unobtrusive tools, honest construction, thorough micro-details, and "less, but better" restraint.
4. **Josef Müller-Brockmann — *Grid Systems in Graphic Design*** ([Niggli Verlag](https://niggli.ch/en/products/rastersysteme-fur-die-visuelle-gestaltung)): Structural foundation for objective modular grids, rational typographic cadence, and disciplined alignment across documentation and dense interfaces.

---

**For repository reuse:** Drop this file into the root of Sveltyzer (`design.md`) and specify the target variant (**Workbench**, **Catalyst / Hero**, **Spec Sheet / Docs**, or **Crucible**) alongside your component or asset request. The guiding rule stays constant: **distill the interface until only the vessel, the conduit, and the reaction remain.**
