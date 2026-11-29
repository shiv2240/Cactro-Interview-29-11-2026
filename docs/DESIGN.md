# UI/UX Design Specification — ReleaseCheck

Reference mockup inspected: `https://public-swap.s3.us-east-1.amazonaws.com/releasecheck.png`

## 1. Visual Direction
Minimalist, crisp, developer-focused productivity UI matching the reference mockup:
- Light neutral canvas (`#FFFFFF` / `#F8FAFC`) with subtle cool-slate borders (`#CBD5E1` / `#E2E8F0`).
- Deep slate typography (`#0F172A` headings, `#334155` body, `#64748B` secondary metadata).
- Signature indigo/violet primary accent (`#5B4FE9`, hover `#4F46E5`) for primary buttons and active links.
- Clean tabular data presentation on desktop, transitioning cleanly to stacked cards on tablet/mobile.

## 2. Color Palette & Status Indicators
- **Primary Action**: `#5B4FE9` (white text, rounded `6px`, subtle shadow).
- **Card Surface**: `#FFFFFF` with `1px solid #CBD5E1` border; top header strip `#F8FAFC` with bottom border `#E2E8F0`.
- **Status Badges** (automatically derived):
  - `PLANNED`: Neutral slate pill (`bg-slate-100 text-slate-700 border-slate-200`) — label `Planned`
  - `ONGOING`: Amber/blue pill (`bg-amber-50 text-amber-700 border-amber-200`) — label `Ongoing`
  - `DONE`: Emerald pill (`bg-emerald-50 text-emerald-700 border-emerald-200`) — label `Done`
- **Danger / Delete**: Clean slate/red hover icon button on list rows; prominent action button on detail header with confirmation modal to prevent accidental deletion.

## 3. Typography & Spacing
- **Font Family**: Inter / system-ui sans-serif stack (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Page Header**: Centered `ReleaseCheck` (`28px–32px`, `font-bold`, `#0F172A`) + subtitle `Your all-in-one release checklist tool` (`14px`, `#475569`).
- **Main Container**: Centered max-width `900px`, generous outer padding (`px-4 py-8 sm:py-12`).

## 4. Views & Components

### 4.1 Release Listing View (`/`)
- **Card Header Bar**: Left label `All releases` (muted indigo `#818CF8`, `font-medium`); right primary button `New release` with plus-circle icon.
- **Desktop Table (`>= md`)**:
  - Columns: `Release`, `Date`, `Status`, `Progress`, `View`, `Delete`.
  - `Date`: Readable formatted date & time (e.g., `Nov 29, 2026, 5:00 PM`).
  - `Progress`: Compact indicator e.g. `3/8` with mini progress bar.
  - `View`: Text + eye icon button navigating to `/releases/:id`.
  - `Delete`: Text + trash icon button opening delete confirmation.
- **Mobile/Tablet Cards (`< md`)**:
  - Full-width cards stacked vertically (`gap-3`), showing Release Name, Status badge, Due Date, Progress bar (`X / 8`), and large touch-friendly `View` / `Delete` buttons (`min-h-[40px]`). Zero horizontal scrolling.

### 4.2 Create Release Form (Modal / Drawer)
- Triggered by `New release` button.
- Fields:
  - `Release name` (required text input, max 255 chars, autofocus).
  - `Due date & time` (required `datetime-local` input).
  - `Additional information` (optional textarea).
- Client-side + server-side validation messages displayed inline.
- Submit button disabled with spinner while mutation is in flight.

### 4.3 Release Detail View (`/releases/:id`)
- **Card Header Bar**:
  - Left breadcrumb: `All releases` (clickable link back to `/`) `>` `<Release Name>`.
  - Right button: `Delete` (indigo or danger button with trash icon; confirms before deleting and returns to `/`).
- **Metadata Row**:
  - `Release` name field (read-only display matching mockup layout) + `Date` formatted due date/time + live `Status` badge + completion counter (`X of 8 steps completed`) & progress bar.
- **Checklist Section**:
  - Vertical list of the 8 canonical steps (`16px`–`18px` touch-friendly checkboxes, clickable full row label, clear checked state).
  - Clicking a checkbox immediately dispatches `setReleaseStepCompletion` with optimistic UI update / per-step busy indicator and automatically updates the status badge & progress counter.
- **Additional Information Editor**:
  - Label: `Additional remarks / tasks`
  - Placeholder: `Please enter any other important notes for the release`
  - Resizable textarea + bottom-right `Save ✓` button (`#5B4FE9`), showing saved confirmation feedback (`Saved` / subtle toast) when persisted.

## 5. States & Accessibility
- **Loading State**: Clean skeleton rows / spinner inside card container.
- **Empty State**: Helpful message ("No releases yet") with a prominent `Create your first release` button.
- **Error State**: Alert banner with human-readable GraphQL/network error message and a `Retry` button.
- **Accessibility**: Semantic `<button>`, `<label htmlFor=...>`, keyboard-navigable checkboxes, visible focus rings, `aria-live="polite"` for status/save updates, sufficient color contrast (`>= 4.5:1`).
