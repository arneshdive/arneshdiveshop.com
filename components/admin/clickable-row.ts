import type { KeyboardEvent } from 'react';

/**
 * Props that make a table row open something on click, and keep it usable
 * from the keyboard (Tab to focus, Enter/Space to open) since a <tr> isn't
 * interactive on its own.
 */
export function clickableRowProps(onOpen: () => void) {
  return {
    onClick: onOpen,
    onKeyDown: (e: KeyboardEvent<HTMLTableRowElement>) => {
      // Ignore keys bubbling up from controls inside the row (e.g. a link).
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpen();
      }
    },
    tabIndex: 0,
  };
}
