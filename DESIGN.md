---
name: Local Organizer
description: A private file index with clear rules and user-approved moves.
colors:
  primary: "#28737c"
  ink: "#202b30"
  muted-ink: "#59696d"
  workspace: "#f2f4f5"
  paper: "#ffffff"
  header-surface: "#e3e8e9"
  border: "#cbd3d5"
  focus: "#1d5d68"
  error: "#b52e22"
  category-orange: "#c35c28"
  category-yellow: "#d3b52d"
  category-green: "#638248"
  category-blue: "#4658a3"
  category-violet: "#684a82"
  category-sienna: "#8d563a"
typography:
  headline:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "30px"
    fontWeight: 650
    lineHeight: 1.2
  title:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "19px"
    fontWeight: 650
  body:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "14px"
  label:
    fontFamily: "Segoe UI, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.06em"
rounded:
  control: "2px"
  surface: "0px"
spacing:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "38px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    padding: "9px 15px"
    height: "42px"
  button-primary-hover:
    backgroundColor: "#1f626a"
  button-secondary:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "9px 15px"
  search-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.surface}"
    padding: "9px 11px"
---

# Design System: Local Organizer

## Overview

**Creative North Star: "The Private File Index"**

Local Organizer should feel like a carefully kept reference manual: calm, precise, and quietly capable. Cool paper-like surfaces and restrained category colors keep a large set of file suggestions scannable, while familiar tabs and a table make each proposed move legible before the user acts.

The interface favors clear borders, direct labels, and ordinary controls over decorative depth. Its visual language supports the product promise: suggestions come from transparent local rules, and nothing moves without the user's approval.

**Key Characteristics:**
- A catalog-like workspace, not an automatic sorting dashboard.
- Teal identifies the main action; category colors organize reference groups.
- Flat surfaces and crisp borders keep controls easy to scan.

## Colors

Cool paper and ink form the workspace; teal marks the primary action, and muted category hues distinguish file groups.

### Primary
- **Working Teal** (`#28737c`): Primary buttons, selected category tabs, and small interface marks.

### Neutral
- **Workspace Gray** (`#f2f4f5`): Main page background.
- **Cool Paper** (`#ffffff`): File review surface, search field, and secondary controls.
- **Header Gray** (`#e3e8e9`): Navigation and fixed action bar surfaces.
- **Ink** (`#202b30`): Headings and primary text.
- **Muted Ink** (`#59696d`): Supporting text and labels.
- **Divider Gray** (`#cbd3d5`): Structural borders and separators.
- **Focus Teal** (`#1d5d68`): Visible keyboard focus outline.
- **Error Red** (`#b52e22`): Errors and conflict states.

### Secondary
- **Archive Orange** (`#c35c28`), **Image Yellow** (`#d3b52d`), **Document Green** (`#638248`), **Video Blue** (`#4658a3`), **Audio Violet** (`#684a82`), and **Code Sienna** (`#8d563a`): Category identifiers in the tab strip; use white or dark text according to the existing category treatment.

**The Action Accent Rule.** Reserve Working Teal for primary actions and selected navigation; category colors identify categories rather than general-purpose controls.

## Typography

**Display Font:** Segoe UI (with Arial, sans-serif fallback)  
**Body Font:** Segoe UI (with Arial, sans-serif fallback)

**Character:** A compact, familiar workhorse sans keeps labels and filenames clear without adding a separate editorial voice.

### Hierarchy
- **Headline** (650, 30px/1.2; 24px on narrow screens): The page's primary task.
- **Title** (650, 19–20px): Section and empty-state headings.
- **Body** (400, 14px): Explanations, navigation, and supporting interface copy.
- **Label** (700, 12px, tracked): Compact field and table labels; reserve uppercase for short identifiers.
- **Metadata** (400, 12px): File details and category rules.

## Layout

The desktop workspace is centered at a maximum width of 1320px, with fluid outer margins. The review surface keeps the category strip, search controls, and file table together; the rules index follows beneath it. The fixed bottom action bar keeps selection status and the move action visible. At 760px and below, the header navigation wraps, the folder details stack, category tabs scroll horizontally, the table can scroll horizontally, and the rules index becomes two columns. Preserve a 320px minimum viewport width.

## Elevation & Depth

The system is flat. Distinction comes from changes in surface tone, full borders, and selected-state fills; there is no shadow vocabulary. Keep dialogs legible with a clear border and a dimmed backdrop rather than adding decorative elevation.

## Shapes

Use square-edged surfaces and controls, with a restrained 2px radius on buttons. Tables, search fields, category tabs, and dialogs remain square. Full borders define regions; avoid pills, soft card stacks, and one-sided accent rails.

## Components

### Buttons
- **Character:** Tactile and confident, with clear borders and restrained states.
- **Shape:** Nearly square, 2px radius.
- **Primary:** Working Teal fill with white text; 42px minimum height and 9px 15px padding.
- **Hover / Focus:** Darken the primary fill on hover. Use the shared 3px visible focus outline with offset.
- **Secondary / Text:** Secondary buttons use a white fill and gray border; text buttons stay quiet until hover.
- **Disabled:** Use a light gray fill and border with readable dark muted text.

### Inputs / Fields
- **Style:** White surface, fine gray border, square corners, and comfortable inline padding.
- **Focus:** Shared 3px focus outline in Focus Teal; do not remove it from search inputs.
- **Disabled:** Keep disabled state visible and use the not-allowed cursor.

### Navigation
- **Style:** Text links on a cool gray header, with a teal bottom rule and stronger ink for the active view.
- **Mobile:** Keep the brand and privacy note on the first row; navigation occupies its own row.

### Category Tabs
- **Style:** Scrollable manual-like index tabs. Use the category's established color only for its selected fill; keep unselected tabs on the neutral strip.
- **State:** Selected tabs use contrasting text and remain visibly distinct from the surrounding workspace.

### File Review Surface
- **Style:** White, square-cornered region with a full border.
- **Behavior:** Keep filename, suggested destination, explanation, size, and status aligned in a readable table. At narrow widths, preserve columns and allow horizontal scrolling instead of compressing them.

### Action Bar
- **Style:** Fixed cool-gray band with a top border, concise selection context, and one primary action.
- **Behavior:** The action remains disabled until eligible files are selected; confirmation precedes all moves.

## Do's and Don'ts

### Do:
- **Do** keep the folder scope and local-only handling visible near the top of the review.
- **Do** explain each suggestion with its file-type rule and make the destination editable.
- **Do** preserve a visible approval step before moving files.
- **Do** use borders and tonal surfaces to express structure.
- **Do** retain visible keyboard focus and readable error/conflict states.

### Don't:
- **Don't** imply that file contents are inspected or uploaded.
- **Don't** turn the interface into automatic, opaque sorting.
- **Don't** use shadows, rounded card stacks, or decorative AI motifs as substitutes for hierarchy.
- **Don't** hide the action's disabled state or bypass move confirmation.
