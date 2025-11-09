# Design Guidelines: Psychological Assessment Platform

## Design Approach: Healthcare-Inspired Design System

**Selected Framework**: Custom system inspired by healthcare applications (One Medical, Headspace, Calm) with Material Design principles for data visualization components.

**Rationale**: Psychology assessment tools require:
- Professional credibility and trust
- Clarity for complex forms and data
- Calming, non-clinical aesthetic
- Robust data visualization (ROC curves, scoring)

## Typography

**Font Selection**: 
- Primary: Inter (Google Fonts) - clean, professional, excellent readability
- Accent: Crimson Pro (Google Fonts) - serif for psychological test titles and important headings

**Hierarchy**:
- Hero/Page Titles: text-5xl lg:text-6xl, font-light (Crimson Pro)
- Section Headings: text-3xl lg:text-4xl, font-medium (Inter)
- Module Titles: text-2xl, font-semibold (Inter)
- Body Text: text-base lg:text-lg, font-normal, leading-relaxed (Inter)
- Labels/Captions: text-sm, font-medium, tracking-wide, uppercase (Inter)
- Button Text: text-base, font-medium (Inter)

## Layout System

**Spacing Units**: Tailwind units of 4, 6, 8, 12, 16, 20 for consistent rhythm
- Section padding: py-16 lg:py-24
- Component spacing: space-y-8 or gap-6
- Inner component padding: p-6 lg:p-8
- Tight groupings: space-y-4

**Container Strategy**:
- Max width: max-w-7xl for main containers
- Form containers: max-w-2xl for optimal readability
- Dashboard grids: max-w-screen-2xl for admin views

## Component Library

### Navigation
**Main Navigation**:
- Fixed header with subtle shadow (shadow-sm)
- Logo left, navigation center, user profile right
- Desktop: horizontal nav links with indicator bar
- Mobile: hamburger menu with slide-out drawer
- Module cards on homepage in 2-3 column grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3)

### Test Modules

**Rorschach/TAT Interface**:
- Large centered image display area (max-w-3xl, aspect-square or 4:3)
- Image with rounded-2xl border
- Response textarea below: min-h-48, rounded-xl border
- Progress indicator: stepped progress bar showing current image number
- Navigation: "Previous" and "Next" buttons with clear disabled states

**Dream Report**:
- Vertical form layout with generous spacing (space-y-6)
- Question cards: rounded-xl, shadow-sm, p-6
- Multi-line textareas: min-h-32, resize-y capability
- Section dividers with subtle decorative elements
- Submit panel: sticky bottom bar on mobile, inline on desktop

**Yes/No Tendency Test**:
- Question card layout with clear yes/no toggle switches
- Confidence slider: full-width range input with percentage display
- Real-time score visualization: circular progress indicator
- ROC Curve: Canvas-based chart (Chart.js) in dedicated card, min-h-96
- Results panel: grid layout showing metrics with icon + number + label

**Memory Game (Skagg-Robinson)**:
- Card grid layout: grid-cols-4 md:grid-cols-6 lg:grid-cols-8
- Card flip animations (transform rotate-y)
- Timer display: large, prominent at top
- Score tracker: positioned top-right
- Game controls: centered button group below grid
- Results modal: overlay with performance metrics and interference analysis

**Cognitive Dissonance Test**:
- Two-column layout on desktop (grid-cols-1 lg:grid-cols-2)
- Large textarea inputs for each cognition (min-h-40)
- Visual separator between cognitions
- Submit section centered below inputs
- Confirmation state with submission ID display

### Admin Dashboard

**Layout**:
- Sidebar navigation (fixed left, w-64)
- Main content area with breadcrumb navigation
- Tab-based interface for different management sections
- Data tables: striped rows, hover states, sortable columns

**Content Management Cards**:
- Upload zones: dashed border, hover state, drag-and-drop indication
- Question editor: inline editing with save/cancel actions
- Image gallery: masonry grid for Rorschach images
- Review queue: card-based layout with expand/collapse details

### Forms & Inputs

**Text Inputs**:
- Standard height: h-12
- Padding: px-4
- Border: rounded-lg, border-2
- Focus ring: ring-4, ring-opacity-20

**Buttons**:
- Primary: px-8 py-3, rounded-full, font-medium, shadow-md
- Secondary: px-6 py-2.5, rounded-lg, border-2
- Icon buttons: w-10 h-10, rounded-lg, centered icon
- Disabled: opacity-50, cursor-not-allowed

**Sliders/Range Inputs**:
- Full-width with tick marks
- Large thumb for easy interaction
- Value display integrated or floating above

**Cards**:
- Base: rounded-2xl, shadow-md, border, p-6 lg:p-8
- Interactive cards: hover:shadow-lg, transition-shadow
- Module cards: aspect-video or aspect-square with icon, title, description

## Images

**Hero Section**: No traditional hero - homepage features immediate module access via card grid

**Module Images**:
- Rorschach Test: User-uploaded inkblot images displayed in clean, centered presentation
- TAT: User-provided thematic images with maximum visual focus
- Memory Game: Simple illustrated cards (geometric shapes or symbols)

**Decorative Elements**:
- Abstract psychological imagery: neural networks, brain patterns as subtle backgrounds
- Mindfulness-inspired illustrations for empty states
- Icon set: Heroicons for consistent UI elements

## Key Design Principles

**Progressive Disclosure**: Reveal test complexity gradually - simple introduction, detailed instructions on demand

**Psychological Safety**: Generous whitespace, soft shadows, rounded corners throughout to reduce clinical harshness

**Data Clarity**: ROC curves and visualizations use clear legends, tooltips, and contextual help

**Responsive Test Flow**: Tests adapt to mobile with single-column layouts, thumb-friendly tap targets (min 44x44px)

**Admin Efficiency**: Batch operations, keyboard shortcuts, clear action confirmation

**Accessibility**: WCAG AA compliance, keyboard navigation for all tests, screen reader optimized labels, high contrast text (4.5:1 minimum)