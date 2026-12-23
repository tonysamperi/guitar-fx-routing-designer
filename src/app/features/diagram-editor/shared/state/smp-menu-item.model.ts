

export interface SmpMenuItem {
  /** Renders a switch; the item stays open after a click (its `run` is expected to re-open the menu). */
  checked?: boolean;
  danger?: boolean;
  disabled?: boolean;
  label: string;
  run: () => void;
  separatorBefore?: boolean;
}
