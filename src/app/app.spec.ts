import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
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

  it('creates a custom ion and recalculates solubility via global thresholds', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    app.clearAll();
    app.addCationById('Ca2');
    app.addAnionById('SO4');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.cell-mark')?.textContent?.trim()).toBe('М');

    // Lower soluble threshold to 0.45 -> CaSO4 (0.5) turns P
    app.onSolubleThresholdInput({ target: { value: '0.45' } } as unknown as Event);
    fixture.detectChanges();
    expect(compiled.querySelector('.cell-mark')?.textContent?.trim()).toBe('Р');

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
    const fe6Ids = app.groupedCations().flatMap((g) => g.items.map((c) => c.id));
    expect(fe6Ids).toContain('Fe6');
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
