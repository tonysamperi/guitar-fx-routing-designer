

export class SmpDom {
  // ───────────────────────────────
  // PUBLIC STATIC METHODS
  // ───────────────────────────────

  /** Value of the form control that fired the event ('' for anything else). */
  static inputValue(ev: Event): string {
    const t = ev.target;
    return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement ? t.value : '';
  }

  static isChecked(ev: Event): boolean {
    return ev.target instanceof HTMLInputElement && ev.target.checked;
  }

  static isTypingTarget(t: EventTarget | null): boolean {
    return t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement;
  }
}
