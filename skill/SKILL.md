---
name: ui-visual-style-guide
description: Visual design system, layout architecture, color tokens, and Tailwind CSS guidelines derived from the CoreShift reference dashboard for the EventShift Ticket Booking System.
---

# Visual Style Guide & UI Skill (`EventShift`)

Use this skill whenever building or updating UI components, pages, or styling in `frontend/`. All interfaces must adhere strictly to these visual rules extracted from the reference dashboard style guide.

## 1. Visual Philosophy
- **Clean, Airy, Light-Mode SaaS Aesthetic**: Crisp white surfaces resting on a cool neutral canvas with hairline borders (`1px solid`), subtle elevation, and zero visual clutter.
- **High-Contrast Restraint**: Primarily monochrome (`#FFFFFF`, `#F5F6F8`, `#111827`) punctuated by **Electric Violet (`#7C4DFF`)** for primary data highlights and interactive focus, plus minimal semantic accents.
- **Geometric Precision**: Rounded corners throughout (`rounded-2xl` for cards, `rounded-xl` for pills/buttons/inputs, `rounded-lg` for nav items), paired with thin `1.5px` stroke icons (`lucide-react`).

## 2. Color Tokens
| Role | Hex / Tailwind Token | Usage |
| --- | --- | --- |
| App Canvas | `#F5F6F8` (`bg-[#F5F6F8]`) | Outer page background behind cards |
| Primary Surface | `#FFFFFF` (`bg-white`) | Sidebar, cards, modals, table surfaces |
| Secondary Track / Input | `#F3F4F6` (`bg-[#F3F4F6]`) | Search inputs, subtle bar tracks, hover fills |
| Hairline Border | `#E7E9EE` (`border-[#E7E9EE]`) | Card edges, dividers, profile switcher |
| Primary Ink / Active Pill | `#111318` (`text-[#111318]` / `bg-[#111318]`) | Headings, primary buttons, active segmented pills, count badges |
| Secondary / Muted Text | `#6B7280` / `#8A92A0` | Subtitles, timestamps, axis/meta labels |
| Primary Brand Accent | `#7C4DFF` (`#7C4DFF`) | Highlight bars, primary focus rings, active accents |
| Soft Lavender Accent | `#A78BFA` / `#EDE9FE` | Secondary chart segments, subtle accent badges |
| Semantic Available / Confirmed | `#10B981` / `#ECFDF5` | Confirmed bookings, available status chips |
| Semantic Warning / Sold Out / Cancel | `#EF4444` / `#FFF1F2` | Sold out, started, cancellation actions, errors |

## 3. Typography & Hierarchy
- **Font Family**: `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif` (antialiased).
- **Page Greeting / Header**: `20px–24px` (`text-xl sm:text-2xl`), `font-semibold`, tight tracking (`tracking-tight`), preceded by a crisp outline icon (e.g., Sun or Calendar).
- **Card Titles**: `15px–16px`, `font-semibold`, `#111318`, optionally paired with a subtle 6-dot grip or section icon (`#9CA3AF`).
- **Tabular Numbers**: Always apply `tabular-nums` to ticket counts, prices, seat availability, and dates so rows and cards align cleanly.

## 4. Layout Architecture
- **App Shell (Desktop-first, Responsive)**:
  - **Left Navigation Rail (`256px` fixed on `lg+`, slide-over drawer on mobile)**:
    - Bold geometric brand wordmark (`EventShift`) at top-left.
    - **User Profile Card** (`rounded-xl border border-[#E7E9EE] p-2.5`): Circular avatar/initials, muted role label (`Customer` / `Administrator`) above user's full name.
    - **Sidebar Quick Search** (`bg-[#F3F4F6] rounded-lg`): Instant keyword jump to events.
    - **Primary Nav Items**: Active item styled as a crisp elevated white pill (`bg-white border border-[#E7E9EE] shadow-xs text-[#111318] font-medium`), inactive items in `text-[#4B5563] hover:bg-[#F3F4F6]/70`.
    - **Secondary Lower Group (`Categories`)**: Muted section header with quick category filter links (`Concerts`, `Conferences`, `Sports`, `Theatre`).
  - **Main Workspace (`bg-[#F5F6F8]`)**:
    - Generous `24px` padding (`p-4 sm:p-6 lg:p-8`).
    - Top header bar showing contextual date/title on left and primary action/view controls on right.

## 5. Component Patterns (From Reference Image)
- **Segmented Filter Toggle** (`All | Confirmed | Cancelled`, Category pills):
  - Container: `inline-flex items-center rounded-xl border border-[#E7E9EE] bg-white p-1 gap-1`
  - Active item: `bg-[#111318] text-white rounded-lg px-3 py-1.5 text-xs font-medium`
  - Inactive item: `text-[#6B7280] hover:text-[#111318] rounded-lg px-3 py-1.5 text-xs font-medium`
- **Metric & Chart Widgets**:
  - Soft grey background bars (`#EAEDF2`) with rounded tops (`rounded-t-xl`) and highlighted active bar in Electric Violet (`#7C4DFF`) topped with a compact `#111318` pill tooltip (`46%` / seat count).
- **Count Badges**:
  - Compact dark pill (`bg-[#111318] text-white text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums`).
- **Unavailable / Sold Out / Past Events**:
  - Use a subtle diagonal hatch background (`.bg-hatch`) on unavailable status strips and clearly disable the `"Book"` button (`disabled:opacity-50 disabled:cursor-not-allowed`) with an explicit `"Sold Out"` or `"Event Started"` label.
- **Buttons**:
  - Primary Action: `bg-[#111318] hover:bg-black text-white rounded-xl` (or `bg-[#7C4DFF] hover:bg-[#6D3DF5] text-white` for featured booking confirmation).
  - Secondary Action: `bg-white border border-[#E7E9EE] hover:bg-[#F8F9FB] text-[#111318] rounded-xl`.
