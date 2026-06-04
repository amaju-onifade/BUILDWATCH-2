---
trigger: always_on
---

# Rule: Design System

## Token Pipeline

The source of truth is `tokens/color-tokens.json` and `tokens/design-tokens.tokens.json` (Figma exports). The build script `tokens/convert-tokens.js` generates `tokens/theme-tokens.css` from them. All components consume `theme-tokens.css` at runtime.

Do not edit `theme-tokens.css` directly — it is overwritten by `convert-tokens.js`. After every modification to `tokens/color-tokens.json` or `tokens/design-tokens.tokens.json`, you MUST use the `run_command` tool to execute `node tokens/convert-tokens.js`. Never commit JSON changes without updating the CSS.

**Token files:**
- `tokens/color-tokens.json` — color palettes and light/dark role mappings
- `tokens/design-tokens.tokens.json` — typography definitions from Figma
- `tokens/theme-tokens.css` — generated CSS custom properties (consumed by components)
- `tokens/convert-tokens.js` — build script that produces `theme-tokens.css`

## Mandatory: Use CSS Variables, Never Raw Values

The agent must never write hardcoded color values or typography values anywhere in this codebase.

**Wrong:**
```css
color: #1a1a1a;
font-size: 16px;
font-family: 'Inter', sans-serif;
background: #f5f5f5;
```

**Correct (use actual tokens from `theme-tokens.css`):**
```css
color: var(--color-on-surface);
font-size: var(--typography-body-large-font-size);
font-family: var(--typography-body-large-font-family);
background: var(--color-surface);
```

You MUST use the `view_file` tool to read `tokens/theme-tokens.css` before writing any CSS. Do not guess token names. If you need a color or spacing value that is not in the design system, pause and ask the USER to provide the correct token or approve a new one. Do not hardcode a pixel or hex value as a fallback.

## Typography Usage

Map tokens to UI roles following this convention:

| Token group | Used for |
|---|---|
| `display-*` | Hero text, large marketing banners (rarely used) |
| `headline-*` | Page titles, section titles |
| `title-*` | Card titles, dialog headings, product names |
| `body-*` | Paragraphs, descriptions, running text |
| `label-*` | Button labels, form labels, tags, badges, small metadata |

Within each group, use `large` for the primary instance and `medium`/`small` for hierarchy. Product descriptions in a card use `body-medium`. The card's title uses `title-medium`. The page heading uses `headline-medium`.

Examples:
- Product page title → `var(--typography-headline-medium-font-size)` + `var(--typography-headline-medium-line-height)`
- Product description → `var(--typography-body-medium-font-size)` + `var(--typography-body-medium-line-height)`
- Button text → `var(--typography-label-large-font-size)` + `var(--typography-label-large-font-weight)`
- Price display → `var(--typography-title-large-font-size)` + `var(--typography-title-large-line-height)`
- Form label → `var(--typography-label-medium-font-size)` + `var(--typography-label-medium-line-height)`
- Caption / helper text → `var(--typography-body-small-font-size)` + `var(--typography-body-small-line-height)`

Always pair font-size with the corresponding line-height from the same token group.

## Spacing Scale

Use multiples of 4px for all spacing (margin, padding, gap). Do not use arbitrary values.

