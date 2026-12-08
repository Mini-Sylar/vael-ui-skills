# Composable reference index

## Overlays & confirmation

- [confirmAction](./confirmAction.md): A confirm step, shown as a centered dialog or a popover anchored to a trigger, that waits for your async handler before it closes.
- [useDialogService](./useDialogService.md): Opens any component as a dialog from code instead of markup.
- [usePopoverService](./usePopoverService.md): Opens any component as an anchored popover from code instead of markup.
- [useToast](./useToast.md): Shows toast notifications from anywhere in your app, with variant shortcuts and a promise helper that swaps a loading toast for success or error.
- [useTour](./useTour.md): The step and group navigation behind Tour, as headless state with no DOM or rendering.
- [useOverlayState](./useOverlayState.md): Whether a vael-ui overlay is open, and whether a modal one covers the page.
- [useHistoryEntry](./useHistoryEntry.md): Lets a back gesture close a panel of your own instead of leaving the page, on the same stack as the overlays.

## Positioning & data

- [useFloatingPosition](./useFloatingPosition.md): The positioning engine behind Popover, Menu and Tooltip.
- [useVirtualizer](./useVirtualizer.md): Renders only the visible rows of a long list, so the DOM stays small.

## Utilities

- [useAsyncLoading](./useAsyncLoading.md): Tracks every async task you run through it, and stays loading until all of them settle.
- [useColorScheme](./useColorScheme.md): Switches between light, dark and system modes, and can spread the new scheme in a circle from a click.
- [useHaptic](./useHaptic.md): Plays haptic feedback on phones that support it: a light tick, a bump, a short success, warning or error pattern, or your own.
- [preventFocusZoom](./preventFocusZoom.md): Stops iOS from zooming in when a form field gets focus, so fields can match the rest of your text size.
- [useNumberFormat](./useNumberFormat.md): Formats and parses numbers for a locale with the same options, so typed text and its formatted display always match.
- [useFieldControl](./useFieldControl.md): Connects a custom form control to the nearest Field: its id, ARIA attributes, and focus and filled state.
- [useScrollLock](./useScrollLock.md): Locks scrolling on the page or any element without a layout shift, as dialogs do while they’re open.

## Motion

- **The motion system** (`useMotion`, `vAnimate`, `parseMotionStyle`, `MotionStyle`, the `*Motion` types): see the [Motion guide](../guides/motion.md). The pages below are the pieces behind it, for motion of your own.

- [useAnimate](./useAnimate.md): Plays motion from your code, for something an event starts: a wrong code shaking, an item flying to the cart, a success card building in.
- [useSpringValue](./useSpringValue.md): Interruptible spring physics in three forms: a reactive value, an imperative spring that writes each frame without re-rendering, and the pure step function behind both.
- [useTween](./useTween.md): A number that eases to each new value of its source, from wherever it is: a cart total, a percentage, a value you draw yourself.
- [useScrollProgress](./useScrollProgress.md): Scroll progress as a ref from 0 to 1: the page's, or an element's way through the screen.
- [useScrollLength](./useScrollLength.md): How far the page or a container can scroll, in px, as a ref.
- [useScrollVelocity](./useScrollVelocity.md): How fast the page or a container scrolls, in px per second, as a ref; 0 once it stops.
- [settled](./settled.md): Resolves once nothing vael-ui started is still animating, everywhere or on one element.
- [useTabIndicator](./useTabIndicator.md): The sliding selection indicator behind Tabs, SelectButton, MenuList and Pagination.
- [useHoverIndicator](./useHoverIndicator.md): The sliding hover and keyboard highlight behind vael-ui’s lists.
- [springEasing](./springEasing.md): Turns a spring into a CSS linear() curve and its settle time.
- [mapRange](./mapRange.md): Turns one number into another by lining up two ranges: a drag's offset into a tilt, a scroll into an opacity.

## Drag & drop

