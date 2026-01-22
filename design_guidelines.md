# Fabric Proposal Assistant - Design Guidelines

## Design Approach
**System**: Productivity-focused design inspired by Linear and GitHub's utility-first approach
**Rationale**: Internal sales tool requiring clarity, efficiency, and information density over visual flair

## Typography System
- **Primary Font**: Inter (via Google Fonts CDN)
- **Monospace Font**: JetBrains Mono (for JSON/code content)
- **Scale**:
  - Page title: text-2xl font-semibold
  - Section headers: text-lg font-medium
  - Body text: text-sm
  - Labels/metadata: text-xs font-medium uppercase tracking-wide
  - Code/JSON: text-xs md:text-sm font-mono

## Layout System
**Spacing Units**: Tailwind units of 2, 4, 6, 8, 12 for consistent rhythm
- Standard padding: p-4 or p-6
- Section gaps: gap-6 or gap-8
- Component spacing: space-y-4

**Grid Structure**:
- Two-column split: `grid grid-cols-1 lg:grid-cols-2 gap-6` at lg breakpoint
- Left column: Input editor (sticky top-6 on desktop)
- Right column: Output preview with tabs

## Component Library

### Primary Container
- Full viewport height: `min-h-screen`
- Max width: `max-w-[1800px] mx-auto`
- Padding: `p-4 md:p-6 lg:p-8`

### Input Section (Left Column)
- **Header**: Flex row with title + action buttons
- **JSON Textarea**: 
  - Monospace font
  - Min height: `min-h-[500px]`
  - Border with rounded corners: `rounded-lg border-2`
  - Padding: `p-4`
- **Action Buttons**: Horizontal button group with gap-3
  - Primary: "Generate" (larger, prominent)
  - Secondary: "Format JSON", "Load Sample"

### Output Section (Right Column)
- **Tab Navigation**: 
  - Horizontal tabs with border-b indicator
  - Active tab: border-b-2 with font-medium
  - Padding: px-4 py-3
- **Tab Content**:
  - Text Output: Prose formatting with clear section headers
  - Structured JSON: Monospace, scrollable, syntax highlighting via simple spans
- **Copy Buttons**: Positioned top-right of each tab content area

### Button Specifications
- Primary: px-6 py-2.5 rounded-lg font-medium text-sm
- Secondary: px-4 py-2 rounded-md text-sm
- Icon buttons (copy): p-2 rounded-md
- All buttons: transition-all duration-200 for hover states

### Status Indicators
- **Loading State**: 
  - Centered spinner (20px) with "Generating..." text
  - Disable all interactive elements
- **Error Messages**: 
  - Rounded container: `rounded-lg p-4 border-l-4`
  - Icon + message layout with monospace details
  - Collapsible technical details section
- **Success States**: Subtle fade-in animation on content appearance

### Data Display
- **Comparison Table**: 
  - Full width with horizontal scroll on mobile
  - Sticky first column on desktop
  - Alternating row treatment
  - Cell padding: px-4 py-3
  - Header: font-medium with uppercase text-xs
- **Section Headers in Output**: 
  - Japanese text: text-base font-bold mb-3
  - Divider line below headers
- **Candidate Lists**: 
  - Vertical stack with gap-3
  - Each item: rounded border container with p-3

### Icons
- **Library**: Heroicons (outline style) via CDN
- **Usage**:
  - Document icon for JSON
  - Copy icon for copy buttons  
  - Alert/warning icons for errors
  - Spinner for loading
  - Check icon for success states

## Accessibility
- All form controls have proper labels
- Error messages use aria-live regions
- Focus states: ring-2 ring-offset-2 on all interactive elements
- Keyboard navigation: Tab order follows visual flow
- Min touch target: 44px for all buttons

## Responsive Strategy
- **Mobile (< 768px)**: Single column stack, full-width components
- **Tablet (768px - 1024px)**: Same as mobile with larger padding
- **Desktop (≥ 1024px)**: Two-column layout activates, sticky input panel

## Animations
- **Minimal usage**: Only for loading spinner and subtle fade-ins
- **Transitions**: 200ms for button hovers, tab switches
- **No decorative animations**: Focus on speed and clarity

## Critical Layout Details
- JSON editor must be resizable on desktop (consider adding drag handle between columns)
- Output tabs should maintain scroll position when switching
- Error messages appear inline above the Generate button
- Page header includes app name + optional logout/user info (minimal)
- No hero section, no marketing elements - pure utility interface
- Sticky positioning for input panel on desktop prevents re-scrolling