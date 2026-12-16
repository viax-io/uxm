import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';


import { registry } from '@/studio/lib/registry';
import type { BrandConfig } from '@/studio/lib/types';
import { generateOverridesCss } from '@/studio/persistence/generate-css';
import { ModalPreview } from '@/ui/modal/modal-preview';

import { compiledCss } from './compiled-css';

const css = compiledCss('src/ui/modal/modal.scss');
const rule = (selector: string) =>
  new RegExp(`(?:^|\\n)${selector.replace(/[.]/g, '\\.')} \\{([^}]*)\\}`).exec(css)?.[1] ?? '';

describe('Modal border widths (#257)', () => {
  const color = 'solid var(--uxm-modal-border-color, var(--color-border))';

  it('gives each chrome line its own width, 1px by default, all in the one border colour', () => {
    expect(rule('.uxm-modal')).toContain(`border: var(--uxm-modal-border-width, 1px) ${color};`);
    expect(rule('.uxm-modal__header')).toContain(`border-bottom: var(--uxm-modal-header-divider-width, 1px) ${color};`);
    expect(rule('.uxm-modal__footer')).toContain(`border-top: var(--uxm-modal-footer-divider-width, 1px) ${color};`);
  });

  it('saves the three knobs as the vars the stylesheet reads, never a bare border-width', () => {
    const out = generateOverridesCss(
      { modal: { borderWidth: 0, headerDividerWidth: 0, footerDividerWidth: 2 } },
      {} as BrandConfig,
    );
    expect(out).toContain('  --uxm-modal-border-width: 0px;');
    expect(out).toContain('  --uxm-modal-header-divider-width: 0px;');
    expect(out).toContain('  --uxm-modal-footer-divider-width: 2px;');
    expect(out).not.toMatch(/^\s*border-width:/m);
  });

  it('registers the three knobs on the Modal entry', () => {
    const keys = registry.find((d) => d.id === 'modal')?.styleProperties.map((p) => p.key);
    expect(keys).toEqual(expect.arrayContaining(['borderWidth', 'headerDividerWidth', 'footerDividerWidth']));
  });

  it('previews each line at its own width, as a save paints it', () => {
    // The preview is a replica with inline borders, not the real Modal, so it
    // must read the three knobs itself or the canvas drifts from a save.
    const styles = {
      backgroundColor: 'var(--color-card)', borderColor: 'var(--color-border)', borderRadius: 12,
      paddingX: 20, paddingY: 16, titleSize: 16, titleColor: 'var(--color-text)',
      borderWidth: 0, headerDividerWidth: 0, footerDividerWidth: 3,
    };
    const { container } = render(<ModalPreview componentId="modal" styles={styles} variants={{ size: 'md' }} />);
    // Read the shorthands: jsdom doesn't split one holding var() into longhands.
    const style = (selector: string) => container.querySelector<HTMLElement>(selector)!.style;
    expect(style('.uxm-modal').border).toMatch(/^0px solid/);
    expect(style('.uxm-modal__header').borderBottom).toMatch(/^0px solid/);
    expect(style('.uxm-modal__footer').borderTop).toMatch(/^3px solid/);
  });
});
