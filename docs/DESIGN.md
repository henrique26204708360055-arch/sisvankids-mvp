---
name: Clinical Care & Vulnerability Intelligence
colors:
  surface: '#f9f9ff'
  surface-dim: '#cfdaf2'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d8e3fb'
  on-surface: '#111c2d'
  on-surface-variant: '#3e4947'
  inverse-surface: '#263143'
  inverse-on-surface: '#ecf1ff'
  outline: '#6e7977'
  outline-variant: '#bdc9c6'
  surface-tint: '#006a63'
  primary: '#005c55'
  on-primary: '#ffffff'
  primary-container: '#0f766e'
  on-primary-container: '#a3faef'
  inverse-primary: '#80d5cb'
  secondary: '#006b5f'
  on-secondary: '#ffffff'
  secondary-container: '#6df5e1'
  on-secondary-container: '#006f64'
  tertiary: '#2d5951'
  on-tertiary: '#ffffff'
  tertiary-container: '#467169'
  on-tertiary-container: '#c5f3ea'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#9cf2e8'
  primary-fixed-dim: '#80d5cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#00504a'
  secondary-fixed: '#71f8e4'
  secondary-fixed-dim: '#4fdbc8'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005048'
  tertiary-fixed: '#bdece2'
  tertiary-fixed-dim: '#a2d0c6'
  on-tertiary-fixed: '#00201c'
  on-tertiary-fixed-variant: '#224e47'
  background: '#f9f9ff'
  on-background: '#111c2d'
  surface-variant: '#d8e3fb'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
  headline-lg:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
  metric-display:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 38px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  margin: 2rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

## Brand & Style

This design system establishes a clinical yet deeply empathetic environment tailored for public health agents, pediatricians, nutritionists, and social workers conducting early childhood triages (0 to 6 years). The brand ethos bridges healthcare precision with human-centric social assistance: trustworthy, objective, calm, and protective. 

The aesthetic is Modern HealthTech SaaS, inspired by clean clinical dashboards. It eliminates visual clutter and high-cognitive fatigue through disciplined negative space, soft structural borders, accessible contrast ratios, and deliberate semantic color coding. The visual language conveys warmth through soft teal and mint accents while maintaining rigorous institutional authority via solid typography, structured tabular data, and distinct risk stratification tokens.

## Colors

The color palette is built for rapid visual triage, high accessibility (WCAG AA/AAA compliance), and low cognitive stress during continuous screen usage.

### Core Application Palette
- **Primary Teal (`#0F766E`)**: Anchors critical actions, main navigation states, and primary callouts. Represents institutional stability and healthcare clinical rigor.
- **Secondary Teal (`#14B8A6`)**: Used for active icons, secondary action highlights, progress indicators, and visual metrics.
- **Support / Soft Tint (`#CCFBF1`)**: Used for active menu background selections, soft accent badges, metric card icons, and subtle interactive states.
- **Canvas / App Background (`#F8FAFC`)**: A cool, muted slate background separating elevation surfaces cleanly without glare.
- **Surface / Cards (`#FFFFFF`)**: Pure white containers for data cards, modal dialogues, input fields, and panels.
- **Border & Divider (`#E2E8F0`)**: Subtle separation lines maintaining grid structure without heavy visual weight.

### Typography Scales
- **Text Main (`#1E293B`)**: High contrast slate-900 for labels, headings, and primary body text.
- **Text Muted / Secondary (`#64748B`)**: Secondary metadata, timestamps, helper texts, and inactive icon states.

### Clinical Risk Indicators (Semantic Triaging)
Semantic status tokens must always pair text, background, and border to ensure high legibility:
- **Low Risk / Adequado**:
  - Text: `#16A34A`
  - Background: `#DCFCE7`
  - Border: `#86EFAC`
- **Moderate Risk / Atenção**:
  - Text: `#D97706`
  - Background: `#FEF3C7`
  - Border: `#FDE68A`