- [useDrag](./useDrag.md): A drag that decides on release: the element follows the pointer, then goes where you return on a spring that keeps the throw's speed.
- [useWheel](./useWheel.md): A position you drag, throw, scroll or step along a line of items, resting on one: a picker drum, a carousel, a pager.
- [usePanZoom](./usePanZoom.md): Pans, pinches and zooms content in a box: an image, a map, a diagram.
- [useDragSelect](./useDragSelect.md): Drag across empty space in a box to select what the band touches.
- [useSortable](./useSortable.md): The drag-to-reorder engine behind `<Sortable>`, nested reordering in `<Tree>` and column reordering in `<DataTable>`, with rows that move on springs.
- [useSortableGroup](./useSortableGroup.md): Moves items between lists, the building block for a Kanban-style board.
- [moveTreeNode](./moveTreeNode.md): Moves a node and its subtree to a new parent and index, in place.
- [useFileDrop](./useFileDrop.md): Turns any element into a drop target for files, with a drag-over state that holds steady over child elements and ignores dragged text or links.

## Used with a component

Each drives one component and renders nothing. Reach for one when a component's slots can't give you the markup you need.

- [useTabs](./useTabs.md) (`<Tabs>`): The keyboard engine behind `<Tabs>`: selection, roving focus and arrow key navigation from the ARIA Authoring Practices Guide (APG) tabs pattern.
- [useMenu](./useMenu.md) (`<Menu>`): The keyboard engine behind `<Menu>`, `<MenuList>` and the SpeedDial actions: roving focus, wrapping arrow keys, Home and End, and typeahead.
- [useListbox](./useListbox.md) (`<Select>`): Tracks the active option while focus stays on a trigger or input, for a select or combobox of your own with Select’s keyboard behavior.
- [useToolbar](./useToolbar.md) (`<Toolbar>`): The engine behind `<Toolbar>`: one Tab stop for the whole toolbar, arrow keys between its controls (the APG toolbar pattern), and Priority+ overflow.
- [useCollapse](./useCollapse.md) (`<Collapsible>`): Animates any element of yours open and shut to its content height, with the timing from your own CSS transition.
- [useTooltip](./useTooltip.md) (`<Tooltip>`): The headless tooltip behind `<Tooltip>`: open and close delays, a warm group in which the next tooltip opens at once and glides from the last one, hover onto the tooltip, Escape, and touch long-press.
- [usePopover](./usePopover.md) (`<Popover>`): Positions a panel you open yourself and closes it on Escape or an outside press, for an anchored panel of your own markup.
- [useDialog](./useDialog.md) (`<Dialog>`): The headless modal behavior behind `<Dialog>`: a cancelable close, Escape through the shared layer stack, a Tab focus trap, scroll lock, initial focus and focus return, and optional back-button dismiss.
- [useDataTableContext](./useDataTableContext.md) (`<DataTable>`): Reaches the nearest `<DataTable>`'s sort and selection state from a component rendered inside it, such as a custom cell.
- [useSlider](./useSlider.md) (`<Slider>`): Turns a drag or the arrow keys into a value or a range on a track, for a scrubber or range picker of your own that Slider can’t draw.
- [useKnob](./useKnob.md) (`<Knob>`): The headless engine behind `<Knob>`: a value on a 270° sweep, from −135° to +135° with the gap at the bottom.
- [useDial](./useDial.md) (`<Dial>`): The headless engine behind `<Dial>`: a value you turn like a jog wheel, with no fixed sweep.
- [useResizable](./useResizable.md) (`<Resizable>`): Resizes a panel from a drag handle or the arrow keys, for a sidebar, split view or window whose handle lives apart from the panel.
- [useDock](./useDock.md) (`<Dock>`): Grows the items near the pointer and spreads their neighbors apart, for a magnifying dock or toolbar of your own markup.
- [dockItemSizes](./dockItemSizes.md) (`<Dock>`): The pure, DOM-free size math `useDock` runs on every pointer move.
- [useSwipeReveal](./useSwipeReveal.md) (`<SwipeToReveal>`): Drags a row sideways to uncover the actions behind it, for swipe-to-delete or archive rows of your own markup.
- [resolveSwipeCommit](./resolveSwipeCommit.md) (`<SwipeToReveal>`): Decides whether a released row opens or closes, as `useSwipeReveal` does.
- [useSheetDrag](./useSheetDrag.md) (`<BottomSheet>`): Drags a panel between snap points and dismisses it on a flick down, for a bottom sheet of your own.
- [usePullToRefresh](./usePullToRefresh.md) (`<PullToRefresh>`): Pulls a list down from its top and runs your refresh on release, for a pull-to-refresh with an indicator of your own.
- [useTooltipCore](./useTooltipCore.md) (`<Tooltip>`): `useTooltip` without its trigger hover, focus and press listeners, so one tooltip can serve many triggers through event delegation.
