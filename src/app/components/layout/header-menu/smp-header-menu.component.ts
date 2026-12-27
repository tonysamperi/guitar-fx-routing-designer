import { afterNextRender, Component, ElementRef, inject, Injector, input, output, signal, viewChild } from '@angular/core';

export interface SmpHeaderMenuItem {
  ariaLabel?: string;
  children?: readonly SmpHeaderMenuItem[];
  checked?: boolean;
  disabled?: boolean;
  icon?: string;
  id: string;
  label: string;
  tone?: 'default' | 'primary' | 'ghost';
}

export interface SmpHeaderMenuSelection {
  event: MouseEvent;
  item: SmpHeaderMenuItem;
}

@Component({
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)',
    class: 'smp-header-menu',
  },
  selector: 'smp-header-menu',
  styleUrl: './smp-header-menu.component.scss',
  templateUrl: './smp-header-menu.component.html',
})
export class SmpHeaderMenuComponent {
  readonly closeLabel = input('Close menu');

  readonly expandedItemId = signal('');

  readonly itemSelected = output<SmpHeaderMenuSelection>();

  readonly items = input<readonly SmpHeaderMenuItem[]>([]);

  readonly menuPanelId = 'smp-header-menu-mobile-panel';

  readonly open = signal(!1);

  readonly openChanged = output<boolean>();

  readonly openLabel = input('Open menu');

  private readonly _injector = inject(Injector);

  private readonly _menuPanel = viewChild<ElementRef<HTMLElement>>('menuPanel');

  private readonly _trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  close(): void {
    if (!this.open()) {
      return;
    }

    this.open.set(!1);
    this.expandedItemId.set('');
    this.openChanged.emit(!1);
    this._trigger().nativeElement.focus();
  }

  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.open()) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.close();
  }

  selectItem(event: MouseEvent, item: SmpHeaderMenuItem): void {
    if (item.disabled) {
      return;
    }

    this.itemSelected.emit({ event, item });
    this.close();
  }

  submenuId(item: SmpHeaderMenuItem): string {
    return `${item.id}-submenu`;
  }

  toggle(): void {
    if (this.open()) {
      this.close();
      return;
    }

    this.open.set(!0);
    this.openChanged.emit(!0);
    afterNextRender(() => {
      if (!this.open()) {
        return;
      }

      this._menuPanel()?.nativeElement.querySelector<HTMLButtonElement>('.smp-header-menu__drawer-close')?.focus();
    }, { injector: this._injector });
  }

  toggleGroup(item: SmpHeaderMenuItem): void {
    if (item.disabled || !item.children?.length) {
      return;
    }

    this.expandedItemId.update((expandedItemId) => expandedItemId === item.id ? '' : item.id);
  }
}