- **High Risk / Alerta Crítico**:
  - Text: `#DC2626`
  - Background: `#FEE2E2`
  - Border: `#FCA5A5`

## Typography

Inter is chosen for its exceptional micro-legibility, geometric clarity, and high-performance rendering in data-intensive health interfaces. 

### Typographic Hierarchy Rules
- **Numerical Indicators & Anthropometric Data**: Metrics (Z-scores, weight, height, BMI-for-age) must utilize `metric-display` with tabular numbers (`font-feature-settings: 'tnum'`) to avoid shifting widths during rapid form data entry.
- **Section Headers**: Primary views utilize `headline-lg` (desktop) and downscale to `headline-lg-mobile` on smaller viewports.
- **Input Labels & Clinical Attributes**: `label-md` is standard for form field descriptors, coupled strictly with uppercase letter tracking (`0.025em`) when applied to micro-badges and column headers.
- **Body & Clinical Descriptions**: Standard narrative entries, medical observations, and triage notes utilize `body-md` in regular weight (`400`) to guarantee relaxed reading ergonomics.

## Layout & Spacing

The layout is built upon an 8pt / 4pt sub-grid system. The interface conforms to a persistent dual-pane architectural model: a fixed lateral navigation drawer coupled with a fluid, responsive main workspace.

### Grid & Structural Layout
- **Sidebar Navigation**: Fixed 260px desktop width (collapsible to 72px icon rail on compact screens).
- **Workspace Canvas**: Fluid container with a max-width envelope of `1440px`, centering on ultra-wide monitors.
- **Grid Configuration**: 12-column responsive layout with `1.5rem` (`24px`) gutters on desktop screens (`>= 1024px`), transforming to an 8-column layout with `1rem` (`16px`) gutters on tablets (`768px - 1023px`), and a 4-column single-stack view with `1rem` margins on mobile devices (`< 768px`).

### Component Spacing Rhythm
- **Micro Spacing (`space-xs` to `space-sm`)**: In-badge padding, text-to-icon spacing, input field trailing action offsets.
- **Form & Card Density (`space-md` to `space-lg`)**: 16px internal card padding for dense data widgets, 24px internal padding for multi-field assessment forms.
- **Macro Spacing (`space-xl` to `space-2xl`)**: Section dividers, separation between summary triage metric cards and dynamic growth charts.

## Elevation & Depth

This design system uses a gentle, clean elevation system suited for healthcare applications. Elevation relies on low-contrast structural borders paired with ultra-diffuse shadows tinted with slate hues rather than stark black drops.

### Elevation Hierarchy
- **Level 0 (Flat / Canvas)**: `#F8FAFC` base application canvas. No shadow.
- **Level 1 (Surface Cards & Panels)**: `#FFFFFF` background bound by a 1px solid border (`#E2E8F0`) and an ambient shadow: `box-shadow: 0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 1px 2px -1px rgba(15, 23, 42, 0.03)`.
- **Level 2 (Hover States & Active Cards)**: Elevated triage items, hovered table rows, or selected patient profiles: `box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.07), 0 2px 4px -2px rgba(15, 23, 42, 0.05)`.
- **Level 3 (Popovers, Select Menus & Tooltips)**: `box-shadow: 0 10px 15px -3px rgba(15, 23, 42, 0.08), 0 4px 6px -4px rgba(15, 23, 42, 0.04)`.
- **Level 4 (Clinical Modals & Critical Alert Overlays)**: Central triage evaluation modals with a solid 40% backdrop blur overlay (`rgba(15, 23, 42, 0.45)`) and `box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.12), 0 8px 10px -6px rgba(15, 23, 42, 0.06)`.

## Shapes

The shape system conveys safety, clinical warmth, and modern ergonomics using rounded corners that prevent harshness while avoiding overly playful toy-like contours.

