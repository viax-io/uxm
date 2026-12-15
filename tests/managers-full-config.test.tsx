/**
 * The full-configuration backup both managers offer when the controller has
 * `replaceAll`: export the whole document, and import one back through a
 * "replace everything?" confirmation. Themes and Portals run the same cases.
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { UxmPortalsManager, UxmThemesManager } from '@/studio';
import type { UxmThemesController } from '@/studio';
import { applyUxmConfigOp } from '@/themes';
import type { UxmConfigDocument } from '@/themes';

const seed = (): UxmConfigDocument => ({
  uxmStudio: {
    overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' },
    themes: [{ id: 't-red', name: 'Red', description: '', config: { overrides: {}, brand: {} } }],
  },
  portals: { 'vx-a': { name: 'Portal A', themeId: 't-red' } },
});

const replacement = (): UxmConfigDocument => ({
  uxmStudio: {
    overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' },
    themes: [{ id: 't-blue', name: 'Blue', description: '', config: { overrides: {}, brand: {} } }],
  },
  portals: { 'vx-b': { name: 'Portal B', themeId: 't-blue' } },
});

function host({ withReplaceAll = true } = {}) {
  let doc = seed();
  const replaceAll = vi.fn(async (next: UxmConfigDocument) => {
    doc = next;
  });
  const controller: UxmThemesController = {
    read: async () => doc,
    apply: async (op) => {
      const r = applyUxmConfigOp(doc, op, { newId: () => 'new-id' });
      doc = r.doc;
      return r;
    },
    ...(withReplaceAll ? { replaceAll } : {}),
  };
  return { controller, replaceAll };
}

interface Case {
  name: string;
  loaded: string;
  menu: string;
  render: (c: UxmThemesController, extra: { onChange: () => void; onActiveThemeReplaced: () => void }) => void;
}

const CASES: Case[] = [
  {
    name: 'UxmThemesManager',
    loaded: 'Red',
    menu: 'More theme actions',
    render: (controller, { onChange, onActiveThemeReplaced }) =>
      render(
        <UxmThemesManager
          controller={controller}
          activeId="default"
          onActivate={() => {}}
          onChange={onChange}
          onActiveThemeReplaced={onActiveThemeReplaced}
          exportName="Acme Corp"
        />,
      ),
  },
  {
    name: 'UxmPortalsManager',
    loaded: 'Portal A',
    menu: 'More portal actions',
    render: (controller, { onChange }) =>
      render(<UxmPortalsManager controller={controller} onChange={onChange} exportName="Acme Corp" />),
  },
];

let clicked: HTMLElement[] = [];
beforeEach(() => {
  clicked = [];
  vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
    clicked.push(this);
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push(this);
  });
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => vi.restoreAllMocks());

async function pickMenu(menu: string, item: string) {
  fireEvent.click(screen.getByRole('button', { name: menu }));
  fireEvent.mouseDown(await screen.findByRole('menuitem', { name: item }));
}

async function pickFullConfig(menu: string, content: unknown) {
  await pickMenu(menu, 'Import full configuration…');
  const input = clicked.at(-1) as HTMLInputElement;
  expect(input.type).toBe('file');
  const file = new File([JSON.stringify(content)], 'config.json', { type: 'application/json' });
  fireEvent.change(input, { target: { files: [file] } });
}

describe.each(CASES)('$name full-configuration backup', ({ loaded, menu, render: mount, name }) => {
  it('exports the whole document under a uxm-config-<slug>-<time>.json name', async () => {
    const { controller } = host();
    mount(controller, { onChange: () => {}, onActiveThemeReplaced: () => {} });
    await screen.findByText(loaded);
    await pickMenu(menu, 'Export full configuration');
    await waitFor(() => expect(clicked.some((el) => el instanceof HTMLAnchorElement)).toBe(true));
    const a = clicked.find((el) => el instanceof HTMLAnchorElement) as HTMLAnchorElement;
    expect(a.download).toMatch(/^uxm-config-acme-corp-.+\.json$/);
  });

  it('asks before replacing, then replaces and returns to the list', async () => {
    const { controller, replaceAll } = host();
    const onChange = vi.fn();
    const onActiveThemeReplaced = vi.fn();
    mount(controller, { onChange, onActiveThemeReplaced });
    await screen.findByText(loaded);
    await pickFullConfig(menu, replacement());
    expect(await screen.findByText('Import configuration')).toBeTruthy();
    expect(replaceAll).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Replace' }));
    await waitFor(() => expect(replaceAll).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByText('Import configuration')).toBeNull());
    expect(replaceAll.mock.calls[0][0].portals).toEqual(replacement().portals);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ portals: replacement().portals }));
    if (name === 'UxmThemesManager') expect(onActiveThemeReplaced).toHaveBeenCalledTimes(1);
  });

  it('cancel goes back to the list without replacing', async () => {
    const { controller, replaceAll } = host();
    mount(controller, { onChange: () => {}, onActiveThemeReplaced: () => {} });
    await screen.findByText(loaded);
    await pickFullConfig(menu, replacement());
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Import configuration')).toBeNull();
    expect(screen.getByText(loaded)).toBeTruthy();
    expect(replaceAll).not.toHaveBeenCalled();
  });

  it('a file that is not a configuration shows an error and stays on the list', async () => {
    const { controller } = host();
    mount(controller, { onChange: () => {}, onActiveThemeReplaced: () => {} });
    await screen.findByText(loaded);
    await pickFullConfig(menu, { nope: true });
    expect(await screen.findByText('This file is not a valid UXM configuration export.')).toBeTruthy();
    expect(screen.queryByText('Import configuration')).toBeNull();
  });

  it('offers no full-configuration items without replaceAll', async () => {
    const { controller } = host({ withReplaceAll: false });
    mount(controller, { onChange: () => {}, onActiveThemeReplaced: () => {} });
    await screen.findByText(loaded);
    fireEvent.click(screen.getByRole('button', { name: menu }));
    await screen.findAllByRole('menuitem');
    expect(screen.queryByRole('menuitem', { name: 'Export full configuration' })).toBeNull();
    expect(screen.queryByRole('menuitem', { name: 'Import full configuration…' })).toBeNull();
  });
});
