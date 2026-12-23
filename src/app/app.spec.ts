import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';

describe('App Component — Interactive Solubility Constructor', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('creates the app and renders default FIPI table', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.sheet-title')?.textContent).toContain(
      'Растворимость кислот, солей и оснований в воде',
    );
    expect(compiled.querySelectorAll('thead th.col-header').length).toBe(20);
    expect(compiled.querySelectorAll('tbody tr').length).toBe(25);
    expect(compiled.querySelector('table.solubility-matrix caption')?.textContent).toContain(
      'Столбцы — катионы',
    );
    expect(compiled.querySelector('thead th.col-header')?.getAttribute('aria-label')).toContain(
      'Катион:',
    );
    expect(compiled.querySelector('tbody th.row-header')?.getAttribute('aria-label')).toContain(
      'Анион:',
    );
  });

  it('renders searchable ion references outside the constructor sidebar', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const referenceArea = compiled.querySelector('.reference-area');
    expect(referenceArea).not.toBeNull();
    expect(referenceArea?.tagName).toBe('DETAILS');
    expect((referenceArea as HTMLDetailsElement | null)?.open).toBe(false);
    expect(referenceArea?.querySelector('summary')?.textContent).toContain('Справочные материалы');
    expect(referenceArea?.querySelector('.reference-area-content')).toBeNull();
    expect(referenceArea?.querySelector('.cation-reference-section')).toBeNull();
    expect(compiled.querySelector('#constructor-sidebar .cation-reference-section')).toBeNull();

    (referenceArea?.querySelector('summary') as HTMLElement).click();
    referenceArea?.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect((referenceArea as HTMLDetailsElement).open).toBe(true);
    expect(referenceArea?.querySelector('.cation-reference-section')).not.toBeNull();

    app.cationSearch.set('PH4');
    fixture.detectChanges();
    expect(referenceArea?.textContent).toContain('PH₄⁺');
    expect(referenceArea?.textContent).toContain('справочный вид, не обычный матричный катион');
    expect(app.groupedCations().flatMap((group) => group.items.map((cation) => cation.id))).not.toContain('PH4');
    const quickAddButtons = Array.from(compiled.querySelectorAll('.catalog-quick-grid .ion-catalog-btn')) as HTMLButtonElement[];
    expect(quickAddButtons.some((button) => button.title.includes('Фосфоний') || button.getAttribute('aria-label')?.includes('Фосфоний'))).toBe(false);
    expect(Array.from(compiled.querySelectorAll('#cation-select option')).some((option) => (option as HTMLOptionElement).value === 'PH4')).toBe(false);
  });

  it('renders both FIPI table presets with the new 2027 table active by default', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const tableButtons = Array.from(
      compiled.querySelectorAll('.header-tables-scroll .header-table-action-btn'),
    ) as HTMLButtonElement[];
    const labels = tableButtons.map((button) => (button.querySelector('span')?.textContent ?? '').trim());
    expect(labels.some((label) => label === 'ФИПИ')).toBe(true);
    expect(labels.some((label) => label === 'ФИПИ (новая)')).toBe(true);

    // Default preset is the new 2027 table.
    expect(app.activeFipiPreset()).toBe('fipi-new');
    expect(app.isFipiPresetActive()).toBe(true);
    expect(app.isLegacyFipiPresetActive()).toBe(false);

    const newButton = tableButtons.find((button) => button.textContent?.includes('ФИПИ (новая)'));
    const legacyButton = tableButtons.find(
      (button) => (button.querySelector('span')?.textContent ?? '').trim() === 'ФИПИ',
    );
    expect(newButton?.classList.contains('active')).toBe(true);
    expect(legacyButton?.classList.contains('active')).toBe(false);

    // Legacy preset flips to the previous edition and marks its own button active.
    app.applyLegacyFipiPreset();
    fixture.detectChanges();
    expect(app.activeFipiPreset()).toBe('fipi-legacy');
    expect(app.isLegacyFipiPresetActive()).toBe(true);
    expect(app.isFipiPresetActive()).toBe(true);
    const tableButtonsAfter = Array.from(
      compiled.querySelectorAll('.header-tables-scroll .header-table-action-btn'),
    ) as HTMLButtonElement[];
    const legacyButtonAfter = tableButtonsAfter.find(
      (button) => (button.querySelector('span')?.textContent ?? '').trim() === 'ФИПИ',
    );
    const newButtonAfter = tableButtonsAfter.find((button) => button.textContent?.includes('ФИПИ (новая)'));
    expect(legacyButtonAfter?.classList.contains('active')).toBe(true);
    expect(newButtonAfter?.classList.contains('active')).toBe(false);

    // Legacy cells resolve from the old printed matrix: e.g. HCO3- x Cu2+ was 'U' in the
    // pre-2027 edition and is 'P' in the 2027 one.
    const matrixMark = (cationId: string, anionId: string): string => {
      const cell = app
        .matrixRows()
        .find((row) => row.anion.id === anionId)
        ?.cells.find((item) => item.cation.id === cationId);
      return cell?.solubility.status ?? '';
    };
    app.applyLegacyFipiPreset();
    expect(matrixMark('Cu2', 'HCO3')).toBe('U');
    expect(matrixMark('Na1', 'NO3')).toBe('P');
    expect(matrixMark('Cu2', 'CO3')).toBe('N');
    app.applyFipiPreset();
    expect(matrixMark('Cu2', 'HCO3')).toBe('R');
    expect(matrixMark('Na1', 'NO3')).toBe('P');
    expect(matrixMark('Cu2', 'CO3')).toBe('R');
  });

  it('omits the unknown (?) legend entry when the new FIPI table has no unknown cells', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // New FIPI 2027 table: every cell is a printed status, so the "?" legend entry is hidden.
    expect(app.hasUnknownCells()).toBe(false);
    const newLegend = compiled.querySelector('.legend-bar')?.textContent ?? '';
    expect(newLegend).not.toContain('нет достоверных сведений');
    expect(compiled.querySelector('.legend-bar .legend-box.status-u')).toBeNull();

    // The legacy FIPI table still has 'U' cells, so its legend shows the entry.
    app.applyLegacyFipiPreset();
    fixture.detectChanges();
    expect(app.hasUnknownCells()).toBe(true);
    const legacyLegend = compiled.querySelector('.legend-bar')?.textContent ?? '';
    expect(legacyLegend).toContain('нет достоверных сведений');
    expect(compiled.querySelector('.legend-bar .legend-box.status-u')).not.toBeNull();

    // Contrast theme hides it too when the new table is active and no unknown cells exist.
    app.applyFipiPreset();
    app.setTheme('contrast');
    fixture.detectChanges();
    expect(compiled.querySelector('.legend-contrast-grid')?.textContent ?? '').not.toContain('нет достоверных сведений');
    expect(compiled.querySelector('.legend-contrast-grid .legend-box.status-u')).toBeNull();

    // Adding a custom ion with unverified pairings brings a '?' cell back into the legend.
    app.addCationById('PH4');
    fixture.detectChanges();
    expect(app.hasUnknownCells()).toBe(true);
    expect(compiled.querySelector('.legend-contrast-grid .legend-box.status-u')).not.toBeNull();
  });

  it('restores the new FIPI table as the default after reset', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.applyLegacyFipiPreset();
    expect(app.activeFipiPreset()).toBe('fipi-legacy');
    app.confirmResetAll();
    expect(app.activeFipiPreset()).toBe('fipi-new');
    expect(app.isLegacyFipiPresetActive()).toBe(false);
  });

  it('delegates target blank links to the Electron bridge and leaves other clicks alone', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const previousBridge = window.electronApi;
    const openExternal = vi.fn().mockResolvedValue(true);
    window.electronApi = { isElectron: true, openExternal };

    try {
      const targetBlank = document.createElement('a');
      targetBlank.href = 'https://example.com/reference';
      targetBlank.target = '_blank';
      const child = document.createElement('span');
      targetBlank.appendChild(child);
      fixture.nativeElement.appendChild(targetBlank);

      const delegatedClick = new MouseEvent('click', { bubbles: true, cancelable: true });
      child.dispatchEvent(delegatedClick);
      expect(openExternal).toHaveBeenCalledOnce();
      expect(openExternal).toHaveBeenCalledWith('https://example.com/reference');
      expect(delegatedClick.defaultPrevented).toBe(true);

      const ordinaryLink = document.createElement('a');
      ordinaryLink.href = '#same-page';
      fixture.nativeElement.appendChild(ordinaryLink);
      const ordinaryClick = new MouseEvent('click', { bubbles: true, cancelable: true });
      ordinaryLink.dispatchEvent(ordinaryClick);
      expect(openExternal).toHaveBeenCalledOnce();
      expect(ordinaryClick.defaultPrevented).toBe(false);
    } finally {
      if (previousBridge) {
        window.electronApi = previousBridge;
      } else {
        delete window.electronApi;
      }
    }
  });

  it('keeps target blank browser links on the native browser path outside Electron', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const previousBridge = window.electronApi;
    const openExternal = vi.fn().mockResolvedValue(true);
    window.electronApi = { isElectron: false, openExternal };

    try {
      const anchor = document.createElement('a');
      anchor.href = 'https://example.com/reference';
      anchor.target = '_blank';
      fixture.nativeElement.appendChild(anchor);
      const click = new MouseEvent('click', { bubbles: true, cancelable: true });
      anchor.dispatchEvent(click);

      expect(openExternal).not.toHaveBeenCalled();
      expect(click.defaultPrevented).toBe(false);
    } finally {
      if (previousBridge) {
        window.electronApi = previousBridge;
      } else {
        delete window.electronApi;
      }
    }
  });

  it('builds cell tooltips with ion context and useful explanations for PH4 and Cu(I)', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('PH4');
    app.addAnionById('Br1');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const phosphoniumCell = compiled.querySelector('.cell-trigger') as HTMLButtonElement;
    const phosphoniumTooltip = phosphoniumCell.getAttribute('title') ?? '';
    expect(phosphoniumTooltip.trim()).not.toBe('');
    expect(phosphoniumCell.getAttribute('aria-label')).toBe(phosphoniumTooltip);
    expect(phosphoniumTooltip).not.toMatch(/^—\s*[;—]/);
    expect(phosphoniumTooltip).toContain('Фосфоний (фосфаний) + Бромид');
    expect(phosphoniumTooltip).toContain('подтверждены только пары с Cl1, I1');
    phosphoniumCell.click();
    fixture.detectChanges();
    expect(compiled.querySelector('.inspector-context')?.textContent).toContain(
      'подтверждены только пары с Cl1, I1',
    );

    app.clearAll();
    app.addCationById('Cu1');
    app.addAnionById('Cl1');
    fixture.detectChanges();

    const copperTooltip = (compiled.querySelector('.cell-trigger') as HTMLButtonElement).getAttribute('title') ?? '';
    expect(copperTooltip).toContain('CuCl');
    expect(copperTooltip).toContain('Медь(I) + Хлорид');
    expect(copperTooltip).toContain('Практически нерастворимо');
    expect(copperTooltip).toContain('Практически не растворяется');
    expect(copperTooltip).not.toMatch(/^—\s*[;—]/);
  });

  it('uses neutral R status wording in picker, manual choice, and both rendered legends', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    const rStatusColor = app.statusPickerItems.find((item) => item.status === 'R');
    const rManualChoice = app.cellStatusChoices.find((choice) => choice.value === 'R');
    const neutralWording = 'не выделяется из водного раствора / не существует';

    expect(rStatusColor?.title.toLowerCase()).toContain(neutralWording);
    expect(rManualChoice?.title.toLowerCase()).toContain(neutralWording);
    expect(rStatusColor?.title).not.toContain('разлагается');
    expect(rManualChoice?.title).not.toContain('разлагается');

    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const normalLegend = compiled.querySelector('.legend-bar')?.textContent?.toLowerCase() ?? '';
    expect(normalLegend).toContain(neutralWording);
    expect(normalLegend).not.toContain('в водной среде разлагается');
    expect(normalLegend).toContain('нерастворимо (< 0,1 г / 100 г h₂o)');
    expect(normalLegend).not.toContain('0,01 г / 1000 г');

    app.setTheme('contrast');
    fixture.detectChanges();
    const contrastLegend = compiled.querySelector('.legend-contrast-grid')?.textContent?.toLowerCase() ?? '';
    expect(contrastLegend).toContain(neutralWording);
    expect(contrastLegend).not.toContain('в водной среде разлагается');
    expect(contrastLegend).toContain('не растворяется (< 0,1 г / 100 г h₂o)');
    expect(contrastLegend).not.toContain('0,01 г / 1000 г');
  });

  it('keeps removed formal oxidation IDs inert when loading a legacy localStorage config', () => {
    window.localStorage.setItem(
      'solubility-table-constructor-v1',
      JSON.stringify({ metals: ['As3', 'Sb3', 'Fe6', 'Na1'], anions: ['Cl1'] }),
    );

    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    expect(app.selectedCationIds()).toEqual(['As3', 'Sb3', 'Fe6', 'Na1']);
    expect(app.selectedCations().map((cation) => cation.id)).toEqual(['Na1']);
    expect(fixture.nativeElement.querySelectorAll('thead th.col-header')).toHaveLength(1);
    expect(JSON.parse(window.localStorage.getItem('solubility-table-constructor-v1') ?? '{}').metals)
      .toEqual(['As3', 'Sb3', 'Fe6', 'Na1']);
  });

  it('preserves a legacy saved PH4 selection and explains its reference-only status', () => {
    window.localStorage.setItem(
      'solubility-table-constructor-v1',
      JSON.stringify({ metals: ['PH4'], anions: ['Cl1'] }),
    );

    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    expect(app.selectedCationIds()).toEqual(['PH4']);
    expect(app.selectedCations().map((cation) => cation.id)).toEqual(['PH4']);
    expect(fixture.nativeElement.querySelector('.selected-list')?.textContent).toContain('Фосфоний');
    expect(fixture.nativeElement.textContent).toContain('В восстановленной конфигурации сохранён PH₄⁺');
    expect(JSON.parse(window.localStorage.getItem('solubility-table-constructor-v1') ?? '{}').metals)
      .toEqual(['PH4']);
  });

  it('moves focus into modal dialogs and restores it to the opener after close', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    // jsdom has no layout engine. Give the CDK visibility check a measurable
    // rectangle so the test exercises the same focus-trap path as a browser.
    const visibleRects = vi
      .spyOn(HTMLElement.prototype, 'getClientRects')
      .mockReturnValue([{}] as unknown as DOMRectList);
    const compiled = fixture.nativeElement as HTMLElement;
    const opener = compiled.querySelector('#open-custom-cation-btn') as HTMLButtonElement;
    try {
      opener.focus();
      expect(document.activeElement).toBe(opener);

      app.openCustomCationModal();
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();

      const dialog = compiled.querySelector('#customCationDialog') as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.getAttribute('aria-modal')).toBe('true');
      const anchors = dialog.parentElement?.querySelectorAll('.cdk-focus-trap-anchor');
      expect(anchors).toHaveLength(2);
      expect(dialog.contains(document.activeElement)).toBe(true);

      // Focusing either boundary anchor must cycle keyboard focus back inside.
      (anchors?.[0] as HTMLElement).focus();
      expect(dialog.contains(document.activeElement)).toBe(true);
      (anchors?.[1] as HTMLElement).focus();
      expect(dialog.contains(document.activeElement)).toBe(true);

      app.closeModal();
      fixture.detectChanges();
      await fixture.whenStable();
      expect(document.activeElement).toBe(opener);
    } finally {
      visibleRects.mockRestore();
    }
  });

  it('announces filtered catalogue and selected matrix counts for both ion lists', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('#cation-search-status')?.getAttribute('aria-live')).toBe('polite');
    expect(compiled.querySelector('#anion-search-status')?.getAttribute('aria-live')).toBe('polite');

    app.cationSearch.set('B³⁺');
    app.anionSearch.set('SO4');
    fixture.detectChanges();

    expect(compiled.querySelector('#cation-search-status')?.textContent).toContain('Найдено матричных катионов: 0.');
    expect(compiled.querySelector('#cation-search-status')?.textContent).toContain('Найдено справочных записей:');
    expect(compiled.querySelector('#anion-search-status')?.textContent).toContain('Найдено анионов: 2.');

    app.addCationById('Ba2');
    app.addAnionById('SO4');
    fixture.detectChanges();
    expect(compiled.querySelector('#cation-search-status')?.textContent).toContain('Выбрано катионов для матрицы: 1.');
    expect(compiled.querySelector('#anion-search-status')?.textContent).toContain('Выбрано анионов для матрицы: 1.');
  });

  it('supports simultaneous Fe2+ and Fe3+ and independent removal', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Fe2');
    app.addCationById('Fe3');
    app.addAnionById('SO4');
    fixture.detectChanges();

    expect(app.selectedCationIds()).toEqual(['Fe2', 'Fe3']);
    const cells = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody .cell-formula'),
    ).map((el) => el.textContent?.replace(/\s+/g, ''));
    expect(cells).toEqual(['FeSO4', 'Fe2(SO4)3']);

    // Removing Fe2 leaves Fe3 intact
    app.removeCation('Fe2');
    fixture.detectChanges();
    expect(app.selectedCationIds()).toEqual(['Fe3']);
    const remainingCells = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody .cell-formula'),
    ).map((el) => el.textContent?.replace(/\s+/g, ''));
    expect(remainingCells).toEqual(['Fe2(SO4)3']);
  });

  it('prevents duplicate ion addition', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ca2');
    app.addCationById('Ca2');
    app.addAnionById('Cl1');
    app.addAnionById('Cl1');
    expect(app.selectedCationIds()).toEqual(['Ca2']);
    expect(app.selectedAnionIds()).toEqual(['Cl1']);
  });

  it('renders clean empty state without errors when cations or anions are empty', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.empty-state')).not.toBeNull();
    expect(compiled.querySelector('.solubility-matrix')).toBeNull();

    app.addCationById('Na1');
    fixture.detectChanges();
    expect(compiled.querySelector('.empty-state')).not.toBeNull();
  });

  it('opens compound inspector with exact formula and stoichiometry on cell click', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Fe3');
    app.addAnionById('SO4');
    fixture.detectChanges();

    const cellBtn = (fixture.nativeElement as HTMLElement).querySelector(
      '.cell-trigger',
    ) as HTMLButtonElement;
    cellBtn.click();
    fixture.detectChanges();

    const inspector = (fixture.nativeElement as HTMLElement).querySelector('.inspector-inline');
    expect(inspector).not.toBeNull();
    expect(inspector?.querySelector('.inspector-formula')?.textContent?.replace(/\s+/g, '')).toBe(
      'Fe2(SO4)3',
    );
    expect(inspector?.textContent).toContain('НОД(3, 2) = 1');
  });

  it('allows hiding and showing the settings sidebar', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const sidebar = compiled.querySelector('#constructor-sidebar') as HTMLElement;
    const workspace = compiled.querySelector('.workspace-grid') as HTMLElement;
    const hideBtn = compiled.querySelector(
      '#constructor-sidebar button[aria-label="Скрыть настройки"]',
    ) as HTMLButtonElement;

    expect(sidebar.classList.contains('is-collapsed')).toBe(false);
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(false);

    hideBtn.click();
    fixture.detectChanges();

    expect(sidebar.classList.contains('is-collapsed')).toBe(true);
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(true);

    const showBtn = compiled.querySelector(
      '.topbar button[aria-controls="constructor-sidebar"]',
    ) as HTMLButtonElement;
    expect(showBtn.getAttribute('aria-expanded')).toBe('false');
    expect(showBtn.textContent).toContain('Настройки');

    showBtn.click();
    fixture.detectChanges();

    expect(sidebar.classList.contains('is-collapsed')).toBe(false);
    expect(workspace.classList.contains('sidebar-collapsed')).toBe(false);
    expect(showBtn.getAttribute('aria-expanded')).toBe('true');
  });

  it('renders H+ + OH- as an empty cell and excludes H2O from the legend', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('H1');
    app.addAnionById('OH1');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cellTrigger = compiled.querySelector('.cell-trigger') as HTMLButtonElement;
    expect(cellTrigger.textContent?.trim()).toBe('');
    expect(compiled.querySelector('.cell-formula')).toBeNull();

    const legendText = compiled.querySelector('.legend-bar')?.textContent ?? '';
    expect(legendText).not.toContain('вода');
    expect(legendText).not.toContain('H⁺ + OH⁻');
  });

  it('hides status backgrounds when showSolubilityColors is disabled', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ba2');
    app.addAnionById('SO4');
    app.showPrecipitateColors.set(false);
    app.showSolubilityColors.set(true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const cell = compiled.querySelector('td.matrix-cell') as HTMLElement;
    expect(cell.style.backgroundColor).toBe('rgb(251, 234, 231)');

    app.showSolubilityColors.set(false);
    fixture.detectChanges();
    expect(cell.style.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(cell.classList.contains('hide-solubility-colors')).toBe(true);
  });

  it('renders electrochemical activity interval lanes when enabled and hides them when toggled off', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.activity-interval-bar').length).toBeGreaterThanOrEqual(8);

    app.showActivityIntervals.set(false);
    fixture.detectChanges();
    expect(compiled.querySelector('.activity-intervals')).toBeNull();
  });

  it('keeps qualitative solubility status independent of display thresholds and creates custom ions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ca2');
    app.addAnionById('SO4');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cell-mark')?.textContent?.trim()).toBe('М');

    // Display thresholds must not rewrite the qualitative chemistry classification.
    app.onSolubleThresholdInput({ target: { value: '0.45' } } as unknown as Event);
    fixture.detectChanges();
    expect(app.thresholds().soluble).toBe(0.45);
    expect(compiled.querySelector('.cell-mark')?.textContent?.trim()).toBe('М');

    // Create custom cation VO2+ via dedicated cation modal (no ambiguous kind dropdown)
    app.openCustomCationModal();
    fixture.detectChanges();
    expect(compiled.querySelector('#customCationDialog')).not.toBeNull();
    expect(compiled.querySelector('#custom-ion-kind')).toBeNull();
    app.customCationForm.setValue({ name: 'Ванадил', formula: 'VO', charge: 2 });
    app.submitCustomCation();
    fixture.detectChanges();

    expect(app.customCations().length).toBe(1);
    expect(app.selectedCations().some((c) => c.symbol === 'VO')).toBe(true);

    // Clicking custom anion opens a strictly distinct anion modal
    app.openCustomAnionModal();
    fixture.detectChanges();
    expect(compiled.querySelector('#customAnionDialog')).not.toBeNull();
    expect(compiled.querySelector('#customCationDialog')).toBeNull();
    expect(compiled.querySelector('#custom-ion-kind')).toBeNull();
    app.customAnionForm.setValue({ name: 'Арсенат', formula: 'AsO4', charge: 3 });
    app.submitCustomAnion();
    fixture.detectChanges();

    expect(app.customAnions().length).toBe(1);
    expect(app.selectedAnions().some((a) => a.formula === 'AsO4')).toBe(true);
  });

  it('switches themes, fonts, paper parameters, and custom status colors cleanly', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Na1');
    app.addAnionById('Cl1');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    app.setTheme('dark');
    app.fontId.set('Georgia');
    app.paperSize.set('A3');
    app.orientation.set('portrait');
    app.onStatusColorChange('P', { target: { value: '#123456' } } as unknown as Event);
    fixture.detectChanges();

    expect(compiled.querySelector('.app-shell')?.getAttribute('data-theme')).toBe('dark');
    expect(compiled.querySelector('.sheet-meta')?.textContent).toContain('A3; книжная');
    const cell = compiled.querySelector('td.matrix-cell') as HTMLElement;
    expect(cell.style.backgroundColor).toBe('rgb(18, 52, 86)');
    expect(cell.style.color).toBe('rgb(255, 255, 255)');
  });

  it('edits activity series metals, renders (H₂) with table font, and controls vertical rule levels (1 .. n+1)', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.activity-title')?.textContent?.trim()).toBe(
      'РЯД АКТИВНОСТИ МЕТАЛЛОВ / ЭЛЕКТРОХИМИЧЕСКИЙ РЯД НАПРЯЖЕНИЙ',
    );
    expect(compiled.querySelector('.activity-metal.is-hydrogen')?.textContent?.trim()).toBe('(H₂)');

    const initialLen = app.activitySeries().length;
    app.removeActivityMetal('Au');
    fixture.detectChanges();
    expect(app.activitySeries().length).toBe(initialLen - 1);

    // Built-in rules have 3 distinct levels (1, 2, 3), so maxRuleLevel starts at 4
    expect(app.maxRuleLevel()).toBe(4);
    app.addCustomActivityRule();
    fixture.detectChanges();
    expect(app.selectedRule()?.level).toBe(4);
    expect(app.maxRuleLevel()).toBe(5);
    expect(app.activityLanes().some((l) => l.level === 4)).toBe(true);

    // Move custom rule vertically to level 1 and apply
    app.ruleEditorForm.controls.level.setValue(1);
    app.saveRuleEdits();
    fixture.detectChanges();
    expect(app.selectedRule()?.level).toBe(1);
    expect(app.activityLanes()[0].level).toBe(1);
  });

  it('encodes and restores full configuration via share code UI with explicit confirmation', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.setTheme('mint');
    app.paperSize.set('B4');
    await app.openShareModal();
    const generated = app.shareCodeText();
    expect(/^S2[0-9A-Z]+$/.test(generated)).toBe(true);

    app.confirmResetAll();
    expect(app.theme()).toBe('ege');
    expect(app.paperSize()).toBe('A4');

    app.openRestoreModal();
    app.restoreCodeForm.setValue({ codeText: `#s=${generated}` });
    await app.submitRestoreCode();
    fixture.detectChanges();

    // Must require confirmation before overwriting current configuration
    expect(app.theme()).toBe('ege');
    expect(app.pendingRestoreConfig()).not.toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('#restoreConfirmPanel')).not.toBeNull();

    app.confirmRestoreCode();
    fixture.detectChanges();
    expect(app.theme()).toBe('mint');
    expect(app.paperSize()).toBe('B4');
  });

  it('requires confirmation dialogs for all strongly destructive actions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    // Reset thresholds requires confirmation
    app.onInsolubleThresholdInput({ target: { value: '0.15' } } as unknown as Event);
    app.openConfirmAction('reset-thresholds');
    fixture.detectChanges();
    expect(compiled.querySelector('#confirmActionDialog')).not.toBeNull();
    expect(app.thresholds().insoluble).toBe(0.15);
    app.executeConfirmedAction();
    expect(app.thresholds().insoluble).toBe(0.25);

    // Clear cations requires confirmation
    app.openConfirmAction('clear-cations');
    fixture.detectChanges();
    expect(app.selectedCationIds().length).toBe(20);
    app.executeConfirmedAction();
    expect(app.selectedCationIds().length).toBe(0);

    // Clear anions requires confirmation
    app.openConfirmAction('clear-anions');
    fixture.detectChanges();
    expect(app.selectedAnionIds().length).toBe(25);
    app.executeConfirmedAction();
    expect(app.selectedAnionIds().length).toBe(0);

    // Clear all & Reset activity require confirmation
    app.applyFipiPreset();
    app.openConfirmAction('clear-all');
    expect(app.selectedCationIds().length).toBe(20);
    app.executeConfirmedAction();
    expect(app.selectedCationIds().length).toBe(0);
    expect(app.selectedAnionIds().length).toBe(0);

    app.removeActivityMetal('Au');
    app.openConfirmAction('reset-activity');
    expect(app.activityIds().includes('Au')).toBe(false);
    app.executeConfirmedAction();
    expect(app.activityIds().includes('Au')).toBe(true);
  });

  it('supports clicking threshold digits to enter values manually with validation', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const insolBtn = compiled.querySelector('#threshold-insoluble-btn') as HTMLButtonElement;
    expect(insolBtn.textContent?.trim()).toBe('0.25');
    insolBtn.click();
    fixture.detectChanges();

    const manualInput = compiled.querySelector('#threshold-insoluble-manual') as HTMLInputElement;
    expect(manualInput).not.toBeNull();
    app.thresholdManualControl.setValue('0,38');
    app.commitThresholdManual('insoluble');
    fixture.detectChanges();

    expect(app.thresholds().insoluble).toBe(0.38);
    expect(compiled.querySelector('#threshold-insoluble-btn')?.textContent?.trim()).toBe('0.38');

    const solBtn = compiled.querySelector('#threshold-soluble-btn') as HTMLButtonElement;
    solBtn.click();
    fixture.detectChanges();
    app.thresholdManualControl.setValue('0.64');
    app.commitThresholdManual('soluble');
    fixture.detectChanges();
    expect(app.thresholds().soluble).toBe(0.64);
  });

  it('keeps activity metal dropdown enabled and switches interval rules cleanly', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const metalSelect = compiled.querySelector('#activity-metal-add') as HTMLSelectElement;
    const ruleSelect = compiled.querySelector('#activity-rule-picker') as HTMLSelectElement;
    expect(metalSelect.disabled).toBe(false);
    expect(metalSelect.options.length).toBeGreaterThanOrEqual(27);

    // Removing a metal selects it cleanly so "В ряд" can add it back
    app.removeActivityMetal('Au');
    fixture.detectChanges();
    expect(app.activeAvailableMetalId()).toBe('Au');
    app.addActivityMetal();
    fixture.detectChanges();
    expect(app.activityIds().includes('Au')).toBe(true);

    // Switching interval rule updates the editor form and member chips
    const secondRuleId = app.activityRules()[1].id;
    app.selectRuleById(secondRuleId);
    fixture.detectChanges();
    expect(ruleSelect.value).toBe(secondRuleId);
    expect(app.ruleEditorForm.controls.label.value).toBe(app.activityRules()[1].label);

    // Topbar has CSV export button
    expect(compiled.querySelector('.topbar-actions')?.textContent).toContain('CSV');
  });

  it('shows only Растворимость-конструктор in header, moves Restore/Clear/Reset to sidebar, and removes duplicate theme select', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const brand = compiled.querySelector('.topbar .brand') as HTMLElement;
    expect(brand.textContent).toContain('Растворимость-конструктор');
    expect(brand.querySelector('.brand-subtitle')).toBeNull();
    expect(brand.querySelector('.brand-mark')).toBeNull();

    expect(compiled.querySelector('.activity-direction .activity-arrow')).not.toBeNull();
    expect(compiled.querySelector('.activity-direction')?.textContent?.trim()).toBe('активность металлов уменьшается');

    const topbarText = compiled.querySelector('.topbar-actions')?.textContent ?? '';
    expect(topbarText).not.toContain('Восстановить');
    expect(topbarText).not.toContain('Очистить всё');
    expect(topbarText).not.toContain('Сбросить');

    const sidebarQuickText = compiled.querySelector('#constructor-sidebar .rail-quick-actions')?.textContent ?? '';
    expect(sidebarQuickText).toContain('Восстановить');
    expect(sidebarQuickText).toContain('Очистить всё');
    expect(sidebarQuickText).toContain('Сбросить');

    expect(compiled.querySelector('#theme-select')).toBeNull();
    expect(compiled.querySelectorAll('.theme-swatches .theme-chip').length).toBe(9);
  });

  it('edits cell status (- ? Н М Р), color, decomposition product, and conditions without scale 0-1 controls, persists in localStorage, and resets cleanly', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ag1');
    app.addAnionById('OH1');
    fixture.detectChanges();

    app.openCellEditor('Ag1', 'OH1');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const dialog = compiled.querySelector('#cellEditorDialog') as HTMLElement;
    expect(dialog).not.toBeNull();
    expect(dialog.querySelector('input[type="range"]')).toBeNull();
    expect(dialog.querySelector('#cell-status-R')).not.toBeNull();
    expect(dialog.querySelector('#cell-status-U')).not.toBeNull();
    expect(dialog.querySelector('#cell-status-N')).not.toBeNull();
    expect(dialog.querySelector('#cell-status-M')).not.toBeNull();
    expect(dialog.querySelector('#cell-status-P')).not.toBeNull();
    expect(dialog.querySelector('#cell-color-input')).not.toBeNull();
    expect(dialog.querySelector('#cell-product-input')).not.toBeNull();
    expect(dialog.querySelector('#cell-conditions-input')).not.toBeNull();

    // Pick status 'P' via button first, then apply custom color and decomposition details
    (dialog.querySelector('#cell-status-P') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(app.cellEditorForm.controls.status.value).toBe('P');

    app.cellEditorHasCustomColor.set(true);
    app.cellEditorForm.setValue({
      status: 'M',
      color: '#114488',
      trivialName: 'Оксидный осадок серебра',
      product: 'Ag₂O + H₂O',
      conditions: 'мгновенно разлагается в воде',
    });
    app.submitCellEditor();
    fixture.detectChanges();

    const cell = compiled.querySelector('td.matrix-cell') as HTMLElement;
    expect(cell.querySelector('.cell-mark')?.textContent?.trim()).toBe('М');
    expect(cell.style.backgroundColor).toBe('rgb(17, 68, 136)');
    expect(cell.classList.contains('is-overridden')).toBe(true);
    expect(compiled.querySelector('.inspector-inline')?.textContent).toContain('Ag₂O + H₂O');
    expect(compiled.querySelector('.inspector-inline')?.textContent).toContain('мгновенно разлагается в воде');

    const savedRaw = window.localStorage.getItem('solubility-table-constructor-v1');
    expect(savedRaw).not.toBeNull();
    expect(savedRaw).toContain('#114488');
    expect(savedRaw).toContain('"status":"M"');

    // Reload component from localStorage and confirm restoration
    const fixture2 = TestBed.createComponent(App);
    fixture2.detectChanges();
    const compiled2 = fixture2.nativeElement as HTMLElement;
    const restoredCell = compiled2.querySelector('td.matrix-cell') as HTMLElement;
    expect(restoredCell.querySelector('.cell-mark')?.textContent?.trim()).toBe('М');
    expect(restoredCell.style.backgroundColor).toBe('rgb(17, 68, 136)');

    // Reset cell override cleanly
    fixture2.componentInstance.resetCellOverride('Ag1', 'OH1');
    fixture2.detectChanges();
    expect(fixture2.componentInstance.cellOverrides()).toEqual({});
    expect(compiled2.querySelector('td.matrix-cell .cell-mark')?.textContent?.trim()).toBe('—');
  });

  it('toggles mobile header collapse state via the header collapse button', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const header = compiled.querySelector('.topbar') as HTMLElement;
    const toggleBtn = compiled.querySelector('.header-collapse-btn') as HTMLButtonElement;

    expect(toggleBtn).not.toBeNull();
    expect(header.classList.contains('is-mobile-collapsed')).toBe(false);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');

    toggleBtn.click();
    fixture.detectChanges();

    expect(header.classList.contains('is-mobile-collapsed')).toBe(true);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    expect(toggleBtn.textContent).toContain('Меню');

    toggleBtn.click();
    fixture.detectChanges();

    expect(header.classList.contains('is-mobile-collapsed')).toBe(false);
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(toggleBtn.textContent).toContain('Свернуть');
  });

  it('edits interval label font size via dropdown, applies it to interval bars, and persists across reload and share codes', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const fontSelect = compiled.querySelector('#rule-font-size-select') as HTMLSelectElement;
    expect(fontSelect).not.toBeNull();
    expect(fontSelect.tagName).toBe('SELECT');
    expect(fontSelect.querySelectorAll('option').length).toBe(app.activityLabelFontSizes.length);

    app.ruleEditorForm.controls.fontSize.setValue(14);
    fixture.detectChanges();
    expect(app.ruleEditorForm.controls.fontSize.value).toBe(14);

    app.saveRuleEdits();
    fixture.detectChanges();

    const firstSpan = app.activityLanes()[0]?.spans[0];
    expect(firstSpan?.fontSize).toBe(14);
    const barEl = compiled.querySelector('.activity-interval-bar') as HTMLElement;
    expect(barEl.style.fontSize).toBe('14px');

    await app.openShareModal();
    const code = app.shareCodeText();
    expect(/^S2[0-9A-Z]+$/.test(code)).toBe(true);
    app.confirmResetAll();
    expect(app.activityLanes()[0]?.spans[0]?.fontSize).toBe(9.5);

    app.openRestoreModal();
    app.restoreCodeForm.setValue({ codeText: code });
    await app.submitRestoreCode();
    app.confirmRestoreCode();
    fixture.detectChanges();

    expect(app.activityLanes()[0]?.spans[0]?.fontSize).toBe(14);
  });

  it('saves, imports, switches, and deletes tables inside scrollable header block and toggles header button visibility', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    expect(compiled.querySelector('.header-tables-scroll')).not.toBeNull();
    expect(compiled.querySelector('#header-save-table-btn')).not.toBeNull();
    expect(compiled.querySelector('#header-import-table-btn')).not.toBeNull();

    // Save custom table preset in header
    app.clearAll();
    app.addCationById('Cu2');
    app.addAnionById('SO4');
    app.openSaveTableModal();
    app.saveTableForm.setValue({ name: 'Купорос' });
    app.submitSaveTable();
    fixture.detectChanges();

    expect(app.savedTables().length).toBe(1);
    expect(compiled.querySelector('.header-tables-scroll')?.textContent).toContain('Купорос');

    // Switch to FIPI and restore saved table from header
    app.applyFipiPreset();
    fixture.detectChanges();
    expect(app.selectedCationIds().length).toBe(20);

    app.applySavedTable(app.savedTables()[0].id);
    fixture.detectChanges();
    expect(app.selectedCationIds()).toEqual(['Cu2']);
    expect(app.selectedAnionIds()).toEqual(['SO4']);

    // Import another table from JSON payload
    app.openImportTableModal();
    app.importTableForm.setValue({
      name: 'Импорт тест',
      payload: JSON.stringify({ metals: ['Na1', 'K1'], anions: ['Cl1'] }),
    });
    await app.submitImportTable();
    fixture.detectChanges();
    expect(app.savedTables().length).toBe(2);
    expect(app.selectedCationIds()).toEqual(['Na1', 'K1']);

    // Delete saved table via confirmation modal
    app.requestDeleteSavedTable(app.savedTables()[0].id);
    fixture.detectChanges();
    expect(compiled.querySelector('#confirmActionDialog')).not.toBeNull();
    app.executeConfirmedAction();
    fixture.detectChanges();
    expect(app.savedTables().length).toBe(1);

    // Toggle header button visibility (hide Word button)
    app.openHeaderCustomizeModal();
    fixture.detectChanges();
    const wordCheckbox = compiled.querySelector('#header-vis-word') as HTMLInputElement;
    expect(wordCheckbox).not.toBeNull();
    app.toggleHeaderButtonVisibility('word', { target: { checked: false } } as unknown as Event);
    fixture.detectChanges();

    const actionTexts = compiled.querySelector('.topbar-actions')?.textContent ?? '';
    expect(actionTexts).not.toContain('Word');
    expect(compiled.querySelector('#header-customize-btn')).not.toBeNull();
  });

  it('opens print preview dialog and saves custom trivial names in cell editor', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Cu2');
    app.addAnionById('SO4');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.cell-trigger') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(compiled.querySelector('.inspector-trivial')?.textContent).toContain('медный купорос');

    app.openCellEditor('Cu2', 'SO4');
    fixture.detectChanges();
    expect(compiled.querySelector('#cell-trivial-input')).not.toBeNull();

    app.cellEditorForm.controls.trivialName.setValue('Синий сульфат');
    app.submitCellEditor();
    fixture.detectChanges();
    expect(compiled.querySelector('.inspector-trivial')?.textContent).toContain('Синий сульфат');

    app.printTable();
    fixture.detectChanges();
    expect(compiled.querySelector('#printPreviewDialog')).not.toBeNull();
    expect(compiled.querySelector('#confirm-print-btn')).not.toBeNull();
  });

  it('appends fixed-length vital-data key to export filenames and restores only vital data without altering theme or font', async () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Na1');
    app.addCationById('Ca2');
    app.addAnionById('Cl1');
    app.addAnionById('SO4');
    app.onSolubleThresholdInput({ target: { value: '0.62' } } as unknown as Event);
    fixture.detectChanges();

    const docxFilename = app.getCurrentExportFilename('docx');
    const pdfFilename = app.getCurrentExportFilename('pdf');
    const csvFilename = app.getCurrentExportFilename('csv');
    expect(/^solubility-table-[0-9A-Z]{38}\.docx$/.test(docxFilename)).toBe(true);
    expect(/^solubility-table-[0-9A-Z]{38}\.pdf$/.test(pdfFilename)).toBe(true);
    expect(/^solubility-table-[0-9A-Z]{38}\.csv$/.test(csvFilename)).toBe(true);

    // Switch host environment to different table + dark theme + Georgia font + A3 portrait
    app.applyFipiPreset();
    app.setTheme('dark');
    app.fontId.set('Georgia');
    app.paperSize.set('A3');
    app.orientation.set('portrait');
    app.onSolubleThresholdInput({ target: { value: '0.75' } } as unknown as Event);
    fixture.detectChanges();

    app.openRestoreModal();
    app.restoreCodeForm.setValue({ codeText: pdfFilename });
    await app.submitRestoreCode();
    fixture.detectChanges();

    expect(app.pendingRestoreMode()).toBe('vital');
    expect((fixture.nativeElement as HTMLElement).querySelector('#restoreConfirmPanel')?.textContent).toContain(
      'только данные',
    );

    app.confirmRestoreCode();
    fixture.detectChanges();

    expect(app.selectedCationIds()).toEqual(['Na1', 'Ca2']);
    expect(app.selectedAnionIds()).toEqual(['Cl1', 'SO4']);
    expect(app.thresholds().soluble).toBe(0.62);
    // Visual & layout preferences remain untouched
    expect(app.theme()).toBe('dark');
    expect(app.fontId()).toBe('Georgia');
    expect(app.paperSize()).toBe('A3');
    expect(app.orientation()).toBe('portrait');
  });

  it('renders nomenclature and reference links, removes middle dots and 0-1 scale, and deduplicates non-P/M/N inspector text', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ca2');
    app.addCationById('Mn2');
    app.addAnionById('P3');
    app.addAnionById('SO3');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const triggers = Array.from(compiled.querySelectorAll('.cell-trigger')) as HTMLButtonElement[];

    // Check matrix tooltips have zero middle dots and no 0-1 scale text
    for (const btn of triggers) {
      const title = btn.getAttribute('title') ?? '';
      expect(title).not.toContain('·');
      expect(title).not.toContain('0–1:');
    }

    // Click Ca3P2 (R status) -> no double dash, no "Шкала (0–1)", no "разлагается в воде (0 г", nomenclature & ref shown
    triggers[0].click();
    fixture.detectChanges();
    const ca3p2Text = compiled.querySelector('.inspector-inline')?.textContent ?? '';
    expect(ca3p2Text).not.toContain('·');
    expect(ca3p2Text).not.toContain('Шкала (0–1)');
    expect(ca3p2Text).not.toContain('— —');
    expect(ca3p2Text).not.toContain('разлагается в воде');
    expect(ca3p2Text).not.toContain('В водной среде разлагается');
    expect(compiled.querySelector('.inspector-nomenclature')?.textContent?.trim()).toBe('фосфид кальция');
    expect(compiled.querySelector('.inspector-ref-link')?.textContent).toContain('Phosphorus');

    // Click MnSO3 (U status) -> no "нет достоверных сведений" duplication, shows Gmelin reference
    triggers[3].click();
    fixture.detectChanges();
    const mnso3Text = compiled.querySelector('.inspector-inline')?.textContent ?? '';
    expect(mnso3Text).not.toContain('·');
    expect(mnso3Text).not.toContain('Шкала (0–1)');
    expect(mnso3Text).not.toContain('нет достоверных сведений');
    expect(mnso3Text).not.toContain('Нет достоверных сведений о существовании');
    expect(compiled.querySelector('.inspector-nomenclature')?.textContent?.trim()).toBe('сульфит марганца(II)');
    expect(compiled.querySelector('.inspector-ref-link')?.textContent).toContain('MnSO₃');
  });

  it('normalizes search across ё/е, й/и, and subscripts for cations and anions', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    app.anionSearch.set('йодид');
    const iodideIds = app.groupedAnions().flatMap((g) => g.items.map((a) => a.id));
    expect(iodideIds).toContain('I1');

    app.anionSearch.set('пирофосфат');
    const pyroIds = app.groupedAnions().flatMap((g) => g.items.map((a) => a.id));
    expect(pyroIds).toContain('P2O7');

    app.cationSearch.set('железо +6');
    const matrixCationIds = app.groupedCations().flatMap((g) => g.items.map((c) => c.id));
    const formalOxidationStateIds = app.filteredFormalOxidationStates().map((state) => state.id);
    expect(matrixCationIds).not.toContain('Fe6');
    expect(formalOxidationStateIds).toContain('Fe6');
  });

  it('finds matrix iron cations by compact ASCII and Unicode charge notation', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;

    for (const query of ['Fe3+', 'Fe³⁺', 'Fe 3+']) {
      app.cationSearch.set(query);
      const ids = app.groupedCations().flatMap((group) => group.items.map((cation) => cation.id));
      expect(ids, query).toContain('Fe3');
    }

    app.cationSearch.set('Fe2+');
    expect(app.groupedCations().flatMap((group) => group.items.map((cation) => cation.id))).toContain('Fe2');
  });

  it('surfaces searchable solid, neutral and hydrate reference records with safe source links', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.reference-area-summary') as HTMLElement).click();
    compiled.querySelector('.reference-area')?.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();

    app.cationSearch.set('PH3');
    fixture.detectChanges();
    expect(app.filteredNeutralCompoundSpecies().map((species) => species.id)).toContain('PH3');
    expect(compiled.querySelector('#compound-reference-heading')?.textContent).toContain('Справочник');
    const ph3Card = Array.from(compiled.querySelectorAll('[aria-labelledby="compound-reference-heading"] .cation-reference-card'))
      .find((card) => card.querySelector('strong')?.textContent?.includes('PH3 — Фосфин'));
    expect(ph3Card?.textContent).toContain('PH3 — Фосфин');

    app.cationSearch.set('Al4C3');
    fixture.detectChanges();
    expect(app.filteredSolidCompoundSpecies().map((species) => species.id)).toContain('Al4C3');
    expect(compiled.querySelector('[aria-labelledby="compound-reference-heading"] .cation-reference-card strong')?.textContent).toContain('Al4C3');

    app.cationSearch.set('мирабилит');
    fixture.detectChanges();
    expect(app.filteredSolidPhaseReferences().map((phase) => phase.id)).toContain('mirabilite');
    const mirabiliteCard = Array.from(compiled.querySelectorAll('[aria-labelledby="compound-reference-heading"] .cation-reference-card'))
      .find((card) => card.querySelector('strong')?.textContent?.includes('Мирабилит'));
    expect(mirabiliteCard?.textContent).toContain('Мирабилит');

    app.cationSearch.set('ангидрит');
    fixture.detectChanges();
    expect(app.filteredSolidPhaseReferences().map((phase) => phase.id)).toContain('anhydrite');
    const sourceLinks = compiled.querySelectorAll('[aria-labelledby="compound-reference-heading"] .cation-reference-card a');
    expect(sourceLinks.length).toBeGreaterThan(0);
    for (const link of sourceLinks) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('rel')).toContain('noreferrer');
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    }
  });

  it('surfaces trivial names and form-specific colour references in the lazy reference area', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const copperSulfateCell = app.matrixRows()
      .flatMap((row) => row.cells)
      .find((cell) => cell.cation.id === 'Cu2' && cell.anion.id === 'SO4');
    expect(copperSulfateCell?.solubility.solutionColor).toBe('#55A3D2');
    const copperSulfateButton = Array.from(compiled.querySelectorAll('.cell-trigger'))
      .find((button) => button.getAttribute('title')?.includes('Водный раствор сульфата меди(II)'));
    expect(copperSulfateButton?.querySelector('.cell-solution-color-dot')).not.toBeNull();
    const referenceArea = compiled.querySelector('.reference-area');
    (referenceArea?.querySelector('summary') as HTMLElement).click();
    referenceArea?.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();

    app.cationSearch.set('медный купорос');
    fixture.detectChanges();
    expect(app.filteredTrivialNameReferences().some((entry) => entry.id === 'Cu2|SO4')).toBe(true);
    expect(app.filteredAppearanceReferences().some((entry) => entry.id === 'copper-sulfate-pentahydrate')).toBe(true);
    expect(compiled.querySelector('#trivial-name-reference-heading')?.textContent).toContain('названия');
    expect(compiled.querySelector('#appearance-reference-heading')?.textContent).toContain('Окраска');
    expect(compiled.querySelector('#appearance-reference-heading')?.parentElement?.textContent).toContain('Ярко-синие кристаллы');

    app.cationSearch.set('CuSO4');
    fixture.detectChanges();
    expect(app.filteredAppearanceReferences().some((entry) => entry.id === 'copper-sulfate-anhydrous')).toBe(true);
    expect(app.filteredAppearanceReferences().some((entry) => entry.id === 'copper-sulfate-pentahydrate')).toBe(true);
    expect(app.filteredAppearanceReferences().some((entry) => entry.id === 'copper-ii-aqueous')).toBe(true);
    const appearanceLinks = compiled.querySelectorAll('#appearance-reference-heading ~ .cation-reference-card a');
    expect(appearanceLinks.length).toBeGreaterThan(0);
    for (const link of appearanceLinks) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('href')).toMatch(/^https:\/\//);
    }
  });

  it('labels legend sliders as visual proportions and changes only the legend, not chemistry', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const statusesBefore = app.matrixRows().map((row) => row.cells.map((cell) => cell.solubility.status));

    expect(compiled.querySelector('#thresholds-heading')?.textContent).toContain('Доли легенды');
    expect(compiled.querySelector('#legend-proportions-help')?.textContent).toContain('не изменяют химическую классификацию');
    const insolubleSlider = compiled.querySelector('#threshold-insoluble') as HTMLInputElement;
    const solubleSlider = compiled.querySelector('#threshold-soluble') as HTMLInputElement;
    expect(insolubleSlider.getAttribute('aria-label')).toContain('не влияет на химическую классификацию');
    expect(insolubleSlider.getAttribute('aria-describedby')).toBe('legend-proportions-help');
    expect(solubleSlider.getAttribute('aria-label')).toContain('не влияет на химическую классификацию');
    expect(compiled.querySelector('#threshold-insoluble-btn')?.getAttribute('title')).toContain('не влияет');

    insolubleSlider.value = '0.40';
    insolubleSlider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    expect(app.thresholds().insoluble).toBe(0.4);
    expect(compiled.querySelector('.threshold-track .threshold-seg')?.getAttribute('style')).toContain('40%');
    expect(app.matrixRows().map((row) => row.cells.map((cell) => cell.solubility.status))).toEqual(statusesBefore);
  });

  it('renders special cation references separately and searches combined element/oxidation-state notation', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    (compiled.querySelector('.reference-area-summary') as HTMLElement).click();
    compiled.querySelector('.reference-area')?.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    const referenceSection = compiled.querySelector('.cation-reference-section');
    expect(referenceSection).not.toBeNull();
    expect(referenceSection?.textContent).toContain('[B(DMAP)4]3+');
    expect(referenceSection?.textContent).toContain('[Mes3Si]+');
    expect(referenceSection?.textContent).toContain('Оксоний');
    expect(referenceSection?.textContent).toContain('Мышьяк(III)');
    expect(referenceSection?.textContent).toContain('Сурьма(III)');
    expect(referenceSection?.textContent).toContain('Железо(VI)');
    expect(referenceSection?.textContent).toContain('PH₄⁺');

    const matrixCationIds = app.allCations().map((cation) => cation.id);
    expect(matrixCationIds).not.toContain('Boronium_DMAP4_3');
    expect(matrixCationIds).not.toContain('Silylium_Mes3_1');
    expect(matrixCationIds).not.toContain('Oxonium_H3O_1');
    expect(matrixCationIds).not.toContain('As3');
    expect(matrixCationIds).not.toContain('Sb3');
    expect(matrixCationIds).not.toContain('Fe6');

    app.addCationById('Boronium_DMAP4_3');
    app.addCationById('Silylium_Mes3_1');
    app.addCationById('Oxonium_H3O_1');
    app.addCationById('As3');
    app.addCationById('Sb3');
    app.addCationById('Fe6');
    expect(app.selectedCationIds()).toEqual([]);

    app.cationSearch.set('железо +6');
    fixture.detectChanges();
    expect(app.filteredFormalOxidationStates().map((state) => state.id)).toEqual(['Fe6']);
    expect(compiled.querySelector('.cation-reference-section')?.textContent).toContain('Железо(VI)');

    app.cationSearch.set('мышьяк +3');
    fixture.detectChanges();
    expect(app.filteredFormalOxidationStates().map((state) => state.id)).toEqual(['As3']);

    app.cationSearch.set('сурьма +3');
    fixture.detectChanges();
    expect(app.filteredFormalOxidationStates().map((state) => state.id)).toEqual(['Sb3']);

    app.cationSearch.set('B³⁺');
    fixture.detectChanges();
    expect(app.filteredSpecialCationSpecies().map((species) => species.id)).toEqual(['Boronium_DMAP4_3']);

    app.cationSearch.set('Si⁴⁺');
    fixture.detectChanges();
    expect(app.filteredSpecialCationSpecies().map((species) => species.id)).toEqual(['Silylium_Mes3_1']);

    app.cationSearch.set('PH₄⁺');
    fixture.detectChanges();
    expect(app.showPhosphoniumReference()).toBe(true);
    expect(app.filteredSpecialCationSpecies()).toEqual([]);

    app.cationSearch.set('');
    fixture.detectChanges();
    const sourceLinks = compiled.querySelectorAll('.cation-reference-section a');
    expect(sourceLinks.length).toBeGreaterThanOrEqual(7);
    for (const link of sourceLinks) {
      expect((link as HTMLAnchorElement).target).toBe('_blank');
      expect((link as HTMLAnchorElement).rel).toContain('noopener');
      expect((link as HTMLAnchorElement).textContent).toContain('открывается в новой вкладке');
    }
  });

  it('adjusts table font size via #table-font-size-select and keeps status colors in contrast mode when color flags are on', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ba2');
    app.addAnionById('SO4');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const fontSelect = compiled.querySelector('#table-font-size-select') as HTMLSelectElement;
    expect(fontSelect).not.toBeNull();
    expect(fontSelect.tagName).toBe('SELECT');
    expect(fontSelect.querySelectorAll('option').length).toBe(app.tableFontSizes.length);
    fontSelect.value = '17.5';
    fontSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const sheetCard = compiled.querySelector('.sheet-card') as HTMLElement;
    expect(app.tableFontSize()).toBe(17.5);
    expect(sheetCard.style.getPropertyValue('--sheet-font-pt')).toBe('17.5');

    app.setTheme('contrast');
    fixture.detectChanges();

    expect(sheetCard.classList.contains('is-contrast-sheet')).toBe(true);
    const cell = compiled.querySelector('td.matrix-cell') as HTMLElement;
    // Colors are enabled by default: contrast must keep the precipitate color (#F5F4EF for BaSO₄).
    expect(cell.style.backgroundColor).toBe('rgb(245, 244, 239)');
    expect(cell.style.color).toBe('rgb(24, 24, 27)');
    expect(app.legendBg('N')).toBe('#FBEAE7');
    expect(app.legendInk('N')).toBe('#18181B');
    expect(compiled.querySelector('.legend-contrast-grid')).not.toBeNull();
    expect(compiled.querySelector('.legend-contrast-grid')?.textContent).toContain('растворяется');
    expect(compiled.querySelector('.legend-contrast-grid .legend-box.status-p')).not.toBeNull();

    // Turning the color flags off must fall back to pure monochrome (white / black).
    app.showSolubilityColors.set(false);
    app.showPrecipitateColors.set(false);
    fixture.detectChanges();
    const monoCell = compiled.querySelector('td.matrix-cell') as HTMLElement;
    expect(monoCell.style.backgroundColor).toBe('rgb(255, 255, 255)');
    expect(monoCell.style.color).toBe('rgb(0, 0, 0)');
    expect(app.legendBg('N')).toBe('#ffffff');
    expect(app.legendInk('N')).toBe('#000000');

    app.densityMode.set('compact');
    app.showFormulas.set(false);
    fixture.detectChanges();
    const matrix = compiled.querySelector('table.solubility-matrix') as HTMLElement;
    expect(matrix.classList.contains('density-compact')).toBe(true);
    expect(matrix.classList.contains('no-formulas')).toBe(true);
    expect(compiled.querySelector('.cell-mark')?.textContent?.trim()).toBe('Н');
  });

  it('applies interface corner radius via #ui-radius-select without touching the table', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;

    const shell = compiled.querySelector('.app-shell') as HTMLElement;
    expect(shell.style.getPropertyValue('--ui-radius-num')).toBe('8');

    const radiusSelect = compiled.querySelector('#ui-radius-select') as HTMLSelectElement;
    expect(radiusSelect).not.toBeNull();
    expect(radiusSelect.tagName).toBe('SELECT');
    expect(radiusSelect.querySelectorAll('option').length).toBe(app.interfaceRadiusOptions.length);
    radiusSelect.value = '16';
    radiusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(app.interfaceRadius()).toBe(16);
    expect(shell.style.getPropertyValue('--ui-radius-num')).toBe('16');
    // The whole table (sheet + cells) intentionally stays outside the rounding scope.
    const sheet = compiled.querySelector('.sheet-card') as HTMLElement;
    expect(sheet.style.getPropertyValue('--ui-radius-num')).toBe('');
    expect(compiled.querySelector('table.solubility-matrix')).not.toBeNull();
    expect(compiled.querySelector('.sheet-card')?.classList.contains('is-contrast-sheet')).toBe(false);

    radiusSelect.value = '8';
    radiusSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(app.interfaceRadius()).toBe(8);
    expect(shell.style.getPropertyValue('--ui-radius-num')).toBe('8');
  });
});
