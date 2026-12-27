import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SmpHeaderMenuComponent, SmpHeaderMenuItem, SmpHeaderMenuSelection } from './smp-header-menu.component';

@Component({
  imports: [SmpHeaderMenuComponent],
  template: `
    <smp-header-menu
      [items]="items"
      (itemSelected)="onItemSelected($event)"
      (openChanged)="open = $event"
    />
  `,
})
class SmpHeaderMenuTestHostComponent {
  items: readonly SmpHeaderMenuItem[] = [
    {
      children: [
        { id: 'export-json', label: 'Export JSON' },
        { checked: !0, id: 'export-background', label: 'Transparent background' },
        { id: 'export-svg', label: 'Export SVG' },
        { id: 'export-png', label: 'Export PNG' },
      ],
      id: 'export',
      label: 'EXPORT',
    },
    { id: 'save', label: 'Save' },
  ];

  open = !1;

  selectedItems: SmpHeaderMenuItem[] = [];

  onItemSelected(selection: SmpHeaderMenuSelection): void {
    this.selectedItems.push(selection.item);
  }
}

describe('SmpHeaderMenuComponent', () => {
  let fixture: ComponentFixture<SmpHeaderMenuTestHostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SmpHeaderMenuTestHostComponent] }).compileComponents();
    fixture = TestBed.createComponent(SmpHeaderMenuTestHostComponent);
    fixture.detectChanges();
  });

  it('opens the compact overlay, moves focus into it, and restores focus on close', async () => {
    const trigger = fixture.nativeElement.querySelector('.smp-header-menu__burger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const panel = fixture.nativeElement.querySelector('.smp-header-menu__drawer') as HTMLElement;
    const closeButton = panel.querySelector('.smp-header-menu__drawer-close') as HTMLButtonElement;

    expect(panel.id).toBe(trigger.getAttribute('aria-controls'));
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(closeButton);

    closeButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.smp-header-menu__drawer')).toBeNull();
    expect(fixture.componentInstance.open).toBe(!1);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes from the backdrop and restores focus to the trigger', async () => {
    const trigger = fixture.nativeElement.querySelector('.smp-header-menu__burger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.smp-header-menu__backdrop') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.smp-header-menu__drawer')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Escape without allowing the event to reach the editor shortcuts', async () => {
    const trigger = fixture.nativeElement.querySelector('.smp-header-menu__burger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const event = new KeyboardEvent('keydown', { bubbles: !0, cancelable: !0, key: 'Escape' });
    document.dispatchEvent(event);
    fixture.detectChanges();

    expect(event.defaultPrevented).toBe(!0);
    expect(fixture.nativeElement.querySelector('.smp-header-menu__drawer')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('expands groups with DaisyUI accordion classes without selecting them', async () => {
    const trigger = fixture.nativeElement.querySelector('.smp-header-menu__burger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();

    const group = fixture.nativeElement.querySelector('.smp-header-menu__drawer-item--group') as HTMLButtonElement;
    const submenu = fixture.nativeElement.querySelector('.menu-dropdown') as HTMLUListElement;

    expect(group.classList.contains('menu-dropdown-toggle')).toBe(!0);
    expect(group.getAttribute('aria-controls')).toBe(submenu.id);
    expect(group.getAttribute('aria-expanded')).toBe('false');
    expect(group.querySelector('.smp-header-menu__chevron')).toBeNull();

    group.click();
    fixture.detectChanges();

    expect(group.getAttribute('aria-expanded')).toBe('true');
    expect(group.classList.contains('menu-dropdown-show')).toBe(!0);
    expect(submenu.classList.contains('menu-dropdown-show')).toBe(!0);
    expect(submenu.hidden).toBe(!1);
    expect(fixture.componentInstance.selectedItems).toHaveLength(0);
    expect(submenu.querySelector('[aria-pressed="true"]')).not.toBeNull();
  });

  it('selects a leaf directly and closes the overlay', async () => {
    const trigger = fixture.nativeElement.querySelector('.smp-header-menu__burger') as HTMLButtonElement;

    trigger.click();
    fixture.detectChanges();
    await fixture.whenStable();
    (fixture.nativeElement.querySelector('.smp-header-menu__drawer-item--group') as HTMLButtonElement).click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.smp-header-menu__drawer-item--child') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selectedItems.map(({ id }) => id)).toEqual(['export-json']);
    expect(fixture.nativeElement.querySelector('.smp-header-menu__drawer')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps desktop group actions selectable and does not apply menu roles', () => {
    const desktopExport = fixture.nativeElement.querySelector('.smp-header-menu__desktop button') as HTMLButtonElement;

    desktopExport.click();
    fixture.detectChanges();

    expect(desktopExport.querySelector('span')?.textContent?.trim()).toBe('EXPORT');
    expect(desktopExport.lastElementChild?.getAttribute('aria-hidden')).toBe('true');
    expect(fixture.componentInstance.selectedItems.map(({ id }) => id)).toEqual(['export']);
    expect(fixture.nativeElement.querySelector('[role="menu"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="menuitem"]')).toBeNull();
  });
});
