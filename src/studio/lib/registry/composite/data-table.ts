import type { ComponentDef } from '../../types';

export const dataTableDef: ComponentDef = {
  // The preview renders the real full-width <DataTable>; as a shrink-to-fit
  // flex item it collapsed to 2px. Centred, like every other preview.
  canvasFill: true,
  id: 'data-table',
  name: 'Data Table',
  category: 'Composite',
  description: 'Sortable data table with header, rows, and actions.',
  styleProperties: [
    { key: 'headerBg', label: 'Header Bg', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors' },
    { key: 'headerText', label: 'Header Text', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
    { key: 'rowBg', label: 'Row Bg', control: 'color', defaultValue: 'var(--color-card)', section: 'colors' },
    { key: 'rowHoverBg', label: 'Row Hover Bg', control: 'color', defaultValue: 'var(--color-surface-alt)', section: 'colors' },
    // Active row — the row whose detail is open beside the table. Only paints
    // when the consumer passes `activeRowId`.
    { key: 'rowActiveBg', label: 'Row Active Bg', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors' },
    { key: 'rowActiveRail', label: 'Row Active Rail', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors' },
    { key: 'rowActiveHoverBg', label: 'Row Active Hover Bg', control: 'color', defaultValue: 'var(--color-accent-subtle)', section: 'colors' },
    { key: 'rowFocusColor', label: 'Row Focus Ring', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors' },
    { key: 'borderColor', label: 'Border Color', control: 'color', defaultValue: 'var(--color-border)', section: 'colors' },
    // Sortable-header colours. Only visible on a column with `sortKey`; a
    // table without sorting never paints these.
    { key: 'sortColor', label: 'Sort Header', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
    { key: 'sortHoverColor', label: 'Sort Header Hover', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
    { key: 'sortActiveColor', label: 'Sort Header Active', control: 'color', defaultValue: 'var(--color-text)', section: 'colors' },
    { key: 'sortFocusColor', label: 'Sort Header Focus', control: 'color', defaultValue: 'var(--color-accent-bold)', section: 'colors' },
    { key: 'sortIconColor', label: 'Sort Glyph', control: 'color', defaultValue: 'var(--color-text-muted)', section: 'colors' },
    { key: 'borderRadius', label: 'Border Radius', control: 'slider', defaultValue: 8, min: 0, max: 16, step: 1, unit: 'px' },
    { key: 'fontSize', label: 'Font Size', control: 'number', defaultValue: 13, min: 11, max: 16, step: 1, unit: 'px' },
    { key: 'cellPaddingX', label: 'Cell Padding X', control: 'number', defaultValue: 12, min: 8, max: 24, step: 2, unit: 'px' },
    { key: 'cellPaddingY', label: 'Cell Padding Y', control: 'number', defaultValue: 12, min: 6, max: 20, step: 2, unit: 'px' },
    // 0 = unset: rows sized by Cell Padding Y and the density, as always. Set,
    // it is the body cells' height (a minimum, content centred), e.g. 48px
    // rows with Cell Padding Y at 0.
    { key: 'rowHeight', label: 'Row Height', control: 'number', defaultValue: 0, min: 0, max: 80, step: 2, unit: 'px' },
    // The field labels of a stacked card (both card shapes). Only visible once
    // the table stacks: pick a Stack Into Cards width the canvas is under.
    { key: 'stackedLabelTransform', label: 'Text Transform', control: 'select', defaultValue: 'uppercase', options: ['uppercase', 'none', 'capitalize', 'lowercase'], section: 'stackedLabel' },
    { key: 'stackedLabelLetterSpacing', label: 'Letter Spacing', control: 'number', defaultValue: 0.04, min: 0, max: 0.2, step: 0.01, unit: 'em', section: 'stackedLabel' },
    // `stickyHeader` only. Sticky Top offsets a header stuck to the page (under
    // an app's own sticky bars); Max Height caps a scrolling table, whose
    // header sticks inside it. The preview always scrolls, so Max Height is
    // the one the canvas shows.
    { key: 'stickyTop', label: 'Sticky Top', control: 'number', defaultValue: 0, min: 0, max: 200, step: 4, unit: 'px', section: 'stickyHeader', showWhen: { stickyHeader: 'on' } },
    { key: 'maxHeight', label: 'Max Height', control: 'select', defaultValue: '70vh', options: ['70vh', '50vh', '480px', '320px', '200px'], section: 'stickyHeader', showWhen: { stickyHeader: 'on' } },
    // `renderExpanded` only: the details under an open row.
    { key: 'expandedBackground', label: 'Background', control: 'color', defaultValue: 'var(--color-card)', section: 'expandedRow', showWhen: { expandedRows: 'on' } },
    { key: 'expandedBorderColor', label: 'Border Color', control: 'color', defaultValue: 'transparent', section: 'expandedRow', showWhen: { expandedRows: 'on' } },
    { key: 'expandedPadding', label: 'Padding', control: 'number', defaultValue: 12, min: 0, max: 40, step: 2, unit: 'px', section: 'expandedRow', showWhen: { expandedRows: 'on' } },
  ],
  layoutVariants: [
    {
      key: 'density',
      label: 'Density',
      options: [
        { value: 'compact', label: 'Compact' },
        { value: 'default', label: 'Default' },
        { value: 'relaxed', label: 'Relaxed' },
      ],
      defaultValue: 'default',
    },
    // The canvas is whatever is left between the sidebar and the properties
    // panel — comfortably wider than 480px — so the stacked-card layout was
    // unreachable here and its knobs (cell padding, the active rail) could not
    // be tuned at all. Moving the threshold brings that layout into the canvas.
    {
      key: 'stackAt',
      label: 'Stack Into Cards',
      options: [
        { value: 'off', label: 'Never' },
        { value: '320', label: '320px and narrower' },
        { value: '480', label: '480px and narrower (default)' },
        { value: '640', label: '640px and narrower' },
        { value: '768', label: '768px and narrower' },
        { value: '960', label: '960px and narrower' },
      ],
      defaultValue: '480',
    },
    // Without this the card shape is unreachable in the studio for the same
    // reason the threshold was: the canvas never narrows to 480px.
    {
      key: 'stackedRoles',
      label: 'Card Shape',
      options: [
        { value: 'off', label: 'Labelled cells (default)' },
        { value: 'on', label: 'Title, fields and actions' },
      ],
      defaultValue: 'off',
    },
    {
      key: 'stickyHeader',
      label: 'Sticky Header',
      options: [
        { value: 'off', label: 'Off (default)' },
        { value: 'on', label: 'On' },
      ],
      defaultValue: 'off',
    },
    {
      key: 'expandedRows',
      label: 'Expanded Row',
      options: [
        { value: 'off', label: 'Off (default)' },
        { value: 'on', label: 'On' },
      ],
      defaultValue: 'off',
    },
    // The placement fix rides on this prop, so it is only visible here.
    {
      key: 'scrollArrows',
      label: 'Scroll Arrows',
      options: [
        { value: 'default', label: 'Always, at the table edge (default)' },
        { value: 'always', label: 'Always, past the pinned columns' },
        { value: 'hover', label: 'On hover or focus' },
        { value: 'none', label: 'Never' },
      ],
      defaultValue: 'default',
    },
  ],
  events: [
    { name: 'onRowClick', description: 'Fires when the user clicks a row (not bubbled from clicks inside the row-actions cell).', payload: '{ row: T }' },
    { name: 'onCommit', description: 'Fires when an editable cell commits a new value — Enter or blur.', payload: '{ row: T, value: EditableCellValue }' },
  ],
};