- **Base Radius (`rounded-md` - 8px / 0.5rem)**: Standard buttons, text inputs, dropdown triggers, and triage status pills.
- **Container Radius (`rounded-lg` - 12px / 0.75rem to 16px / 1rem)**: Clinical assessment cards, anthropometric metric boxes, and side drawer containers.
- **Modal & Sheet Radius (`rounded-xl` - 24px / 1.5rem)**: Top-level dialogs, triage wizard steps, and growth chart containers.
- **Pill Radius (`rounded-full`)**: Semantic risk indicator badges, avatar containers, and floating step tracker badges.

## Components

### Buttons
- **Primary**: Background `#0F766E`, text `#FFFFFF`, border none. Hover: `#115E59`. Active: `#134E4A`. Focus ring: 2px offset with `#14B8A6`. Height: 40px (desktop), 44px (touch). Radius: 8px.
- **Secondary**: Background `#CCFBF1`, text `#0F766E`, border 1px solid transparent. Hover: `#99F6E4`.
- **Outline**: Background `#FFFFFF`, text `#1E293B`, border 1px solid `#E2E8F0`. Hover: `#F8FAFC`.
- **Destructive**: Background `#DC2626`, text `#FFFFFF`. Hover: `#B91C1C`.

### Risk & Status Badges (Semantic Chips)
Compact, non-interactive or filterable elements displaying clinical nutritional risk or social vulnerability levels:
- **Low Risk**: Background `#DCFCE7`, border 1px solid `#86EFAC`, text `#16A34A`, padding `2px 10px`, font size `12px`, weight `600`, pill-shaped (`rounded-full`). Includes a 6px dot icon prefix.
- **Moderate Risk**: Background `#FEF3C7`, border 1px solid `#FDE68A`, text `#D97706`, padding `2px 10px`, font size `12px`, weight `600`, pill-shaped.
- **High Risk**: Background `#FEE2E2`, border 1px solid `#FCA5A5`, text `#DC2626`, padding `2px 10px`, font size `12px`, weight `600`, pill-shaped.

### Form Inputs & Anthropometric Fields
- **Container**: Height 40px, background `#FFFFFF`, border 1px solid `#E2E8F0`, radius 8px, text `#1E293B`, placeholder `#94A3B8`.
- **Focus State**: Border color `#0F766E` with an outer soft halo `box-shadow: 0 0 0 3px rgba(20, 184, 166, 0.2)`.
- **Validation**:
  - Critical/Error: Border `#DC2626`, text label message in `#DC2626`.
- **Unit Affixes**: Attached labels (e.g., "kg", "cm", "meses") right-aligned in `#64748B` with a solid `#F8FAFC` background separator.

### Cards & Metric Containers
- **Standard Card**: White `#FFFFFF` fill, 1px border `#E2E8F0`, rounded 12px or 16px, shadow level 1.
- **Hero Triage / Summary Card**: Left accent border (4px solid `#0F766E` or specific triage risk color) highlighting vulnerable profiles at a glance.

### Fixed Navigation Sidebar
- **Background**: `#FFFFFF` with a right border 1px solid `#E2E8F0`.
- **Active Navigation Item**: Background `#CCFBF1`, text `#0F766E`, font weight `600`. Left indicator tab: 3px solid `#0F766E`.
- **Inactive Item**: Text `#64748B`, transparent background. Hover state: `#F8FAFC` with text `#1E293B`.
- **Icons**: 20px stroke icons (Lucide / Heroicons style, 1.75px stroke width).

### Growth Percentile Charts & Step Wizards
- **Step Wizard (Triagem Infantil)**: Stepper indicator with numbers enclosed in `#CCFBF1` circles with `#0F766E` text when completed, solid `#0F766E` when active, and `#F1F5F9` when pending.
- **Chart Zones**: Anthropometric curve zones (WHO curves) rendered with low-opacity fills (`rgba(20, 184, 166, 0.08)`) and high-contrast alert thresholds for malnutrition or severe acute malnutrition.