import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';

import { UxmPortalsManager, UxmThemesManagerModal } from '@/studio';
import type { UxmThemesController } from '@/studio';
import { applyUxmConfigOp } from '@/themes';
import type { UxmConfigDocument, UxmConfigOp , UxmConfigOpError} from '@/themes';

const red = { overrides: { badge: { color: 'red' } }, brand: {} };
const seed = (): UxmConfigDocument => ({
  uxmStudio: {
    overrides: {}, brand: {}, themesVersion: 2, defaultTheme: { name: 'Default', description: '' },
    themes: [{ id: 't-red', name: 'Red', description: '', config: red }],
  },
  portals: { 'vx-a': { name: 'Portal A', themeId: 't-red' } },
});

/** An in-memory host: the same read-modify-write a real one does. */
function memoryController(lockedPortals?: { id: string; name: string }[]) {
  let doc = seed();
  const applied: UxmConfigOp[] = [];
  const controller: UxmThemesController = {
    read: async () => doc,
    apply: async (op) => {
      applied.push(op);
      const r = applyUxmConfigOp(doc, op, { newId: () => 'new-id', lockedPortals });
      doc = r.doc;
      return r;
    },
  };
  return { controller, applied, get doc() { return doc; } };
}

async function expectNoViolations(root: Element) {
  const results = await axe.run(root, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

describe('UxmThemesManagerModal', () => {
  it('lists the themes, adds one as a copy of the active theme, and has no axe violations', async () => {
    const host = memoryController();
    render(
      <UxmThemesManagerModal open onClose={() => {}} controller={host.controller} activeId="t-red" onActivate={() => {}} />,
    );
    expect(await screen.findByText('Red')).toBeTruthy();
    expect(screen.getByText('Active')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('New theme name'), { target: { value: 'Blue' } });
    fireEvent.click(screen.getByRole('button', { name: /Add/ }));
    await screen.findByText('Blue');
    expect(host.applied).toEqual([{ type: 'theme.add', name: 'Blue', cloneFromId: 't-red' }]);

    await expectNoViolations(document.body);
  });

  it('asks before switching, then reports the pick to the host', async () => {
    const onActivate = vi.fn();
    const host = memoryController();
    render(
      <UxmThemesManagerModal open onClose={() => {}} controller={host.controller} activeId="default" onActivate={onActivate} />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Use Red' }));
    expect(screen.getByText(/Switch to “Red”/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Switch' }));
    expect(onActivate).toHaveBeenCalledWith('t-red');
  });

  it('shows a refused op in words, even when only its code crossed the boundary', async () => {
    const host = memoryController();
    const controller: UxmThemesController = {
      ...host.controller,
      apply: async () => {
        throw { code: 'theme-name-taken', message: '' } satisfies Pick<UxmConfigOpError, 'code' | 'message'>;
      },
    };
    render(<UxmThemesManagerModal open onClose={() => {}} controller={controller} activeId="default" onActivate={() => {}} />);
    fireEvent.change(await screen.findByLabelText('New theme name'), { target: { value: 'Green' } });
    fireEvent.click(screen.getByRole('button', { name: /Add/ }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', expect.stringContaining('already exists'));
  });

  it('renders in the host’s language', async () => {
    const host = memoryController();
    render(
      <UxmThemesManagerModal open onClose={() => {}} controller={host.controller} activeId="default" onActivate={() => {}} locale="uk" />,
    );
    expect(await screen.findByText('Активна')).toBeTruthy();
  });
});

describe('UxmPortalsManager', () => {
  it('lists a locked portal before the document has it, without a remove button', async () => {
    const host = memoryController([{ id: 'modo', name: 'modo' }]);
    render(<UxmPortalsManager controller={host.controller} lockedPortals={[{ id: 'modo', name: 'modo' }]} />);
    await screen.findByText('Portal A');
    expect(screen.getAllByText('modo').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Remove modo' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Remove Portal A' })).toBeTruthy();
  });

  it('saves a renamed portal and its theme in one op', async () => {
    const host = memoryController();
    render(<UxmPortalsManager controller={host.controller} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Portal A' }));
    fireEvent.change(screen.getByLabelText('Portal name'), { target: { value: 'Portal B' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(host.applied).toEqual([{ type: 'portal.save', id: 'vx-a', name: 'Portal B', themeId: 't-red' }]));
  });
});