Allowed: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`

## Border Radius

The product has a consistent border radius. Use these values only:

- Small elements (badges, tags): `4px`
- Buttons and inputs: `8px`
- Cards and modals: `12px`

## Styling Method

- All component styles use CSS Modules (`.module.css` files). Name the file after the component: `Button.tsx` → `Button.module.css`.
- No inline `style={{}}` props except for truly dynamic values that cannot be expressed in CSS (e.g., a progress bar width driven by a number).
- No Tailwind. No styled-components. CSS Modules only.

## Z-Index Scale

Use these values only:

| Layer | z-index |
|---|---|
| Dropdowns, tooltips | 10 |
| Sticky headers | 20 |
| Modals and dialogs | 30 |
| Toast notifications | 40 |
| Loading spinners / fullscreen overlays | 50 |

Do not use values outside this scale. If you need a new layer, pause and ask the USER for approval.

## Elevation (Shadow Scale)

Use minimal elevation. Borders create hierarchy by default — shadows are reserved for floating or overlapping elements only.

| Level | Usage | Value |
|---|---|---|
| 0 | Default — no elevation | `none` |
| 1 | Subtle lift for inputs on hover/focus | `0 1px 2px rgba(0,0,0,0.06)` |
| 2 | Modals and popovers | `0 4px 8px rgba(0,0,0,0.08)` |
| 3 | Critical alerts only | `0 8px 16px rgba(0,0,0,0.10)` |

Do not use `box-shadow` values outside this scale. Prefer a border treatment over a shadow wherever possible. Level 3 should be rare — if you find yourself reaching for it outside of a critical alert, reconsider the component design.

## Dark Mode

The default is light mode. Dark mode activates automatically when the user's system preference is `prefers-color-scheme: dark`. The `theme-tokens.css` file includes a `@media (prefers-color-scheme: dark)` block that swaps all color role variables.

Do NOT add:
- A manual dark mode toggle (unless the product explicitly requires it — ask first)
- `class="dark"` or `data-theme` switching logic in components
- Hardcoded dark-mode color overrides in component CSS

The correct approach: use `var(--color-*)` tokens everywhere. They resolve to the correct value in both light and dark mode automatically. Test by toggling your OS appearance setting.

## Mobile-First

BuildWatch users are primarily on mobile. Every component must be built mobile-first:

- Default styles target mobile (small screens).
- Use `@media (min-width: 768px)` to layer in desktop styles.
- Touch targets must be a minimum of 44px tall.
- The project dashboard must be fully functional on a 375px viewport.

---

## Page Layout

BuildWatch has two distinct user interfaces serving different roles and contexts. Each has its own layout rules. Do not apply owner interface patterns to the proxy interface, or vice versa.

### Owner Interface (Desktop-Primary)

The owner interface is data-dense and optimised for desktop screens. Unlike the general mobile-first rule above, the owner interface is built desktop-first, with responsive adjustments for smaller screens layered in secondarily. This is justified by the nature of the work: owners are reviewing financial data, tables, and project timelines, which require horizontal space to be usable.

**Shell layout:**
- Persistent sidebar navigation: `120px` wide when collapsed, `240px` wide when expanded
- Main content area: `max-width: 1400px`, centred
- Fixed header that always shows current project context (name, location, budget, completion %)
- Two-column layout for the main dashboard where appropriate

**Content patterns:**
- Data tables are the primary display unit — sortable columns, sticky headers, `1px` borders
- Milestone and task cards are table-like and scannable, with expand/collapse for detail
- Photo grids use thumbnails with metadata overlays (not a social feed aesthetic)
- Activity log uses a chronological, terminal-style feed with timestamps
- Charts: line graphs for trends, bar charts for comparisons — no 3D or decorative chart types
- Financial and measurement figures use monospace styling (see typography tokens)
- Status indicators use colour-coded dots: green = done, orange = in review, red = issue

### Proxy / Field Interface (Mobile-First)

The proxy interface is used on construction sites — outdoors, in variable lighting, often on a phone with one hand. It is task-focused and must eliminate friction.

**Shell layout:**
- Single column, `100%` width
- Bottom navigation bar with a maximum of 4 items
- Sticky header displaying offline/sync status

**Field mode adaptations:**
The interface must remain fully usable in direct sunlight and glare. Apply the following adjustments on top of the standard token-based styles:

- Borders increase to `2px` (higher contrast in sunlight)
- Font weights step up one level (tokens that resolve to Regular become Medium; Medium becomes Semi-Bold)
- All buttons must be a minimum of `48px` tall
- All tap targets must be a minimum of `44×44px` with clearly visible boundaries
- Reduce visible secondary actions — show only the primary action for each task by default

**Navigation:**
- Bottom navigation only — no sidebar, no top-level hamburger menu
- Maximum 4 navigation items; if more destinations are needed, ask the USER before adding a fifth
- Sticky header must always show current sync/offline status so field workers know whether their submissions have gone through

---

## Screen Layouts

Reference descriptions for all 19 screens derived from the wireframes. These define the expected structure and content of each screen. Use them as the source of truth when building or modifying a screen.

---

### Owner Screens (9 screens)

#### Screen 1 — Home Dashboard

Two-column layout within the main content area. Left column is wider and contains the primary project summary cards. Right column contains the activity feed and inspector/proxy status widgets.

**Top bar:** Project selector dropdown (e.g. "Mr. Adaeze's Residence") on the left, notification bell on the right.

**Left column — top row (three stat cards side by side):**
- Project Health: large percentage figure with a circular progress indicator and a label ("On Track")
- Days Since Last Update: single large number
- Budget Spent: currency figure with a "of [total]" sub-label

**Left column — Milestone Progress:**
A horizontal stepper showing all project phases (Foundation, Block Work, Roof Level, Roof Covering, Plumbing, Finishing) with status indicators beneath each (Completed, In Progress, Pending). This is a read-only progress tracker, not an interactive stepper.

**Left column — Latest Submission:**
Shows the timestamp of the most recent submission. Displays a horizontal row of photo thumbnails with an overflow count badge (e.g. "+5"). Below the thumbnails, a "View All Updates" button (full width).

**Left column — AI Analysis Alert:**
A highlighted card showing a brief AI-generated alert message (e.g. "1 anomaly detected in latest update") with a "View Analysis" action button.

**Right column — Inspector widget:**
Shows assigned inspector name and a "Book Inspector" CTA button.

**Right column — Activity Heartbeat:**
A small bar chart showing proxy activity over time (days on x-axis, submission frequency on y-axis). Label reads "Your proxy is keeping the site active."

**Bottom of left column — Owner identity row:**
Avatar, owner name, and role label ("Owner") in a compact footer row inside the content area.

---

#### Screen 2 — Project Setup

Single-column form layout. Used to create or edit a project. A back arrow in the header returns to the previous screen.

**Form sections (top to bottom):**
- Project Information: fields for Project Name, Location, Build Type, Start Date
- Milestone Template: a single select input (e.g. "Nigerian Residential (Standard) — 12 phases") that auto-populates the milestone list below
- Milestone list: each phase shown as a labelled row with a budget input field and a status badge. Phases: Foundation, Block Work, Roof Level, Roof Covering, Plumbing, Finishing. Each row shows Budget and Spent values once the project is underway.
- Budget Allocation: displays Total Project Budget with an "Allocate Budget" action button
- Invite Proxy: email or phone input field, a relationship dropdown (e.g. "Family"), and a "Send Invite" button
- Invite Contractor (Optional): email or phone input field and a "Send Invite" button

---

#### Screen 3 — Milestone Timeline

Full-width list layout. A filter bar at the top allows filtering by phase ("All Phases" dropdown) and sort order ("Latest First" dropdown).

Each milestone is a card in a vertical list. Card contents:
- Phase name and completion date (if completed) or status label (e.g. "In Progress", "Pending")
- Budget and Spent figures side by side
- A "Review" action button appears on the active milestone only
- Timestamp of the latest submission for that milestone

The list is ordered by phase sequence. Completed phases appear above the active phase, which appears above pending phases.

---

#### Screen 4 — Photo Log

Two-filter bar at the top: phase filter ("All Phases") and sort ("Latest First") plus a search icon.

Content is grouped by date and milestone. Each group has a date heading and milestone label, followed by a horizontal row of photo thumbnails. Overflow is indicated with a "+N" badge on the last visible thumbnail.

Groups are stacked vertically in reverse chronological order. This is a read-only browsing view — tapping a photo opens a full-screen viewer (not shown in wireframes).

---

#### Screen 5 — AI Analysis Report

Three-tab layout at the top: Overview, Details, Compare. The wireframe shows the Overview tab active.

**Overview tab contents:**
- AI Stage Assessment card: shows "Likely Completion" as a large percentage (e.g. 78%) with a confidence label ("High") and a progress bar
- Submission Photos: a grid of photo thumbnails with an overflow badge
- Key Observations: a bulleted list of AI-generated text observations
- Answer Confidence bar: a labelled progress bar (High — 78%)
- Inspector Recommendation: a text field (e.g. "Not required now")

This screen is read-only. No user input fields.

---

#### Screen 6 — Budget Tracker

Header row shows three summary figures side by side: Total Budget, Spent, Remaining — each as a large currency value with a label.

Below the summary, a data table with columns: Milestone, Budget, Spent, Status, and a release action column. Each row represents one phase. The Status column uses badge styling (e.g. "Released", "Pending", "Locked"). A "Request Release" button appears at the bottom of the table for milestones that are eligible.

A secondary tab row (Milestone Budget / Release History / Pending Releases) allows switching views within the budget tracker.

---

#### Screen 9 — Notifications

Two filter tabs at the top: "All" and "Action Required (2)" — the badge count on the second tab is dynamic.

Each notification is a list row containing:
- Icon on the left indicating notification type (submission, milestone, AI alert, inactivity warning, inspector report)
- Title and body text (two lines max, truncated)
- Timestamp aligned to the right ("2h ago", "16h ago", "2d ago" etc.)
- A "New" badge on unread items

A "View All Notifications" button appears at the bottom of the list.

---

### Proxy Screens (6 screens)

#### Screen 10 — Proxy Home

Simple single-column list of assigned projects. Each project card contains:
- Project name
- Current milestone label and status
- Last submission timestamp
- A "New Submission" primary button (full width within the card)

Multiple project cards stack vertically. Bottom navigation bar: Home, Submissions, Audit Trail, Profile (Reduced to 4 items strictly per the navigation rule).

---

#### Screen 11 — Site Submission (2-Tap Flow)

A stepped flow indicated by a three-step progress indicator at the top: Capture → Confirm → Submit.

The active step (Capture) fills the screen with a large camera tap target — a dashed-border rectangle with a camera icon and the label "Tap to open camera or upload photos". A note beneath reads "Photos are geo-tagged automatically."

This screen intentionally has minimal UI. The single action is capturing or uploading photos. No secondary actions are visible.

---

#### Screen 12 — Capture & Review

Shows step 2 of the submission flow (Confirm active in the progress indicator).

A count label shows how many photos have been selected (e.g. "6 photos selected"). Photos are displayed in a 3×2 thumbnail grid. Each thumbnail has a remove (×) button in the top-right corner.

Below the grid:
- An "Add more" ghost button on the left
- A "Continue" primary button on the right

No other UI elements. The screen is focused entirely on reviewing the selected photos before proceeding.

---

#### Screen 13 — Confirm Milestone

Step 3 of the submission flow (Submit active in the progress indicator).

A dropdown at the top allows the proxy to select the current milestone (e.g. "Roof Level"). Below the dropdown, an optional text area for adding a note ("Any update or comment…") with a character counter (0/300).

Two navigation buttons at the bottom: "Back" (ghost) and "Next" (primary).

---

#### Screen 14 — Confirmation

Full-screen success state. Centre-aligned layout with:
- A large checkmark icon in a circle
- Heading: "Submitted Successfully!"
- Sub-text confirming the owner has been notified, with a timestamp

Two buttons stacked below: "View History" (secondary) and "Back to Home" (primary).

No other UI elements. This screen should feel resolved and calm — not prompt the user toward further action.

---

#### Screen 15 — Submissions History

A chronological list of past submissions made by this proxy. Each list item contains:
- Timestamp (time and date)
- Milestone label
- Photo count and delivery status badge (e.g. "Delivered")

Items are ordered most recent first. A "View All Inspectors" button appears at the bottom — this may be misplaced in the wireframe and should be confirmed with product.

---

#### Screen 9 (Proxy) — Inspector Network

A search bar at the top with a location filter dropdown ("All Locations") on the right.

Each inspector is shown as a list row containing:
- Avatar
- Name and location
- Star rating and review count
- Price per visit
- A "Book Visit" primary button aligned to the right

Rows are separated by a divider. A "View All Inspectors" link appears at the bottom of the visible list.

---

### Contractor Screens (5 screens)

#### Screen 16 — Contractor Home

Single-column list of assigned projects, similar in structure to the Proxy Home screen. Each project card contains:
- Project name
- Current milestone and status label
- Payment status label (e.g. "Awaiting Approval")
- A "View Milestones" secondary button

Bottom navigation: Home, Milestones, Submit Evidence, Payments, Profile.

---

#### Screen 17 — Milestone View

A numbered vertical list of all project phases. Each row contains:
- Phase number and name
- Status badge (Approved, Awaiting Approval, Locked)
- Budget figure aligned to the right

Approved milestones show the released amount. Locked milestones are visually de-emphasised (reduced opacity or muted colour token). The active milestone is highlighted.

---

#### Screen 18 — Submit Evidence (Roof Level)

An upload-focused screen for a specific milestone. The milestone name appears in the page heading.

The upload area is a large dashed-border rectangle with a cloud-upload icon and the label "Drag & drop or click to upload (Max 10 photos)".

Below the upload area:
- An optional note text area ("Add a note (optional)" / "Explain work completed, any issues or delays…") with a character counter (0/300)

Two buttons at the bottom: "Back" (ghost) and "Submit for Review" (primary, full width).

---

#### Screen 19 — Payment Status (Roof Level)

A stepped status list showing the payment flow for the current milestone. Steps shown:
1. Submitted — with timestamp
2. Under Review — with explanatory label ("Owner is reviewing your evidence.")
3. Approved — with note ("Payment will be released")

The current active step is highlighted. Completed steps show a checkmark. Future steps are de-emphasised.

A summary row at the bottom shows Milestone Budget and Status side by side ("N1,200,000 — Awaiting Approval"). A "View Details" button below the summary.

---

#### Screen 19 — Contractor Profile

A standard profile form layout with the following fields displayed in read/edit mode:
- Full Name
- Phone
- Email
- Bank details (bank name and account number)

An "Edit Profile" button at the bottom of the form.

---

### Legend

The wireframe legend defines the following visual conventions used across all screens. Replicate these in code using the appropriate tokens and components:

| Symbol | Meaning |
|---|---|
| House icon | Dashboard / Overview |
| Arrow icon | Workflow step / navigation |
| Filled rectangle | Action button |
| Grey rectangle | Image / photo placeholder |
| Lines | Data / table row |
| Bell icon | Notification / alert |
