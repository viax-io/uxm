import { useState, type CSSProperties } from 'react';

import { cn } from '@/helpers';
import { knobVars } from '@/previews/knob-vars';
import type { PreviewProps } from '@/previews/types';
import { CodeBlock, CodeEditor } from '@/ui';

type Styles = PreviewProps['styles'];

const SAMPLE = `query OrdersByAccount($account: ID!) {
  orders(where: { accountId: { eq: $account } }) {
    id
    status
    total { amount currency }
  }
}`;

const SAMPLE_RESULT = `{
  "data": {
    "orders": [
      { "id": "ord_8842", "status": "OPEN" }
    ]
  }
}`;

/**
 * Project the knobs onto the wrapper. The cascade has to start ABOVE the
 * atom's root, not on it — the gutter, the textarea and the CodeBlock all
 * read the same `--uxm-code-editor-*` vars, and the alignment between the
 * gutter and the code only holds while they resolve to the same values.
 */
function buildVars(styles: Styles): CSSProperties {
  return {
    ...knobVars('code-editor', styles, {
      raw: [
        'borderColor', 'color', 'placeholderColor', 'lineHeight', 'gutterColor', 'gutterBg',
        'gutterBorder', 'hoverBorder', 'focusBorder', 'focusRing', 'disabledBg', 'disabledBorder',
        'disabledColor', 'disabledOpacity', 'errorBorder', 'errorColor',
      ],
      px: [
        'borderRadius', 'paddingX', 'paddingY', 'fontSize', 'minHeight', 'gutterGap',
        'errorMessageSize',
      ],
    }),
    '--uxm-code-editor-bg': styles.backgroundColor as string,
  } as CSSProperties;
}

export function CodeEditorPreview({ styles, variants }: PreviewProps) {
  const state = (variants.state as string) ?? 'default';
  // Keyed by state so the State knob remounts the demo and `useState`
  // re-seeds — no effect needed to sync.
  return <CodeEditorDemo key={state} state={state} styles={styles} />;
}

function CodeEditorDemo({ state, styles }: { state: string; styles: Styles }) {
  const isError = state === 'error';
  const [code, setCode] = useState(isError ? `${SAMPLE.slice(0, 62)}\n` : SAMPLE);

  return (
    <div style={{ width: 460, ...buildVars(styles) } as CSSProperties}>
      <CodeEditor
        value={code}
        onChange={(e) => setCode(e.target.value)}
        lineNumbers
        // Shows once the sample is cleared, so the Placeholder knob has
        // something to paint.
        placeholder="Write a GraphQL query…"
        disabled={state === 'disabled'}
        error={isError ? 'Syntax error on line 2: expected "}".' : undefined}
        className={
          cn(
            state === 'hover' && 'uxm-code-editor--state-hover',
            state === 'focus' && 'uxm-code-editor--state-focus',
          ) || undefined
        }
        aria-label="GraphQL query"
      />
      {/* The read-only half, under the same knobs. CodeBlock has no registry
          entry of its own on purpose — it IS this surface, so it renders here
          to prove a knob change reaches both. An output panel that drifted
          from the query above it would be the bug. */}
      <div style={{ marginTop: 12 }}>
        <CodeBlock lineNumbers>{SAMPLE_RESULT}</CodeBlock>
      </div>
    </div>
  );
}
