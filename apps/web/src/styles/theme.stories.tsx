import type { Meta, StoryObj } from '@storybook/tanstack-react';
import type { ReactNode } from 'react';
import css from './theme.stories.module.css';

type Token = { name: string; value: string };

/**
 * Reads the custom properties declared on `:root` from the loaded stylesheets, so these pages
 * always match `theme.css` and no token list has to be kept in sync by hand.
 */
function readTokens(prefix: string): Token[] {
  const tokens = new Map<string, string>();
  for (const sheet of document.styleSheets) {
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSStyleRule) || rule.selectorText !== ':root') continue;
      for (const name of rule.style) {
        if (name.startsWith(prefix)) tokens.set(name, rule.style.getPropertyValue(name).trim());
      }
    }
  }
  return Array.from(tokens, ([name, value]) => ({ name, value }));
}

type TokensProps = {
  layout?: 'rows' | 'swatches';
  prefix: string;
  /** Draws one token; receives its `var(--name)` reference. */
  preview: (reference: string) => ReactNode;
  title: string;
  tokens?: Token[];
};

function Tokens({
  layout = 'rows',
  prefix,
  preview,
  title,
  tokens = readTokens(prefix),
}: TokensProps) {
  return (
    <section className={css.group}>
      <h3>{title}</h3>
      <div className={css[layout]}>
        {tokens.map(({ name, value }) => (
          <div className={css.token} key={name}>
            {preview(`var(${name})`)}
            <code>{name}</code>
            <small>{value}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

const length = (width: string) => <div className={css.length} style={{ width }} />;

const meta = {
  title: 'Theme',
  parameters: { controls: { disable: true } },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Grouped by the first word of the token name, e.g. `--c-macro-fat` is in "macro". */
export const Colors: Story = {
  render: () => {
    const groups = Map.groupBy(readTokens('--c-'), ({ name }) => name.split('-')[3] ?? name);
    return (
      <>
        {Array.from(groups, ([group, tokens]) => (
          <Tokens
            key={group}
            layout='swatches'
            prefix='--c-'
            preview={(background) => <div className={css.color} style={{ background }} />}
            title={group}
            tokens={tokens}
          />
        ))}
      </>
    );
  },
};

export const Typography: Story = {
  render: () => (
    <>
      <Tokens
        prefix='--font-sans'
        preview={(fontFamily) => <p style={{ fontFamily }}>Zażółć gęślą jaźń 0123456789</p>}
        title='Sans'
      />
      <Tokens
        prefix='--font-mono'
        preview={(fontFamily) => <p style={{ fontFamily }}>Zażółć gęślą jaźń 0123456789</p>}
        title='Mono'
      />
      <Tokens
        prefix='--font-weight-'
        preview={(fontWeight) => <p style={{ fontWeight }}>Smoky chicken bowl</p>}
        title='Weights'
      />
      <Tokens
        prefix='--text-'
        preview={(fontSize) => (
          <p className={css.sample} style={{ fontSize }}>
            Smoky chicken bowl
          </p>
        )}
        title='Sizes'
      />
    </>
  ),
};

export const Spacing: Story = {
  render: () => (
    <>
      <Tokens prefix='--space-' preview={length} title='Space' />
      <Tokens prefix='--button-' preview={length} title='Controls' />
    </>
  ),
};

export const Radii: Story = {
  render: () => (
    <Tokens
      prefix='--radius-'
      preview={(borderRadius) => <div className={css.radius} style={{ borderRadius }} />}
      title='Radius'
    />
  ),
};

export const Shadows: Story = {
  render: () => (
    <Tokens
      layout='swatches'
      prefix='--shadow-'
      preview={(boxShadow) => <div className={css.shadow} style={{ boxShadow }} />}
      title='Shadow'
    />
  ),
};

export const Gradients: Story = {
  render: () => (
    <Tokens
      prefix='--gradient-'
      preview={(background) => <div className={css.gradient} style={{ background }} />}
      title='Gradient'
    />
  ),
};
