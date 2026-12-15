import clsx from 'clsx';
import type { ComponentProps, RefCallback } from 'react';
import css from './List.module.css';

type ListProps = Omit<ComponentProps<'ul'>, 'ref'> & {
  as?: 'ol' | 'ul';
  /** Only a callback: `as` switches between ul and ol, whose element types differ. */
  ref?: RefCallback<HTMLElement>;
};

type ListItemProps = ComponentProps<'li'> & {
  interactive?: boolean;
  selected?: boolean;
};

/** Groups compact rows with dividers instead of separate card surfaces. */
export function List({ as: Component = 'ul', className, ...props }: ListProps) {
  return <Component className={clsx(css.list, className)} {...props} />;
}

/** Provides consistent row spacing and optional interaction state within a List. */
export function ListItem({
  className,
  interactive = false,
  selected = false,
  ...props
}: ListItemProps) {
  return (
    <li
      {...props}
      className={clsx(css.item, interactive && css.interactive, className)}
      data-selected={selected || undefined}
    />
  );
}
