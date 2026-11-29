# UI/UX Design Specification — ReleaseCheck

Reference mockup inspected: `https://public-swap.s3.us-east-1.amazonaws.com/releasecheck.png`

## 1. Visual Direction
Minimalist, crisp, developer-focused productivity UI closely matching the reference mockup:
- Light neutral canvas (`#FFFFFF`) with cool-slate card borders (`#CBD5E1` / `#E2E8F0`) and subtle header strip (`#F8FAFC`).
- Deep slate typography (`#0F172A` headings, `#334155` body, `#64748B` secondary metadata).
- Signature indigo/violet primary accent (`#5B4FE9`, hover `#4F46E5`) for primary buttons and active links.
- Explicit pointer cursor (`cursor: pointer`) on all enabled buttons/links and `cursor: not-allowed` on disabled buttons (overriding Tailwind v4 Preflight's default button cursor).

## 2. Color Palette & Status Indicators
- **Primary Action**: `#5B4FE9` (white text, rounded `6px`, subtle shadow).
- **Card Surface**: `#FFFFFF` with `border-slate-300`; header strip `bg-slate-50/90` with `border-slate-200`.
- **Status Badges** (`client/src/components/StatusBadge.jsx` — strictly server-derived):
  - `PLANNED`: `bg-slate-100 text-slate-700 border-slate-200` -> `Planned`
  - `ONGOING`: `bg-amber-50 text-amber-700 border-amber-200` -> `Ongoing`
  - `DONE`: `bg-emerald-50 text-emerald-700 border-emerald-200` -> `Done`
- **Delete Actions**: Slate-to-rose hover on list rows and detail header, backed by `ConfirmDialog` (`Escape` key support and loading guard).

## 3. Typography & Spacing
- **Font Stack**: `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif`.
- **Page Header**: Centered `ReleaseCheck` (`text-3xl font-bold`) + subtitle `Your all-in-one release checklist tool` (`text-sm text-slate-600`).
- **Layout Container**: `max-w-4xl mx-auto px-4 py-8 sm:px-6 sm:py-12`.

## 4. Implemented Views & Components

### 4.1 Release Listing View (`ReleasesPage.jsx`)
- **Card Header Bar**: Left label `All releases` (`text-[#6366F1]`), right `New release` button (`#5B4FE9`, `PlusCircle` icon).
- **Desktop Table (`hidden md:block`)**: Columns `Release`, `Date` (`Intl.DateTimeFormat` short date + time), `Status` (`StatusBadge`), `Checklist` (mini progress bar + `X/8`), and `View` (`Eye`) / `Delete` (`Trash2`) actions.
- **Mobile & Tablet Cards (`md:hidden`)**: Stacked full-width cards showing release name, `StatusBadge`, formatted date, progress bar (`X/8 steps`), and 2-column `min-h-[40px]` `View` / `Delete` buttons with zero horizontal overflow.

### 4.2 Create Release Modal (`CreateReleaseModal.jsx`)
- Modal dialog with `Release name` (required, max 255 chars, autofocus), `Due date & time` (`datetime-local`, prefilled to tomorrow rounded hour), and `Additional remarks / tasks` (optional textarea).
- Displays inline validation alerts (`role="alert"`) for missing name/date and Apollo GraphQL errors; navigates directly to the newly created release detail page on success.

### 4.3 Release Detail View (`ReleaseDetailPage.jsx`)
- **Card Header Bar**: Left clickable breadcrumb `All releases > <Release Name>`; right `Delete` button.
- **Metadata Row**: Read-only `Release` name box, formatted `Date` box, live `StatusBadge`, `X of 8 completed` (`aria-live="polite"`), and full-width progress bar.
- **Checklist Section**: 8 interactive checkboxes loaded from `GET_CHECKLIST_STEPS` (`min-h-[40px]` clickable label rows) dispatching `SET_RELEASE_STEP_COMPLETION` with Apollo `optimisticResponse` for instant status/progress updates.
- **Additional Information Editor**: `Additional remarks / tasks` textarea + `Save` button (`Check` icon) with `"Saved changes"` confirmation feedback.

## 5. Loading, Empty, Error & Accessibility States
- **Loading**: Pulse skeleton placeholders (`aria-busy="true"`).
- **Empty**: Centered `"No releases yet"` state with direct `New release` CTA.
- **Error**: Rose alert banner with error message and `Retry` button calling Apollo `refetch()`.
- **Accessibility**: Semantic `<nav aria-label="Breadcrumb">`, `role="dialog"` + `aria-modal="true"`, `htmlFor` label bindings, `aria-live="polite"`, and keyboard-accessible controls.
