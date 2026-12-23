import { isPlatformBrowser } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  HostListener,
  inject,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  ACTIVITY_LABEL_FONT_SIZES,
  ACTIVITY_RULES,
  ACTIVITY_SERIES,
  ANIONS,
  buildActivityIntervalLanes,
  buildCompoundFormula,
  CATIONS,
  contrastInkForHex,
  createDefaultConfig,
  DEFAULT_ACTIVITY_LABEL_FONT_SIZE,
  DEFAULT_ACTIVITY_SERIES_IDS,
  DEFAULT_FONT_ID,
  DEFAULT_INTERFACE_RADIUS,
  DEFAULT_STATUS_BACKGROUNDS,
  DEFAULT_TABLE_FONT_SIZE,
  DEFAULT_THRESHOLDS,
  FORMAL_OXIDATION_STATES,
  FIPI_ANION_IDS,
  FIPI_CATION_IDS,
  FIPI_PRESET_IDS,
  type FipiPresetId,
  FONT_OPTIONS,
  getAnionById,
  getAnionDisplayTokens,
  getCationById,
  getCationDisplayTokens,
  getDefaultLevelForGroup,
  getFontOption,
  getMaxRuleLevel,
  getThemeDefinition,
  getTrivialNameReferences,
  INTERFACE_RADIUS_MAX,
  INTERFACE_RADIUS_MIN,
  isEditableStatus,
  normalizeActivityLabelFontSize,
  normalizeInterfaceRadius,
  normalizeTableFontSize,
  normalizeThresholds,
  OXIDATION_PRESET_ANION_IDS,
  OXIDATION_PRESET_CATION_IDS,
  SPECIAL_CATION_SPECIES,
  parseFormulaTokens,
  resolveActivitySeries,
  resolveSolubility,
  sanitizePersistedConfig,
  TABLE_FONT_SIZE_MAX,
  TABLE_FONT_SIZE_MIN,
  THEMES,
  validateCustomIon,
  type ActivityIntervalLane,
  type ActivityMetal,
  type ActivityRule,
  type Anion,
  type Cation,
  type CellOverride,
  type CellOverrideMap,
  type CompoundFormulaResult,
  type DensityMode,
  type EditableStatus,
  type FormulaToken,
  type FormalOxidationState,
  type IonTokens,
  type PaperOrientation,
  type PaperSize,
  type PersistedConfig,
  type SolubilityResolution,
  type SolubilityStatus,
  type SolubilityThresholds,
  type SpecialCationSpecies,
  type StatusBackgroundMap,
  type TrivialNameReferenceEntry,
  type ThemeId,
} from './chemistry';
import { APPEARANCE_REFERENCES, type AppearanceReference } from './chemistry-domain/appearance-catalog';
import {
  buildCsvBytes,
  buildDocxBytes,
  exportSheetToPdfBytes,
  formatCationText,
  renderSheetPrintPages,
} from './export';
import {
  buildSafeExportFilename,
  decodeShareCode,
  decodeVitalDataKey,
  encodeShareCode,
  encodeVitalDataKey,
  extractShareCode,
  extractVitalDataKey,
} from './share-code';
import {
  NEUTRAL_COMPOUND_SPECIES,
  SOLID_COMPOUND_SPECIES,
  SOLID_PHASE_REFERENCES,
  type NeutralCompoundSpecies,
  type SolidCompoundSpecies,
  type SolidPhaseReference,
} from './chemistry-domain/species-catalog';

function buildSteppedOptions(min: number, max: number, step: number): readonly number[] {
  const count = Math.round((max - min) / step);
  const options: number[] = [];
  for (let index = 0; index <= count; index += 1) {
    options.push(Math.round((min + index * step) * 2) / 2);
  }
  return options;
}

interface ElectronBridge {
  readonly isElectron?: boolean;
  readonly openExternal?: (url: string) => Promise<boolean>;
  readonly printSheet?: (options?: {
    landscape?: boolean;
    pageSize?: string;
    dataUrls?: readonly string[];
  }) => Promise<boolean>;
}

declare global {
  interface Window {
    electronApi?: ElectronBridge;
  }
}

interface MatrixCellView {
  readonly key: string;
  readonly cation: Cation;
  readonly anion: Anion;
  readonly formula: CompoundFormulaResult;
  readonly solubility: SolubilityResolution;
  readonly bgColor: string;
  readonly textColor: string;
  readonly isPrecipitateColored: boolean;
  readonly hasOverride: boolean;
}

interface MatrixRowView {
  readonly anion: Anion;
  readonly anionTokens: IonTokens;
  readonly cells: readonly MatrixCellView[];
}

interface CationColumnView {
  readonly cation: Cation;
  readonly tokens: IonTokens;
}

interface GroupedCations {
  readonly category: string;
  readonly items: readonly Cation[];
}

interface GroupedAnions {
  readonly category: string;
  readonly items: readonly Anion[];
}

function buildCellContextText(cell: MatrixCellView): string {
  const parts = [
    cell.formula.isValid ? cell.formula.plainText : '',
    `${cell.cation.name} + ${cell.anion.name}`,
    cell.solubility.trivialName,
    cell.solubility.label,
    cell.solubility.description,
    cell.formula.error,
    (cell.solubility.status === 'P' || cell.solubility.status === 'M' || cell.solubility.status === 'N')
      ? cell.solubility.concreteSolubility
      : null,
    cell.solubility.productFormula ? `Продукт: ${cell.solubility.productFormula}` : null,
    cell.solubility.decompositionConditions ? `Условия: ${cell.solubility.decompositionConditions}` : null,
    cell.solubility.solutionAppearanceNote,
    cell.solubility.precipitateNote,
  ];
  return [...new Set(parts.map((part) => part?.trim()).filter((part): part is string => Boolean(part)))].join('; ');
}

type ActiveModal =
  | 'custom-cation'
  | 'custom-anion'
  | 'share'
  | 'restore'
  | 'confirm-action'
  | 'cell-editor'
  | 'save-table'
  | 'import-table'
  | 'header-customize'
  | 'print-preview'
  | null;

type ConfirmActionKind =
  | 'reset-all'
  | 'clear-all'
  | 'clear-cations'
  | 'clear-anions'
  | 'reset-thresholds'
  | 'reset-activity'
  | 'delete-saved-table';

type ThresholdField = 'insoluble' | 'soluble';

export interface SavedTablePreset {
  readonly id: string;
  readonly name: string;
  readonly createdAt: string;
  readonly config: PersistedConfig;
}

export type HeaderUiKey =
  | 'tablesBlock'
  | 'fipi'
  | 'fipiLegacy'
  | 'oxidation'
  | 'saveTable'
  | 'importTable'
  | 'share'
  | 'word'
  | 'pdf'
  | 'csv'
  | 'print'
  | 'settings';

export type HeaderUiVisibility = Readonly<Record<HeaderUiKey, boolean>>;

interface HeaderUiOption {
  readonly key: HeaderUiKey;
  readonly label: string;
}

interface PrintPreviewPage {
  readonly index: number;
  readonly title: string;
  readonly dataUrl: string;
  readonly width: number;
  readonly height: number;
}

const DEFAULT_HEADER_UI_VISIBILITY: HeaderUiVisibility = {
  tablesBlock: true,
  fipi: true,
  fipiLegacy: true,
  oxidation: true,
  saveTable: true,
  importTable: true,
  share: true,
  word: true,
  pdf: true,
  csv: true,
  print: true,
  settings: true,
};

const HEADER_UI_OPTIONS: readonly HeaderUiOption[] = [
  { key: 'tablesBlock', label: 'Блок «Таблицы» целиком' },
  { key: 'fipi', label: 'Кнопка «ФИПИ (новая)»' },
  { key: 'fipiLegacy', label: 'Кнопка «ФИПИ»' },
  { key: 'oxidation', label: 'Кнопка «Степени окисления»' },
  { key: 'saveTable', label: 'Кнопка «Сохранить»' },
  { key: 'importTable', label: 'Кнопка «Импорт»' },
  { key: 'share', label: 'Кнопка «Поделиться»' },
  { key: 'word', label: 'Кнопка «Word»' },
  { key: 'pdf', label: 'Кнопка «PDF»' },
  { key: 'csv', label: 'Кнопка «CSV»' },
  { key: 'print', label: 'Кнопка «Печать»' },
  { key: 'settings', label: 'Кнопка «Настройки»' },
];

const FORBIDDEN_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeSavedTables(raw: unknown): SavedTablePreset[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const seen = new Set<string>();
  const result: SavedTablePreset[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      continue;
    }
    const obj = item as Record<string, unknown>;
    const id = typeof obj['id'] === 'string' ? obj['id'].trim().slice(0, 48) : '';
    const name = typeof obj['name'] === 'string' ? obj['name'].trim().slice(0, 40) : '';
    const createdAt =
      typeof obj['createdAt'] === 'string' ? obj['createdAt'].slice(0, 40) : '';
    if (!id || FORBIDDEN_JSON_KEYS.has(id) || seen.has(id) || !name) {
      continue;
    }
    seen.add(id);
    result.push({
      id,
      name,
      createdAt,
      config: sanitizePersistedConfig(obj['config']),
    });
    if (result.length >= 40) {
      break;
    }
  }
  return result;
}

function sanitizeHeaderUiVisibility(raw: unknown): HeaderUiVisibility {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_HEADER_UI_VISIBILITY };
  }
  const obj = raw as Record<string, unknown>;
  return {
    tablesBlock:
      typeof obj['tablesBlock'] === 'boolean'
        ? obj['tablesBlock']
        : DEFAULT_HEADER_UI_VISIBILITY.tablesBlock,
    fipi: typeof obj['fipi'] === 'boolean' ? obj['fipi'] : DEFAULT_HEADER_UI_VISIBILITY.fipi,
    fipiLegacy:
      typeof obj['fipiLegacy'] === 'boolean'
        ? obj['fipiLegacy']
        : DEFAULT_HEADER_UI_VISIBILITY.fipiLegacy,
    oxidation:
      typeof obj['oxidation'] === 'boolean'
        ? obj['oxidation']
        : DEFAULT_HEADER_UI_VISIBILITY.oxidation,
    saveTable:
      typeof obj['saveTable'] === 'boolean'
        ? obj['saveTable']
        : DEFAULT_HEADER_UI_VISIBILITY.saveTable,
    importTable:
      typeof obj['importTable'] === 'boolean'
        ? obj['importTable']
        : DEFAULT_HEADER_UI_VISIBILITY.importTable,
    share: typeof obj['share'] === 'boolean' ? obj['share'] : DEFAULT_HEADER_UI_VISIBILITY.share,
    word: typeof obj['word'] === 'boolean' ? obj['word'] : DEFAULT_HEADER_UI_VISIBILITY.word,
    pdf: typeof obj['pdf'] === 'boolean' ? obj['pdf'] : DEFAULT_HEADER_UI_VISIBILITY.pdf,
    csv: typeof obj['csv'] === 'boolean' ? obj['csv'] : DEFAULT_HEADER_UI_VISIBILITY.csv,
    print: typeof obj['print'] === 'boolean' ? obj['print'] : DEFAULT_HEADER_UI_VISIBILITY.print,
    settings:
      typeof obj['settings'] === 'boolean'
        ? obj['settings']
        : DEFAULT_HEADER_UI_VISIBILITY.settings,
  };
}

interface ConfirmActionMeta {
  readonly title: string;
  readonly description: string;
  readonly confirmLabel: string;
  readonly icon: string;
}

const CONFIRM_ACTION_META: Readonly<Record<ConfirmActionKind, ConfirmActionMeta>> = {
  'reset-all': {
    title: 'Сбросить все настройки?',
    description:
      'Таблица вернётся к стандартному набору ФИПИ (20×25), пользовательские ионы, цвета, доли легенды, шрифт, тема, правки ячеек и изменённые интервалы будут сброшены.',
    confirmLabel: 'Сбросить к стандарту ФИПИ',
    icon: 'restart_alt',
  },
  'clear-all': {
    title: 'Очистить всю таблицу?',
    description:
      'Все выбранные катионы и анионы будут убраны из сетки. Сохранённые пользовательские ионы и параметры листа останутся.',
    confirmLabel: 'Очистить всё',
    icon: 'delete_sweep',
  },
  'clear-cations': {
    title: 'Убрать все катионы?',
    description: 'Все столбцы катионов будут убраны из текущей таблицы.',
    confirmLabel: 'Убрать все катионы',
    icon: 'delete_outline',
  },
  'clear-anions': {
    title: 'Убрать все анионы?',
    description: 'Все строки анионов будут убраны из текущей таблицы.',
    confirmLabel: 'Убрать все анионы',
    icon: 'delete_outline',
  },
  'reset-thresholds': {
    title: 'Сбросить доли легенды?',
    description: 'Доли сегментов легенды Н / М / Р вернутся к стандартному распределению 0.25 / 0.50 / 0.25. На химическую классификацию это не влияет.',
    confirmLabel: 'Сбросить доли легенды',
    icon: 'tune',
  },
  'reset-activity': {
    title: 'Сбросить ряд и интервалы?',
    description:
      'Состав и порядок металлов в электрохимическом ряду напряжений, а также все интервальные рамки вернутся к исходным значениям.',
    confirmLabel: 'Сбросить ряд и интервалы',
    icon: 'restart_alt',
  },
  'delete-saved-table': {
    title: 'Удалить сохранённую таблицу?',
    description: 'Выбранная таблица будет удалена из списка «Таблицы» в шапке.',
    confirmLabel: 'Удалить таблицу',
    icon: 'delete_outline',
  },
};

const STORAGE_KEY = 'solubility-table-constructor-v1';
const STORAGE_SAVED_TABLES_KEY = 'solubility-saved-tables-v1';
const STORAGE_HEADER_UI_KEY = 'solubility-header-ui-v1';

const STATUS_PICKER_ITEMS: readonly { readonly status: EditableStatus; readonly shortLabel: string; readonly title: string }[] = [
  { status: 'P', shortLabel: 'Р', title: 'Цвет растворимых (Р)' },
  { status: 'M', shortLabel: 'М', title: 'Цвет малорастворимых (М)' },
  { status: 'N', shortLabel: 'Н', title: 'Цвет нерастворимых (Н)' },
  { status: 'R', shortLabel: '—', title: 'Цвет статуса: не выделяется из водного раствора / не существует (—)' },
  { status: 'U', shortLabel: '?', title: 'Цвет неизвестных (?)' },
];

const CELL_STATUS_CHOICES: readonly {
  readonly value: EditableStatus | '';
  readonly label: string;
  readonly title: string;
}[] = [
  { value: 'R', label: '—', title: 'Не выделяется из водного раствора / не существует (—)' },
  { value: 'U', label: '?', title: 'Нет достоверных сведений (?)' },
  { value: 'N', label: 'Н', title: 'Не растворяется (Н)' },
  { value: 'M', label: 'М', title: 'Малорастворимо (М)' },
  { value: 'P', label: 'Р', title: 'Растворяется (Р)' },
  { value: '', label: 'Авто', title: 'Использовать значение из справочника' },
];

@Component({
  selector: 'app-root',
  imports: [CdkTrapFocus, MatIconModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'onEscapeKey()',
    '(window:hashchange)': 'onHashChange()',
  },
  template: `
    <div class="app-shell" [attr.data-theme]="theme()" [style.--ui-radius-num]="interfaceRadius()">
      <header class="topbar print-hide" [class.is-mobile-collapsed]="headerCollapsed()">
        <div class="topbar-head">
          <div class="brand">
            <div class="brand-copy">
              <span class="brand-title">Растворимость-конструктор</span>
            </div>
          </div>
          <button
            type="button"
            class="action-btn header-collapse-btn"
            (click)="toggleHeaderCollapsed()"
            [attr.aria-expanded]="!headerCollapsed()"
            aria-controls="topbar-actions-nav"
            [attr.aria-label]="headerCollapsed() ? 'Развернуть шапку' : 'Свернуть шапку'"
            [attr.title]="headerCollapsed() ? 'Развернуть шапку' : 'Свернуть шапку'"
          >
            <mat-icon>{{ headerCollapsed() ? 'expand_more' : 'expand_less' }}</mat-icon>
            <span>{{ headerCollapsed() ? 'Меню' : 'Свернуть' }}</span>
          </button>
        </div>

        <nav id="topbar-actions-nav" class="topbar-actions" aria-label="Быстрые наборы и действия">
          @if (headerVisibility().tablesBlock) {
            <div class="header-tables-block" role="region" aria-label="Таблицы">
              <span class="header-tables-label">Таблицы</span>
              <div class="header-tables-scroll">
                @if (headerVisibility().fipiLegacy) {
                  <button
                    type="button"
                    class="action-btn header-table-action-btn"
                    [class.active]="isLegacyFipiPresetActive() && !activeSavedTableId()"
                    (click)="applyLegacyFipiPreset()"
                    title="Предыдущая редакция таблицы ФИПИ (20×25)"
                  >
                    <mat-icon>grid_on</mat-icon>
                    <span>ФИПИ</span>
                  </button>
                }
                @if (headerVisibility().fipi) {
                  <button
                    type="button"
                    class="action-btn header-table-action-btn"
                    [class.active]="isFipiPresetActive() && !isLegacyFipiPresetActive() && !activeSavedTableId()"
                    (click)="applyFipiPreset()"
                    title="Новая таблица ФИПИ 2027 года (20×25)"
                  >
                    <mat-icon>grid_on</mat-icon>
                    <span>ФИПИ (новая)</span>
                  </button>
                }
                @if (headerVisibility().oxidation) {
                  <button
                    type="button"
                    class="action-btn header-table-action-btn"
                    [class.active]="isOxidationPresetActive() && !activeSavedTableId()"
                    (click)="applyOxidationPreset()"
                  >
                    <mat-icon>layers</mat-icon>
                    <span>Степени окисления</span>
                  </button>
                }
                @for (preset of savedTables(); track preset.id) {
                  <div class="saved-table-chip" [class.active]="activeSavedTableId() === preset.id">
                    <button
                      type="button"
                      class="action-btn saved-table-load"
                      [class.active]="activeSavedTableId() === preset.id"
                      (click)="applySavedTable(preset.id)"
                      [title]="'Загрузить таблицу «' + preset.name + '»'"
                    >
                      <mat-icon>bookmark</mat-icon>
                      <span>{{ preset.name }}</span>
                    </button>
                    <button
                      type="button"
                      class="saved-table-delete"
                      (click)="requestDeleteSavedTable(preset.id)"
                      [attr.aria-label]="'Удалить таблицу ' + preset.name"
                      [title]="'Удалить таблицу «' + preset.name + '»'"
                    >
                      <mat-icon>close</mat-icon>
                    </button>
                  </div>
                }
              </div>
              @if (headerVisibility().saveTable) {
                <button
                  type="button"
                  id="header-save-table-btn"
                  class="action-btn header-table-action-btn"
                  (click)="openSaveTableModal()"
                  title="Сохранить текущую таблицу в список «Таблицы»"
                >
                  <mat-icon>bookmark_add</mat-icon>
                  <span>Сохранить</span>
                </button>
              }
              @if (headerVisibility().importTable) {
                <button
                  type="button"
                  id="header-import-table-btn"
                  class="action-btn header-table-action-btn"
                  (click)="openImportTableModal()"
                  title="Импортировать таблицу (JSON, код или ссылка #s=…)"
                >
                  <mat-icon>file_upload</mat-icon>
                  <span>Импорт</span>
                </button>
              }
            </div>
          }

          @if (headerVisibility().share) {
            <button
              type="button"
              class="action-btn"
              (click)="openShareModal()"
              title="Поделиться кодом или ссылкой #s=…"
            >
              <mat-icon>share</mat-icon>
              <span>Поделиться</span>
            </button>
          }
          @if (headerVisibility().word) {
            <button
              type="button"
              class="action-btn"
              (click)="exportWord()"
              [disabled]="!hasMatrix()"
              title="Скачать таблицу в формате Word (.docx)"
            >
              <mat-icon>description</mat-icon>
              <span>Word</span>
            </button>
          }
          @if (headerVisibility().pdf) {
            <button
              type="button"
              class="action-btn"
              (click)="exportPdf()"
              [disabled]="!hasMatrix() || isExportingPdf()"
              title="Скачать таблицу в формате PDF"
            >
              <mat-icon>picture_as_pdf</mat-icon>
              <span>{{ isExportingPdf() ? 'PDF…' : 'PDF' }}</span>
            </button>
          }
          @if (headerVisibility().csv) {
            <button
              type="button"
              class="action-btn"
              (click)="exportCsv()"
              [disabled]="!hasMatrix()"
              title="Скачать таблицу в формате CSV (.csv)"
            >
              <mat-icon>table_view</mat-icon>
              <span>CSV</span>
            </button>
          }
          @if (headerVisibility().print) {
            <button
              type="button"
              class="action-btn primary"
              (click)="printTable()"
              [disabled]="!hasMatrix()"
            >
              <mat-icon>print</mat-icon>
              <span>Печать</span>
            </button>
          }
          @if (headerVisibility().settings) {
            <button
              type="button"
              class="action-btn"
              [class.active]="sidebarOpen()"
              (click)="toggleSidebar()"
              [attr.aria-expanded]="sidebarOpen()"
              [attr.title]="sidebarOpen() ? 'Скрыть настройки' : 'Показать настройки'"
              aria-controls="constructor-sidebar"
            >
              <mat-icon>tune</mat-icon>
              <span>{{ sidebarOpen() ? 'Скрыть' : 'Настройки' }}</span>
            </button>
          }
          <button
            type="button"
            id="header-customize-btn"
            class="action-btn"
            (click)="openHeaderCustomizeModal()"
            title="Настроить отображение кнопок в шапке"
            aria-label="Настроить шапку"
          >
            <mat-icon>visibility</mat-icon>
            <span>Шапка</span>
          </button>
        </nav>
      </header>

      <div class="workspace-grid" [class.sidebar-collapsed]="!sidebarOpen()">
        <aside
          id="constructor-sidebar"
          class="constructor-rail print-hide"
          [class.is-collapsed]="!sidebarOpen()"
          aria-label="Настройки и конструктор таблицы"
        >
          <div class="rail-header">
            <span class="rail-header-title">Настройки таблицы</span>
            <button
              type="button"
              class="mini-icon-btn"
              (click)="toggleSidebar()"
              aria-label="Скрыть настройки"
              title="Скрыть настройки"
            >
              <mat-icon>chevron_left</mat-icon>
            </button>
          </div>

          <div class="rail-quick-actions" role="group" aria-label="Управление конфигурацией">
            <button
              type="button"
              class="action-btn"
              (click)="openRestoreModal()"
              title="Загрузить таблицу по коду или ссылке"
            >
              <mat-icon>restore_page</mat-icon>
              <span>Восстановить</span>
            </button>
            <button
              type="button"
              class="action-btn"
              (click)="openConfirmAction('clear-all')"
              [disabled]="selectedCationIds().length === 0 && selectedAnionIds().length === 0"
            >
              <mat-icon>delete_sweep</mat-icon>
              <span>Очистить всё</span>
            </button>
            <button
              type="button"
              class="action-btn danger-outline"
              (click)="openConfirmAction('reset-all')"
              title="Сбросить все настройки и вернуть таблицу ФИПИ"
            >
              <mat-icon>restart_alt</mat-icon>
              <span>Сбросить</span>
            </button>
          </div>

          <!-- Cations Section -->
          <section class="rail-section" aria-labelledby="cations-heading">
            <div class="section-header">
              <h2 id="cations-heading" class="section-title">Катионы</h2>
              <div class="section-header-right">
                <button
                  type="button"
                  id="open-custom-cation-btn"
                  class="inline-add-btn"
                  (click)="openCustomCationModal()"
                  title="Создать свой катион"
                >
                  <mat-icon>add_circle_outline</mat-icon>
                  <span>Свой катион</span>
                </button>
                <span class="section-count tabular-nums">{{ selectedCations().length }}</span>
              </div>
            </div>

            <div class="search-row">
              <label class="sr-only" for="cation-search">Поиск по видам и справочнику</label>
              <input
                id="cation-search"
                type="search"
                class="text-field"
                placeholder="Поиск: Fe³⁺, PH₃, Al₄C₃, мирабилит…"
                [value]="cationSearch()"
                (input)="onCationSearch($event)"
              />
            </div>

            <div class="picker-row">
              <label class="sr-only" for="cation-select">Выбор катиона из каталога</label>
              <select
                id="cation-select"
                class="select-field"
                [value]="activeCationPickerId()"
                (change)="onCationPickerChange($event)"
              >
                @for (group of groupedCations(); track group.category) {
                  <optgroup [label]="group.category">
                    @for (ion of group.items; track ion.id) {
                      <option
                        [value]="ion.id"
                        [selected]="ion.id === activeCationPickerId()"
                        [disabled]="selectedCationSet().has(ion.id)"
                      >
                        {{ ion.name }} ({{ formatCationOptionFormula(ion) }})
                        @if (selectedCationSet().has(ion.id)) {
                          — добавлен
                        }
                      </option>
                    }
                  </optgroup>
                }
              </select>
              <button
                type="button"
                class="icon-text-btn"
                (click)="addSelectedCation()"
                [disabled]="!canAddSelectedCation()"
                aria-label="Добавить выбранный катион"
              >
                <mat-icon>add</mat-icon>
                <span>Добавить</span>
              </button>
            </div>

            <div class="catalog-quick-grid" role="group" aria-label="Быстрое добавление катионов">
              @for (group of groupedCations(); track group.category) {
                @for (ion of group.items; track ion.id) {
                  <button
                    type="button"
                    class="ion-catalog-btn"
                    [class.is-added]="selectedCationSet().has(ion.id)"
                    [class.is-custom]="ion.isCustom"
                    [disabled]="selectedCationSet().has(ion.id)"
                    (click)="addCationById(ion.id)"
                    [attr.aria-label]="
                      selectedCationSet().has(ion.id)
                        ? ion.name + ' уже в таблице'
                        : 'Добавить катион ' + ion.name + ' ' + ion.oxidationState
                    "
                    [title]="ion.name + '; степень окисления ' + ion.oxidationState"
                  >
                    <span class="ion-formula">
                      @for (part of cationTokens(ion).parts; track $index) {
                        <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                      }
                      <sup>{{ cationTokens(ion).chargeSup }}</sup>
                    </span>
                  </button>
                }
              } @empty {
                <p class="empty-filter-note">
                  Матричные катионы по запросу не найдены; справочные частицы, если они подходят,
                  показаны отдельно ниже.
                </p>
              }
            </div>

            <p id="cation-search-status" class="sr-only" aria-live="polite" aria-atomic="true">
              Найдено матричных катионов: {{ filteredCationCount() }}.
              Выбрано катионов для матрицы: {{ selectedCations().length }}.
              Найдено справочных записей:
              {{ filteredSpecialCationSpecies().length + filteredFormalOxidationStates().length + (showPhosphoniumReference() ? 1 : 0) + filteredSolidCompoundSpecies().length + filteredNeutralCompoundSpecies().length + filteredSolidPhaseReferences().length + filteredTrivialNameReferences().length + filteredAppearanceReferences().length }}
            </p>

            <div class="selected-header">
              <span class="selected-label">В таблице (столбцы)</span>
              @if (selectedCations().length > 0) {
                <button
                  type="button"
                  class="text-link-btn"
                  (click)="openConfirmAction('clear-cations')"
                >
                  Убрать все
                </button>
              }
            </div>

            @if (selectedCations().length === 0) {
              <div class="empty-list-box">Катионы не выбраны</div>
            } @else {
              @if (selectedCationSet().has('PH4')) {
                <p class="empty-filter-note" role="status">
                  В восстановленной конфигурации сохранён PH₄⁺ — справочный вид, не обычный
                  матричный катион. Он оставлен в текущей таблице для совместимости; найдите PH₄⁺
                  в справочных материалах для сведений об условиях его существования.
                </p>
              }
              <ul class="selected-list" aria-label="Выбранные катионы">
                @for (cation of selectedCations(); track cation.id; let idx = $index) {
                  <li class="selected-item">
                    <div class="selected-item-info">
                      <span class="selected-item-formula">
                        @for (part of cationTokens(cation).parts; track $index) {
                          <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                        }
                        <sup>{{ cationTokens(cation).chargeSup }}</sup>
                      </span>
                      <span class="selected-item-name">{{ cation.name }}</span>
                      @if (cation.isCustom) {
                        <span class="custom-tag">свой</span>
                      }
                    </div>
                    <div class="selected-item-actions">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveCation(idx, -1)"
                        [disabled]="idx === 0"
                        [attr.aria-label]="'Переместить ' + cation.name + ' левее'"
                        title="Переместить выше"
                      >
                        <mat-icon>arrow_upward</mat-icon>
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveCation(idx, 1)"
                        [disabled]="idx === selectedCations().length - 1"
                        [attr.aria-label]="'Переместить ' + cation.name + ' правее'"
                        title="Переместить ниже"
                      >
                        <mat-icon>arrow_downward</mat-icon>
                      </button>
                      @if (cation.isCustom) {
                        <button
                          type="button"
                          class="mini-icon-btn danger"
                          (click)="deleteCustomCation(cation.id)"
                          [attr.aria-label]="'Удалить пользовательский катион ' + cation.name"
                          title="Удалить из каталога"
                        >
                          <mat-icon>delete_outline</mat-icon>
                        </button>
                      }
                      <button
                        type="button"
                        class="mini-icon-btn danger"
                        (click)="removeCation(cation.id)"
                        [attr.aria-label]="'Удалить катион ' + cation.name"
                        title="Удалить из таблицы"
                      >
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </section>

          <!-- Anions Section -->
          <section class="rail-section" aria-labelledby="anions-heading">
            <div class="section-header">
              <h2 id="anions-heading" class="section-title">Анионы</h2>
              <div class="section-header-right">
                <button
                  type="button"
                  id="open-custom-anion-btn"
                  class="inline-add-btn"
                  (click)="openCustomAnionModal()"
                  title="Создать свой анион"
                >
                  <mat-icon>add_circle_outline</mat-icon>
                  <span>Свой анион</span>
                </button>
                <span class="section-count tabular-nums">{{ selectedAnions().length }}</span>
              </div>
            </div>

            <div class="search-row">
              <label class="sr-only" for="anion-search">Поиск аниона</label>
              <input
                id="anion-search"
                type="search"
                class="text-field"
                placeholder="Поиск: SO4, сульфат, Cl…"
                [value]="anionSearch()"
                (input)="onAnionSearch($event)"
              />
            </div>

            <div class="picker-row">
              <label class="sr-only" for="anion-select">Выбор аниона из каталога</label>
              <select
                id="anion-select"
                class="select-field"
                [value]="activeAnionPickerId()"
                (change)="onAnionPickerChange($event)"
              >
                @for (group of groupedAnions(); track group.category) {
                  <optgroup [label]="group.category">
                    @for (ion of group.items; track ion.id) {
                      <option
                        [value]="ion.id"
                        [selected]="ion.id === activeAnionPickerId()"
                        [disabled]="selectedAnionSet().has(ion.id)"
                      >
                        {{ ion.name }} ({{ ion.formula }}{{ formatChargeText(ion.charge) }})
                        @if (selectedAnionSet().has(ion.id)) {
                          — добавлен
                        }
                      </option>
                    }
                  </optgroup>
                }
              </select>
              <button
                type="button"
                class="icon-text-btn"
                (click)="addSelectedAnion()"
                [disabled]="!canAddSelectedAnion()"
                aria-label="Добавить выбранный анион"
              >
                <mat-icon>add</mat-icon>
                <span>Добавить</span>
              </button>
            </div>

            <div class="catalog-quick-grid" role="group" aria-label="Быстрое добавление анионов">
              @for (group of groupedAnions(); track group.category) {
                @for (ion of group.items; track ion.id) {
                  <button
                    type="button"
                    class="ion-catalog-btn"
                    [class.is-added]="selectedAnionSet().has(ion.id)"
                    [class.is-custom]="ion.isCustom"
                    [disabled]="selectedAnionSet().has(ion.id)"
                    (click)="addAnionById(ion.id)"
                    [attr.aria-label]="
                      selectedAnionSet().has(ion.id)
                        ? ion.name + ' уже в таблице'
                        : 'Добавить анион ' + ion.name
                    "
                    [title]="ion.name + '; ' + ion.category"
                  >
                    <span class="ion-formula">
                      @for (part of anionTokens(ion).parts; track $index) {
                        <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                      }
                      <sup>{{ anionTokens(ion).chargeSup }}</sup>
                    </span>
                  </button>
                }
              } @empty {
                <p class="empty-filter-note">Анионы по запросу не найдены.</p>
              }
            </div>

            <p id="anion-search-status" class="sr-only" aria-live="polite" aria-atomic="true">
              Найдено анионов: {{ filteredAnionCount() }}.
              Выбрано анионов для матрицы: {{ selectedAnions().length }}.
            </p>

            <div class="selected-header">
              <span class="selected-label">В таблице (строки)</span>
              @if (selectedAnions().length > 0) {
                <button
                  type="button"
                  class="text-link-btn"
                  (click)="openConfirmAction('clear-anions')"
                >
                  Убрать все
                </button>
              }
            </div>

            @if (selectedAnions().length === 0) {
              <div class="empty-list-box">Анионы не выбраны</div>
            } @else {
              <ul class="selected-list" aria-label="Выбранные анионы">
                @for (anion of selectedAnions(); track anion.id; let idx = $index) {
                  <li class="selected-item">
                    <div class="selected-item-info">
                      <span class="selected-item-formula">
                        @for (part of anionTokens(anion).parts; track $index) {
                          <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                        }
                        <sup>{{ anionTokens(anion).chargeSup }}</sup>
                      </span>
                      <span class="selected-item-name">{{ anion.name }}</span>
                      @if (anion.isCustom) {
                        <span class="custom-tag">свой</span>
                      }
                    </div>
                    <div class="selected-item-actions">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveAnion(idx, -1)"
                        [disabled]="idx === 0"
                        [attr.aria-label]="'Переместить ' + anion.name + ' выше'"
                        title="Переместить выше"
                      >
                        <mat-icon>arrow_upward</mat-icon>
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveAnion(idx, 1)"
                        [disabled]="idx === selectedAnions().length - 1"
                        [attr.aria-label]="'Переместить ' + anion.name + ' ниже'"
                        title="Переместить ниже"
                      >
                        <mat-icon>arrow_downward</mat-icon>
                      </button>
                      @if (anion.isCustom) {
                        <button
                          type="button"
                          class="mini-icon-btn danger"
                          (click)="deleteCustomAnion(anion.id)"
                          [attr.aria-label]="'Удалить пользовательский анион ' + anion.name"
                          title="Удалить из каталога"
                        >
                          <mat-icon>delete_outline</mat-icon>
                        </button>
                      }
                      <button
                        type="button"
                        class="mini-icon-btn danger"
                        (click)="removeAnion(anion.id)"
                        [attr.aria-label]="'Удалить анион ' + anion.name"
                        title="Удалить из таблицы"
                      >
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </section>

          <!-- Appearance, Themes, Font & Paper -->
          <section class="rail-section" aria-labelledby="appearance-heading">
            <div class="section-header">
              <h2 id="appearance-heading" class="section-title">Оформление и лист</h2>
            </div>

            <div class="theme-swatches" role="group" aria-label="Темы оформления">
              @for (item of themes; track item.id) {
                <button
                  type="button"
                  class="theme-chip"
                  [class.active]="theme() === item.id"
                  (click)="setTheme(item.id)"
                  [attr.aria-pressed]="theme() === item.id"
                  [title]="item.name"
                >
                  <span class="theme-dot" [style.background-color]="item.bg" [style.border-color]="item.lineStrong"></span>
                  <span class="theme-chip-name">{{ item.name }}</span>
                </button>
              }
            </div>

            <div class="control-row">
              <label for="font-select" class="control-label">Шрифт таблицы</label>
              <select
                id="font-select"
                class="select-field"
                [value]="fontId()"
                (change)="onFontChange($event)"
              >
                @for (opt of fontOptions; track opt.id) {
                  <option [value]="opt.id" [selected]="fontId() === opt.id">{{ opt.label }}</option>
                }
              </select>
            </div>

            <div class="control-row">
              <label for="table-font-size-select" class="control-label">Размер шрифта таблицы</label>
              <select
                id="table-font-size-select"
                class="select-field"
                [value]="tableFontSize()"
                (change)="onTableFontSizeChange($event)"
              >
                @for (sz of tableFontSizes; track sz) {
                  <option [value]="sz" [selected]="sz === tableFontSize()">
                    {{ sz }} pt@if (sz === defaultTableFontSize) { (по умолчанию)}
                  </option>
                }
              </select>
            </div>

            <div class="control-row">
              <label for="ui-radius-select" class="control-label">Скругление интерфейса</label>
              <select
                id="ui-radius-select"
                class="select-field"
                [value]="interfaceRadius()"
                (change)="onInterfaceRadiusChange($event)"
              >
                @for (px of interfaceRadiusOptions; track px) {
                  <option [value]="px" [selected]="px === interfaceRadius()">
                    {{ px }} px@if (px === defaultInterfaceRadius) { (по умолчанию)}
                  </option>
                }
              </select>
              <span class="font-size-hint">Не влияет на таблицу — только на элементы управления.</span>
            </div>

            <div class="control-row">
              <label for="paper-size-select" class="control-label">Формат листа</label>
              <select
                id="paper-size-select"
                class="select-field"
                [value]="paperSize()"
                (change)="onPaperSizeChange($event)"
              >
                <option value="A3" [selected]="paperSize() === 'A3'">A3 (297×420 мм)</option>
                <option value="A4" [selected]="paperSize() === 'A4'">A4 (210×297 мм)</option>
                <option value="A5" [selected]="paperSize() === 'A5'">A5 (148×210 мм)</option>
                <option value="B4" [selected]="paperSize() === 'B4'">B4 (250×353 мм)</option>
                <option value="B5" [selected]="paperSize() === 'B5'">B5 (176×250 мм)</option>
              </select>
            </div>

            <div class="control-row">
              <label for="paper-orientation-select" class="control-label">Ориентация</label>
              <select
                id="paper-orientation-select"
                class="select-field"
                [value]="orientation()"
                (change)="onOrientationChange($event)"
              >
                <option value="landscape" [selected]="orientation() === 'landscape'">Альбомная</option>
                <option value="portrait" [selected]="orientation() === 'portrait'">Книжная</option>
              </select>
            </div>

            <div class="control-row">
              <label for="density-select" class="control-label">Плотность сетки</label>
              <select
                id="density-select"
                class="select-field"
                [value]="densityMode()"
                (change)="onDensityChange($event)"
              >
                <option value="standard" [selected]="densityMode() === 'standard'">Классическая</option>
                <option value="compact" [selected]="densityMode() === 'compact'">Компактная</option>
                <option value="large" [selected]="densityMode() === 'large'">Крупная</option>
              </select>
            </div>
          </section>

          <!-- Legend proportions & status colors -->
          <section class="rail-section" aria-labelledby="thresholds-heading">
            <div class="section-header">
              <h2 id="thresholds-heading" class="section-title">Доли легенды и цвета статусов</h2>
              <button
                type="button"
                class="text-link-btn neutral"
                (click)="openConfirmAction('reset-thresholds')"
                title="Сбросить доли легенды к распределению 0.25 / 0.50 / 0.25; химическая классификация не меняется"
              >
                Сброс долей
              </button>
            </div>

            <p class="empty-filter-note" id="legend-proportions-help">
              Ползунки меняют только визуальные доли сегментов легенды Н / М / Р. Они не определяют
              растворимость, не пересчитывают статусы соединений и не изменяют химическую классификацию.
            </p>

            <div class="threshold-card">
              <div class="threshold-track" aria-hidden="true">
                <span
                  class="threshold-seg"
                  [style.width.%]="thresholds().insoluble * 100"
                  [style.background-color]="statusBackgrounds().N"
                  [style.color]="contrastInk(statusBackgrounds().N)"
                >Н</span>
                <span
                  class="threshold-seg"
                  [style.width.%]="(thresholds().soluble - thresholds().insoluble) * 100"
                  [style.background-color]="statusBackgrounds().M"
                  [style.color]="contrastInk(statusBackgrounds().M)"
                >М</span>
                <span
                  class="threshold-seg"
                  [style.width.%]="(1 - thresholds().soluble) * 100"
                  [style.background-color]="statusBackgrounds().P"
                  [style.color]="contrastInk(statusBackgrounds().P)"
                >Р</span>
              </div>

              <div class="slider-line">
                <div class="slider-head">
                  <label for="threshold-insoluble">Доля сегмента «Н»</label>
                  @if (editingThresholdField() === 'insoluble') {
                    <input
                      id="threshold-insoluble-manual"
                      type="text"
                      inputmode="decimal"
                      class="threshold-manual-input tabular-nums"
                      [formControl]="thresholdManualControl"
                      aria-label="Ручной ввод доли сегмента Н в легенде; химическая классификация не меняется"
                      (blur)="commitThresholdManual('insoluble')"
                      (keydown.enter)="$event.preventDefault(); commitThresholdManual('insoluble')"
                      (keydown.escape)="$event.stopPropagation(); $event.preventDefault(); cancelThresholdManual()"
                    />
                  } @else {
                    <button
                      id="threshold-insoluble-btn"
                      type="button"
                      class="threshold-value-btn tabular-nums"
                      (click)="startThresholdManual('insoluble')"
                      title="Изменить долю сегмента Н в легенде; на химическую классификацию не влияет"
                      aria-label="Доля сегмента Н в легенде: нажмите для ручного ввода; химическая классификация не меняется"
                    >
                      {{ thresholds().insoluble.toFixed(2) }}
                    </button>
                  }
                </div>
                <input
                  id="threshold-insoluble"
                  type="range"
                  class="range-input"
                  aria-describedby="legend-proportions-help"
                  aria-label="Доля сегмента Н в визуальной легенде; не влияет на химическую классификацию"
                  min="0"
                  max="0.98"
                  step="0.01"
                  [value]="thresholds().insoluble"
                  (input)="onInsolubleThresholdInput($event)"
                />
              </div>

              <div class="slider-line">
                <div class="slider-head">
                  <label for="threshold-soluble">Суммарная доля сегментов «Н + М»</label>
                  @if (editingThresholdField() === 'soluble') {
                    <input
                      id="threshold-soluble-manual"
                      type="text"
                      inputmode="decimal"
                      class="threshold-manual-input tabular-nums"
                      [formControl]="thresholdManualControl"
                      aria-label="Ручной ввод суммарной доли сегментов Н и М в легенде; химическая классификация не меняется"
                      (blur)="commitThresholdManual('soluble')"
                      (keydown.enter)="$event.preventDefault(); commitThresholdManual('soluble')"
                      (keydown.escape)="$event.stopPropagation(); $event.preventDefault(); cancelThresholdManual()"
                    />
                  } @else {
                    <button
                      id="threshold-soluble-btn"
                      type="button"
                      class="threshold-value-btn tabular-nums"
                      (click)="startThresholdManual('soluble')"
                      title="Изменить суммарную долю сегментов Н и М в легенде; на химическую классификацию не влияет"
                      aria-label="Суммарная доля сегментов Н и М в легенде: нажмите для ручного ввода; химическая классификация не меняется"
                    >
                      {{ thresholds().soluble.toFixed(2) }}
                    </button>
                  }
                </div>
                <input
                  id="threshold-soluble"
                  type="range"
                  class="range-input"
                  aria-describedby="legend-proportions-help"
                  aria-label="Суммарная доля сегментов Н и М в визуальной легенде; не влияет на химическую классификацию"
                  min="0.02"
                  max="1"
                  step="0.01"
                  [value]="thresholds().soluble"
                  (input)="onSolubleThresholdInput($event)"
                />
              </div>
            </div>

            <div class="selected-header">
              <span class="selected-label">Цвета статусов</span>
              <button
                type="button"
                class="text-link-btn neutral"
                (click)="resetStatusColors()"
              >
                Сбросить цвета
              </button>
            </div>

            <div class="status-colors-grid">
              @for (item of statusPickerItems; track item.status) {
                <label class="status-color-item" [title]="item.title">
                  <span>{{ item.shortLabel }}</span>
                  <input
                    [id]="'status-color-' + item.status"
                    type="color"
                    class="status-color-input"
                    [value]="statusBackgrounds()[item.status]"
                    (input)="onStatusColorChange(item.status, $event)"
                    [attr.aria-label]="item.title"
                  />
                </label>
              }
            </div>
          </section>

          <!-- Display Settings Section -->
          <section class="rail-section" aria-labelledby="view-heading">
            <div class="section-header">
              <h2 id="view-heading" class="section-title">Отображение</h2>
            </div>

            <label class="checkbox-row">
              <input
                type="checkbox"
                [checked]="showFormulas()"
                (change)="onToggleFormulas($event)"
              />
              <span>Показывать формулы соединений</span>
            </label>

            <label class="checkbox-row">
              <input
                type="checkbox"
                [checked]="showSolubilityColors()"
                (change)="onToggleSolubilityColors($event)"
              />
              <span>Цвета растворимости (Р / М / Н / — / ?)</span>
            </label>

            <label class="checkbox-row">
              <input
                type="checkbox"
                [checked]="showPrecipitateColors()"
                (change)="onTogglePrecipitateColors($event)"
              />
              <span>Цвета водных растворов и осадков</span>
            </label>

            <label class="checkbox-row">
              <input
                type="checkbox"
                [checked]="showActivitySeries()"
                (change)="onToggleActivitySeries($event)"
              />
              <span>Ряд активности металлов</span>
            </label>

            <label class="checkbox-row" [class.is-disabled]="!showActivitySeries()">
              <input
                type="checkbox"
                [checked]="showActivityIntervals()"
                [disabled]="!showActivitySeries()"
                (change)="onToggleActivityIntervals($event)"
              />
              <span>Интервалы на ряду напряжений</span>
            </label>
          </section>

          <!-- Activity Series & Interval Editor -->
          <section class="rail-section" aria-labelledby="activity-editor-heading">
            <div class="section-header">
              <h2 id="activity-editor-heading" class="section-title">Ряд и интервалы</h2>
              <button
                type="button"
                class="text-link-btn neutral"
                (click)="openConfirmAction('reset-activity')"
              >
                Сбросить
              </button>
            </div>

            <div class="picker-row">
              <label class="sr-only" for="activity-metal-add">Добавить металл в ряд активности</label>
              <select
                id="activity-metal-add"
                class="select-field"
                [formControl]="availableMetalControl"
                (change)="onAvailableMetalChange($event)"
              >
                @if (availableActivityMetals().length === 0) {
                  <option value="" disabled>Все 27 металлов уже в ряду</option>
                }
                @for (m of allActivityMetals; track m.id) {
                  <option
                    [value]="m.id"
                    [disabled]="activeActivityMetalSet().has(m.id)"
                  >
                    {{ m.symbol }} — {{ m.name }}@if (activeActivityMetalSet().has(m.id)) { (в ряду)}
                  </option>
                }
              </select>
              <button
                type="button"
                class="icon-text-btn"
                (click)="addActivityMetal()"
                [disabled]="!activeAvailableMetalId()"
                [title]="
                  activeAvailableMetalId()
                    ? 'Добавить выбранный металл в конец ряда'
                    : 'Все металлы уже в ряду; уберите лишний ниже, чтобы добавить снова'
                "
              >
                <mat-icon>add</mat-icon>
                <span>В ряд</span>
              </button>
            </div>

            @if (activitySeries().length === 0) {
              <div class="empty-list-box">Ряд напряжений пуст</div>
            } @else {
              <div class="activity-metal-list" aria-label="Порядок металлов в ряду">
                @for (metal of activitySeries(); track metal.id; let idx = $index) {
                  <div class="activity-metal-row">
                    <span>
                      <strong>{{ metal.symbol }}</strong>; {{ metal.name }}
                    </span>
                    <div class="selected-item-actions">
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveActivityMetal(idx, -1)"
                        [disabled]="idx === 0"
                        [attr.aria-label]="'Сдвинуть ' + metal.symbol + ' влево'"
                        title="Влево"
                      >
                        <mat-icon>chevron_left</mat-icon>
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn"
                        (click)="moveActivityMetal(idx, 1)"
                        [disabled]="idx === activitySeries().length - 1"
                        [attr.aria-label]="'Сдвинуть ' + metal.symbol + ' вправо'"
                        title="Вправо"
                      >
                        <mat-icon>chevron_right</mat-icon>
                      </button>
                      <button
                        type="button"
                        class="mini-icon-btn danger"
                        (click)="removeActivityMetal(metal.id)"
                        [attr.aria-label]="'Убрать ' + metal.symbol + ' из ряда'"
                        title="Убрать из ряда"
                      >
                        <mat-icon>close</mat-icon>
                      </button>
                    </div>
                  </div>
                }
              </div>
            }

            <div class="selected-header">
              <span class="selected-label">Интервалы (рамки)</span>
              <button
                type="button"
                class="inline-add-btn"
                (click)="addCustomActivityRule()"
              >
                <mat-icon>add_circle_outline</mat-icon>
                <span>Добавить рамку</span>
              </button>
            </div>

            <div class="picker-row">
              <label class="sr-only" for="activity-rule-picker">Выбор интервала</label>
              <select
                id="activity-rule-picker"
                class="select-field"
                [formControl]="rulePickerControl"
                (change)="onSelectRule($event)"
              >
                @for (rule of activityRules(); track rule.id) {
                  <option [value]="rule.id">
                    [Ур. {{ rule.level }}] {{ rule.label }}
                  </option>
                } @empty {
                  <option value="">Нет рамок</option>
                }
              </select>
            </div>

            @if (selectedRule(); as editingRule) {
              <form class="activity-rule-box" [formGroup]="ruleEditorForm" (ngSubmit)="saveRuleEdits()">
                <label class="rule-field-label">
                  <span>Название правила</span>
                  <input
                    id="rule-label-input"
                    type="text"
                    class="text-field"
                    formControlName="label"
                  />
                </label>

                <label class="rule-field-label">
                  <span>Подпись на полосе</span>
                  <input
                    id="rule-short-label-input"
                    type="text"
                    class="text-field"
                    formControlName="shortLabel"
                  />
                </label>

                <div class="control-row">
                  <label class="control-label" for="rule-level-input">
                    Уровень (1–{{ maxRuleLevel() }})
                  </label>
                  <div class="level-stepper">
                    <button
                      type="button"
                      id="rule-level-dec-btn"
                      class="mini-icon-btn"
                      (click)="stepRuleLevel(-1)"
                      [disabled]="ruleLevelDraft() <= 1"
                      aria-label="Уменьшить номер уровня (выше)"
                      title="Уровень выше"
                    >
                      <mat-icon>arrow_upward</mat-icon>
                    </button>
                    <input
                      id="rule-level-input"
                      type="number"
                      class="level-number-input tabular-nums"
                      min="1"
                      [max]="maxRuleLevel()"
                      step="1"
                      formControlName="level"
                    />
                    <button
                      type="button"
                      id="rule-level-inc-btn"
                      class="mini-icon-btn"
                      (click)="stepRuleLevel(1)"
                      [disabled]="ruleLevelDraft() >= maxRuleLevel()"
                      aria-label="Увеличить номер уровня (ниже)"
                      title="Уровень ниже"
                    >
                      <mat-icon>arrow_downward</mat-icon>
                    </button>
                  </div>
                </div>

                <div class="control-row">
                  <label class="control-label" for="rule-font-size-select">Размер шрифта подписи</label>
                  <select
                    id="rule-font-size-select"
                    class="select-field"
                    formControlName="fontSize"
                    (change)="onRuleFontSizeSelect()"
                  >
                    @if (isCustomRuleFontSize()) {
                      <option [ngValue]="ruleFontSizeDraft()">
                        {{ ruleFontSizeDraft() }} px (текущее)
                      </option>
                    }
                    @for (sz of activityLabelFontSizes; track sz) {
                      <option [ngValue]="sz">
                        {{ sz }} px@if (sz === 9.5) { (по умолчанию)}
                      </option>
                    }
                  </select>
                </div>

                <div class="control-row">
                  <label class="control-label" for="rule-color-input">Цвет рамки</label>
                  <input
                    id="rule-color-input"
                    type="color"
                    class="status-color-input"
                    formControlName="color"
                  />
                </div>

                <div class="rule-field-label">
                  <span>Металлы интервала</span>
                  <div class="metal-toggle-grid" role="group" aria-label="Выбор металлов интервала">
                    @for (m of activitySeries(); track m.id) {
                      <button
                        type="button"
                        class="metal-toggle-chip"
                        [class.selected]="ruleMembersDraftSet().has(m.id)"
                        (click)="toggleRuleMember(m.id)"
                      >
                        {{ m.symbol }}
                      </button>
                    }
                  </div>
                </div>

                <label class="rule-field-label">
                  <span>Пояснение (подсказка)</span>
                  <input
                    id="rule-note-input"
                    type="text"
                    class="text-field"
                    formControlName="note"
                  />
                </label>

                <div class="rule-actions-row">
                  <button type="submit" class="icon-text-btn" [disabled]="ruleEditorForm.invalid">
                    <mat-icon>check</mat-icon>
                    <span>Применить</span>
                  </button>
                  <button
                    type="button"
                    class="action-btn danger-outline"
                    (click)="deleteSelectedRule(editingRule.id)"
                  >
                    <mat-icon>delete</mat-icon>
                    <span>Удалить рамку</span>
                  </button>
                </div>
              </form>
            }
          </section>
        </aside>

        <main class="table-stage">
          <div
            class="sheet-card"
            [class.is-contrast-sheet]="theme() === 'contrast'"
            [style.--sheet-font]="currentFont().css"
            [style.--sheet-font-pt]="tableFontSize()"
            [style.--sheet-font-scale]="tableFontSize() / defaultTableFontSize"
          >
            <div class="sheet-header">
              <div>
                <h1 class="sheet-title">Растворимость кислот, солей и оснований в воде</h1>
                <p class="sheet-meta tabular-nums">
                  <span>Катионов: {{ selectedCations().length }};</span>
                  <span>Анионов: {{ selectedAnions().length }};</span>
                  <span>Соединений: {{ selectedCations().length * selectedAnions().length }}</span>
                  <span class="paper-badge">
                    {{ paperSize() }}; {{ orientation() === 'landscape' ? 'альбомная' : 'книжная' }}
                  </span>
                  @if (isCustomThresholdActive()) {
                    <span class="paper-badge">
                      Доли легенды: {{ thresholds().insoluble.toFixed(2) }} / {{ thresholds().soluble.toFixed(2) }}
                    </span>
                  }
                </p>
              </div>
              @if (inspectedCell(); as detail) {
                <div class="inspector-inline print-hide" role="region" aria-label="Карточка соединения">
                  <div class="inspector-main">
                    <div class="inspector-formula-row">
                      <div class="inspector-formula">
                        @if (detail.formula.isValid) {
                          @for (token of detail.formula.tokens; track $index) {
                            <span>{{ token.text }}@if (token.sub) {<sub>{{ token.sub }}</sub>}</span>
                          }
                        } @else {
                          <span>—</span>
                        }
                      </div>
                      @if (detail.solubility.systematicName && detail.solubility.systematicName !== '—') {
                        <span class="inspector-nomenclature">{{ detail.solubility.systematicName }}</span>
                      }
                    </div>
                    <div class="inspector-ions">
                      <span>
                        @for (part of cationTokens(detail.cation).parts; track $index) {
                          <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                        }
                        <sup>{{ cationTokens(detail.cation).chargeSup }}</sup>
                        <span> + </span>
                        @for (part of anionTokens(detail.anion).parts; track $index) {
                          <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                        }
                        <sup>{{ anionTokens(detail.anion).chargeSup }}</sup>;
                      </span>
                      <span>{{ detail.cation.name }} ({{ detail.cation.oxidationState }});</span>
                      <span>{{ detail.anion.name }}</span>
                    </div>
                    @if (!detail.formula.isValid && detail.formula.error) {
                      <div class="inspector-context">{{ detail.formula.error }}</div>
                    }
                    <div class="inspector-math tabular-nums">
                      @if (detail.formula.isValid) {
                        <span>
                          НОД({{ detail.cation.charge }}, {{ -detail.anion.charge }}) = {{ detail.formula.gcdValue }}
                          → соотношение {{ detail.formula.cationCount }} : {{ detail.formula.anionCount }};
                        </span>
                      }
                      <strong>
                        {{
                          detail.solubility.mark === '—'
                            ? '— ' + detail.solubility.label
                            : (detail.solubility.mark ? detail.solubility.mark + ' — ' : '') + detail.solubility.label
                        }}
                      </strong>
                      @if (detail.solubility.status === 'U' && detail.solubility.description) {
                        <span>{{ detail.solubility.description }}</span>
                      }
                      @if (
                        (detail.solubility.status === 'P' ||
                          detail.solubility.status === 'M' ||
                          detail.solubility.status === 'N') &&
                        detail.solubility.concreteSolubility
                      ) {
                        <span>({{ detail.solubility.concreteSolubility }})</span>
                      }
                      @if (
                        detail.solubility.status === 'P' ||
                        detail.solubility.status === 'M' ||
                        detail.solubility.status === 'N'
                      ) {
                        <span>— {{ detail.solubility.description }}</span>
                      }
                      @if (detail.solubility.referenceArticle && detail.solubility.referenceArticle !== '—') {
                        <span class="inspector-ref-inline">
                          Статья:
                          @if (detail.solubility.referenceUrl) {
                            <a
                              class="inspector-ref-link"
                              [href]="detail.solubility.referenceUrl"
                              target="_blank"
                              rel="noopener noreferrer"
                              [title]="detail.solubility.referenceCitation"
                            >{{ detail.solubility.referenceArticle }}</a>
                          } @else {
                            <span [title]="detail.solubility.referenceCitation">{{ detail.solubility.referenceArticle }}</span>
                          }
                        </span>
                      }
                    </div>
                    @if (detail.solubility.trivialName) {
                      <div class="inspector-trivial">
                        <span>
                          Тривиальное название:
                          <strong>{{ detail.solubility.trivialName }}</strong>
                          @if (detail.solubility.trivialNameIsCustom) {
                            (пользовательское)
                          }
                        </span>
                      </div>
                    }
                    <div class="inspector-source">
                      <span>Источник: {{ detail.solubility.source }}</span>
                      @if (detail.solubility.solutionAppearanceNote) {
                        <span class="inspector-precipitate">
                          @if (detail.solubility.solutionColor) {
                            <span class="swatch-inline" [style.background-color]="detail.solubility.solutionColor"></span>
                          }
                          <span>{{ detail.solubility.solutionAppearanceNote }}</span>
                        </span>
                      }
                      @if (detail.solubility.precipitateNote) {
                        <span class="inspector-precipitate">
                          @if (detail.solubility.precipitateColor) {
                            <span class="swatch-inline" [style.background-color]="detail.solubility.precipitateColor"></span>
                          }
                          <span>{{ detail.solubility.precipitateNote }}</span>
                        </span>
                      } @else if (detail.hasOverride && detail.solubility.precipitateColor) {
                        <span class="inspector-precipitate">
                          <span class="swatch-inline" [style.background-color]="detail.solubility.precipitateColor"></span>
                          <span>Пользовательский цвет</span>
                        </span>
                      }
                      @if (detail.solubility.productFormula) {
                        <span>Продукт разложения / осадка: <strong>{{ detail.solubility.productFormula }}</strong></span>
                      }
                      @if (detail.solubility.decompositionConditions) {
                        <span>Условия: {{ detail.solubility.decompositionConditions }}</span>
                      }
                    </div>
                  </div>
                  <div class="inspector-actions">
                    <button
                      type="button"
                      class="action-btn"
                      (click)="openCellEditor(detail.cation.id, detail.anion.id)"
                    >
                      <mat-icon>edit</mat-icon>
                      <span>Редактировать ячейку</span>
                    </button>
                    @if (detail.hasOverride) {
                      <button
                        type="button"
                        class="action-btn danger-outline"
                        (click)="resetCellOverride(detail.cation.id, detail.anion.id)"
                      >
                        <mat-icon>restart_alt</mat-icon>
                        <span>Сбросить</span>
                      </button>
                    }
                    <button
                      type="button"
                      class="mini-icon-btn"
                      (click)="closeInspector()"
                      aria-label="Закрыть карточку соединения"
                    >
                      <mat-icon>close</mat-icon>
                    </button>
                  </div>
                </div>
              }
            </div>

            @if (!hasMatrix()) {
              <div class="empty-state" role="status">
                <mat-icon class="empty-icon">science</mat-icon>
                <h2 class="empty-title">Таблица пока пуста</h2>
                <p class="empty-text">
                  @if (selectedCations().length === 0 && selectedAnions().length === 0) {
                    Выберите хотя бы один катион и один анион в панели конструктора или загрузите готовый набор.
                  } @else if (selectedCations().length === 0) {
                    Выбраны анионы ({{ selectedAnions().length }}), добавьте хотя бы один катион для построения пересечений.
                  } @else {
                    Выбраны катионы ({{ selectedCations().length }}), добавьте хотя бы один анион для построения пересечений.
                  }
                </p>
                <div class="empty-actions">
                  <button type="button" class="action-btn primary" (click)="applyFipiPreset()">
                    <mat-icon>grid_on</mat-icon>
                    <span>Загрузить таблицу ФИПИ (новая)</span>
                  </button>
                  <button type="button" class="action-btn" (click)="applyLegacyFipiPreset()">
                    <mat-icon>grid_on</mat-icon>
                    <span>Загрузить таблицу ФИПИ</span>
                  </button>
                  <button type="button" class="action-btn" (click)="applyOxidationPreset()">
                    <mat-icon>layers</mat-icon>
                    <span>Степени окисления</span>
                  </button>
                </div>
              </div>
            } @else {
              <div class="table-scroll" tabindex="0" aria-label="Прокручиваемая матрица растворимости">
                <table
                  class="solubility-matrix"
                  [class.density-compact]="densityMode() === 'compact'"
                  [class.density-large]="densityMode() === 'large'"
                  [class.no-formulas]="!showFormulas()"
                >
                  <caption class="sr-only">
                    Матрица растворимости. Столбцы — катионы ({{ cationColumns().length }}), строки — анионы
                    ({{ matrixRows().length }}). Каждая ячейка содержит формулу соединения и качественный статус.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" class="corner-cell">
                        <span class="corner-top">Катионы →</span>
                        <span class="corner-bottom">Анионы ↓</span>
                      </th>
                      @for (col of cationColumns(); track col.cation.id) {
                        <th
                          scope="col"
                          class="col-header"
                          [class.is-axis-hover]="hoveredColId() === col.cation.id"
                          [attr.aria-label]="'Катион: ' + col.cation.name + ', степень окисления ' + col.cation.oxidationState"
                          [title]="col.cation.name + '; степень окисления ' + col.cation.oxidationState"
                        >
                          <span class="header-ion">
                            @for (part of col.tokens.parts; track $index) {
                              <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                            }
                            <sup>{{ col.tokens.chargeSup }}</sup>
                          </span>
                        </th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (row of matrixRows(); track row.anion.id) {
                      <tr>
                        <th
                          scope="row"
                          class="row-header"
                          [class.is-axis-hover]="hoveredRowId() === row.anion.id"
                          [attr.aria-label]="'Анион: ' + row.anion.name + ', ' + row.anion.category"
                          [title]="row.anion.name + '; ' + row.anion.category"
                        >
                          <span class="header-ion">
                            @for (part of row.anionTokens.parts; track $index) {
                              <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                            }
                            <sup>{{ row.anionTokens.chargeSup }}</sup>
                          </span>
                        </th>
                        @for (cell of row.cells; track cell.key) {
                          <td
                            class="matrix-cell"
                            [class.status-p]="cell.solubility.status === 'P'"
                            [class.status-m]="cell.solubility.status === 'M'"
                            [class.status-n]="cell.solubility.status === 'N'"
                            [class.status-r]="cell.solubility.status === 'R'"
                            [class.status-u]="cell.solubility.status === 'U'"
                            [class.status-w]="cell.solubility.status === 'W'"
                            [class.hide-solubility-colors]="!showSolubilityColors()"
                            [class.is-crosshair]="
                              hoveredRowId() === cell.anion.id || hoveredColId() === cell.cation.id
                            "
                            [class.is-inspected]="
                              inspectedKey()?.cationId === cell.cation.id &&
                              inspectedKey()?.anionId === cell.anion.id
                            "
                            [class.is-overridden]="cell.hasOverride"
                            [style.background-color]="cell.bgColor"
                            [style.color]="cell.textColor"
                          >
                            <button
                              type="button"
                              class="cell-trigger"
                              (click)="inspectCell(cell.cation.id, cell.anion.id)"
                              (dblclick)="openCellEditor(cell.cation.id, cell.anion.id)"
                              (mouseenter)="setHoveredCell(cell.cation.id, cell.anion.id)"
                              (mouseleave)="clearHoveredCell()"
                              (focus)="setHoveredCell(cell.cation.id, cell.anion.id)"
                              (blur)="clearHoveredCell()"
                              [attr.aria-label]="buildCellContextText(cell)"
                              [attr.aria-pressed]="
                                inspectedKey()?.cationId === cell.cation.id &&
                                inspectedKey()?.anionId === cell.anion.id
                              "
                              [title]="buildCellContextText(cell)"
                            >
                              @if (cell.hasOverride) {
                                <span class="cell-override-dot" aria-hidden="true"></span>
                              }
                              @if (showPrecipitateColors() && cell.solubility.solutionColor) {
                                <span
                                  class="cell-solution-color-dot"
                                  [style.background-color]="cell.solubility.solutionColor"
                                  [attr.title]="cell.solubility.solutionAppearanceNote"
                                  aria-hidden="true"
                                ></span>
                              }
                              <span class="cell-mark">{{ cell.solubility.mark }}</span>
                              @if (showFormulas() && cell.solubility.status !== 'W') {
                                <span class="cell-formula">
                                  @if (cell.formula.isValid) {
                                    @for (token of cell.formula.tokens; track $index) {
                                      <span>{{ token.text }}@if (token.sub) {<sub>{{ token.sub }}</sub>}</span>
                                    }
                                  } @else {
                                    <span>—</span>
                                  }
                                </span>
                              }
                            </button>
                          </td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            <!-- Legend -->
            <footer
              class="legend-bar"
              [class.legend-contrast]="theme() === 'contrast'"
              aria-label="Обозначения растворимости"
            >
              @if (theme() === 'contrast') {
                <div class="legend-contrast-grid">
                  <span class="legend-contrast-item">
                    <span class="legend-box status-p" [style.background-color]="legendBg('P')" [style.color]="legendInk('P')">Р</span>
                    <span>растворяется (&gt; 1 г на 100 г H₂O);</span>
                  </span>
                  <span class="legend-contrast-item">
                    <span class="legend-box status-m" [style.background-color]="legendBg('M')" [style.color]="legendInk('M')">М</span>
                    <span>мало растворяется (от 0,1 г до 1 г на 100 г H₂O)</span>
                  </span>
                  <span class="legend-contrast-item">
                    <span class="legend-box status-n" [style.background-color]="legendBg('N')" [style.color]="legendInk('N')">Н</span>
                    <span>не растворяется (&lt; 0,1 г / 100 г H₂O)</span>
                  </span>
                  <span class="legend-contrast-item">
                    <span class="legend-box status-r" [style.background-color]="legendBg('R')" [style.color]="legendInk('R')">—</span>
                    <span>не выделяется из водного раствора / не существует</span>
                  </span>
                  @if (hasUnknownCells()) {
                    <span class="legend-contrast-item legend-contrast-wide">
                      <span class="legend-box status-u" [style.background-color]="legendBg('U')" [style.color]="legendInk('U')">?</span>
                      <span>нет достоверных сведений о существовании соединений</span>
                    </span>
                  }
                </div>
              } @else {
                <div class="legend-item">
                  <span class="legend-box status-p" [style.background-color]="legendBg('P')" [style.color]="legendInk('P')">Р</span>
                  <span>растворимо (&gt; 1 г / 100 г H₂O)</span>
                </div>
                <div class="legend-item">
                  <span class="legend-box status-m" [style.background-color]="legendBg('M')" [style.color]="legendInk('M')">М</span>
                  <span>малорастворимо (0,1–1 г / 100 г H₂O)</span>
                </div>
                <div class="legend-item">
                  <span class="legend-box status-n" [style.background-color]="legendBg('N')" [style.color]="legendInk('N')">Н</span>
                  <span>нерастворимо (&lt; 0,1 г / 100 г H₂O)</span>
                </div>
                <div class="legend-item">
                  <span class="legend-box status-r" [style.background-color]="legendBg('R')" [style.color]="legendInk('R')">—</span>
                  <span>не выделяется из водного раствора / не существует</span>
                </div>
                @if (hasUnknownCells()) {
                  <div class="legend-item">
                    <span class="legend-box status-u" [style.background-color]="legendBg('U')" [style.color]="legendInk('U')">?</span>
                    <span>нет достоверных сведений</span>
                  </div>
                }
              }
            </footer>

            @if (showActivitySeries()) {
              <section class="activity-strip" aria-label="Ряд активности металлов / Электрохимический ряд напряжений">
                <h2 class="activity-title">РЯД АКТИВНОСТИ МЕТАЛЛОВ / ЭЛЕКТРОХИМИЧЕСКИЙ РЯД НАПРЯЖЕНИЙ</h2>
                <div class="activity-scroll-wrap">
                  <div class="activity-row" [style.--metal-count]="activitySeries().length || 1">
                    @for (metal of activitySeries(); track metal.id) {
                      <div
                        class="activity-metal"
                        [class.is-hydrogen]="metal.isHydrogen"
                        [title]="metal.name"
                      >
                        {{ metal.symbol }}
                      </div>
                    }
                  </div>

                  <div class="activity-direction" [style.--metal-count]="activitySeries().length || 1">
                    <div class="activity-arrow" aria-hidden="true"></div>
                    <span>активность металлов уменьшается</span>
                  </div>

                  @if (showActivityIntervals() && activityLanes().length > 0) {
                    <div
                      class="activity-intervals"
                      [style.--metal-count]="activitySeries().length || 1"
                      aria-label="Интервалы на электрохимическом ряду напряжений"
                    >
                      @for (lane of activityLanes(); track lane.id) {
                        <div
                          class="activity-interval-lane"
                          [style.--metal-count]="activitySeries().length || 1"
                        >
                          @for (span of lane.spans; track span.id) {
                            <div
                              class="activity-interval-bar"
                              [style.grid-column]="span.startCol + ' / ' + span.endCol"
                              [style.background-color]="intervalTint(span.color)"
                              [style.border-color]="span.color"
                              [style.--interval-font-px]="span.fontSize"
                              [style.font-size.px]="span.fontSize"
                              [title]="span.label + ' (' + span.membersLabel + '): ' + span.note"
                            >
                              <span class="interval-text">{{ span.shortLabel }}</span>
                            </div>
                          }
                        </div>
                      }
                    </div>
                  }
                </div>
              </section>
            }
          </div>

          <details class="reference-area print-hide" (toggle)="onReferenceAreaToggle($event)">
            <summary class="reference-area-summary">
              <strong>Справочные материалы</strong>
              <span>Частицы, соединения, твёрдые фазы, тривиальные названия и окраска веществ</span>
            </summary>
            @if (referenceAreaOpen()) {
            <div class="reference-area-content">
                @if (
                  filteredSpecialCationSpecies().length > 0 ||
                  filteredFormalOxidationStates().length > 0 ||
                  showPhosphoniumReference()
                ) {
                  <section class="cation-reference-section" aria-labelledby="cation-reference-heading">
                    <h3 id="cation-reference-heading" class="selected-label">Справочные катионные частицы</h3>
                    <p class="empty-filter-note">
                      Комплексные B/Si-частицы и формальные степени окисления ниже доступны только для
                      справки: они не являются строками матрицы и не участвуют в генерации солей.
                      PH₄⁺ остаётся отдельным кислотно-зависимым видом каталога: для него описаны только
                      PH₄Cl и PH₄I, твёрдые соли которых разлагаются в воде; количественная модель
                      распределения PH₄⁺ по pH пока не установлена.
                    </p>
                    @for (species of filteredSpecialCationSpecies(); track species.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ species.displayFormula }} — {{ species.name }}</strong>
                          <span>
                            Центральный элемент: {{ species.centralElement }};
                            степень окисления центрального атома: {{ species.centralAtomOxidationState }};
                            полный заряд частицы: {{ formatChargeText(species.charge) }}
                          </span>
                          <span>Лиганды / координация: {{ species.ligandArchitecture }}</span>
                          <span>Фаза: {{ species.phase }}</span>
                          <span>Среда: {{ species.medium }}</span>
                          <span>Условия: {{ species.conditions }}</span>
                          <span>
                            <strong>Ограничение:</strong>
                            @if (species.centralElement === 'B') {
                              только указанная архитектура [B(DMAP)₄]³⁺ с четырьмя DMAP-лигандами;
                              это не свободный B³⁺ и не общий водный катион бора.
                            } @else if (species.centralElement === 'Si') {
                              только [Mes₃Si]⁺ в неводной среде; это не свободный Si⁴⁺ и не частица водной матрицы.
                            } @else if (species.centralElement === 'O') {
                              справочная запись гидратированного протона; не отдельная строка матрицы.
                            } @else {
                              специальная частица с указанной координацией; не отдельная строка матрицы.
                            }
                            В матрицу не добавляется.
                          </span>
                          <a
                            [href]="species.sourceUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            [attr.aria-label]="'Основной источник для ' + species.name + ' (открывается в новой вкладке)'"
                          >
                            Основной источник: {{ species.sourceUrl }} (открывается в новой вкладке)
                          </a>
                          @if (species.supportingSourceUrl) {
                            <a
                              [href]="species.supportingSourceUrl"
                              target="_blank"
                              rel="noopener noreferrer"
                              [attr.aria-label]="'Дополнительный источник для ' + species.name + ' (открывается в новой вкладке)'"
                            >
                              Дополнительный источник для {{ species.name }} (открывается в новой вкладке)
                            </a>
                          }
                        </div>
                      </article>
                    }

                    @for (state of filteredFormalOxidationStates(); track state.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ state.name }} — формальная степень окисления {{ state.oxidationState }}</strong>
                          <span>Элемент: {{ state.symbol }}. Это справочная запись степени окисления и водной специации, а не свободный одноатомный катион.</span>
                          <span>Водная специация: {{ state.aqueousSpeciation }}</span>
                          <a
                            [href]="state.sourceUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            [attr.aria-label]="'Основной источник для ' + state.name + ' (открывается в новой вкладке)'"
                          >
                            Основной источник: {{ state.sourceUrl }} (открывается в новой вкладке)
                          </a>
                        </div>
                      </article>
                    }

                    @if (showPhosphoniumReference()) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>PH₄⁺ — {{ phosphoniumReference?.name }}</strong>
                          <span>Центральный элемент: P; полный заряд частицы: +1; фаза: водный раствор; среда: кислые водные растворы.</span>
                          <span>Растворённый PH₃ протонируется и образует PH₄⁺. Это условная по среде сопряжённая кислота фосфина; PH₄⁺ не следует считать всегда разлагающимся.</span>
                          <span>PH₄⁺ — справочный вид, не обычный матричный катион.</span>
                          <span>Отдельные твёрдые соли PH₄Cl и PH₄I разлагаются в воде с выделением PH₃. Это свойство солей при контакте с водой, а не утверждение о безусловном распаде любой частицы PH₄⁺.</span>
                          @if (phosphoniumReference?.speciesContext?.sourceUrl; as sourceUrl) {
                            <a
                              [href]="sourceUrl"
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Источник по специации PH₄⁺ (открывается в новой вкладке)"
                            >
                              Основной источник: {{ sourceUrl }} (открывается в новой вкладке)
                            </a>
                          }
                        </div>
                      </article>
                    }
                  </section>
                }

                @if (filteredSolidCompoundSpecies().length + filteredNeutralCompoundSpecies().length + filteredSolidPhaseReferences().length > 0) {
                  <section class="cation-reference-section" aria-labelledby="compound-reference-heading">
                    <h3 id="compound-reference-heading" class="selected-label">Справочник соединений и твёрдых фаз</h3>
                    <p class="empty-filter-note">
                      Эти записи описывают самостоятельные твёрдые фазы, нейтральные молекулы и кристаллогидраты.
                      Они доступны только для поиска и чтения и не добавляются в матрицу ионных пар.
                    </p>
                    @for (species of filteredSolidCompoundSpecies(); track species.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ species.formula }} — {{ species.name }}</strong>
                          <span>Фаза: твёрдое вещество; класс: {{ species.classification }}</span>
                          <span>Поведение в воде: {{ species.aqueousBehavior }}</span>
                          <span>В матрицу ионных пар не включается.</span>
                          <a [href]="species.sourceUrl" target="_blank" rel="noopener noreferrer"
                            [attr.aria-label]="'Источник для ' + species.name + ' (открывается в новой вкладке)'">
                            Источник: {{ species.sourceUrl }} (открывается в новой вкладке)
                          </a>
                        </div>
                      </article>
                    }
                    @for (species of filteredNeutralCompoundSpecies(); track species.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ species.formula }} — {{ species.name }}</strong>
                          <span>Фаза: {{ species.phase === 'gas' ? 'газ' : 'жидкость' }}; нейтральная ковалентная молекула.</span>
                          <span>Поведение в воде: {{ species.aqueousBehavior }}</span>
                          @if (species.aqueousProducts) {
                            <span>Продукты взаимодействия с водой: {{ species.aqueousProducts }}</span>
                          }
                          <span>В матрицу ионных пар не включается.</span>
                          <a [href]="species.sourceUrl" target="_blank" rel="noopener noreferrer"
                            [attr.aria-label]="'Источник для ' + species.name + ' (открывается в новой вкладке)'">
                            Источник: {{ species.sourceUrl }} (открывается в новой вкладке)
                          </a>
                          @if (species.supportingSourceUrl) {
                            <a [href]="species.supportingSourceUrl" target="_blank" rel="noopener noreferrer"
                              [attr.aria-label]="'Дополнительный источник для ' + species.name + ' (открывается в новой вкладке)'">
                              Дополнительный источник (открывается в новой вкладке)
                            </a>
                          }
                        </div>
                      </article>
                    }
                    @for (phase of filteredSolidPhaseReferences(); track phase.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ phase.formula }} — {{ phase.name }}</strong>
                          <span>Безводная форма: {{ phase.parentAnhydrousFormula }}; вода кристаллизации: {{ phase.waterOfCrystallization }}</span>
                          <span>{{ phase.isAnhydrousMatrixForm ? 'Безводная форма совпадает с формулой матрицы.' : 'Отдельная гидратная фаза; не подменяет безводную формулу матрицы.' }}</span>
                          <span>Устойчивость и условия: {{ phase.stability }}</span>
                          <a [href]="phase.sourceUrl" target="_blank" rel="noopener noreferrer"
                            [attr.aria-label]="'Источник для ' + phase.name + ' (открывается в новой вкладке)'">
                            Источник: {{ phase.sourceUrl }} (открывается в новой вкладке)
                          </a>
                          @if (phase.supportingSourceUrl) {
                            <a [href]="phase.supportingSourceUrl" target="_blank" rel="noopener noreferrer"
                              [attr.aria-label]="'Дополнительный источник для ' + phase.name + ' (открывается в новой вкладке)'">
                              Дополнительный источник (открывается в новой вкладке)
                            </a>
                          }
                        </div>
                      </article>
                    }
                  </section>
                }
                @if (filteredTrivialNameReferences().length > 0) {
                  <section class="cation-reference-section" aria-labelledby="trivial-name-reference-heading">
                    <h3 id="trivial-name-reference-heading" class="selected-label">Тривиальные и распространённые названия</h3>
                    <p class="empty-filter-note">
                      Названия приведены как поисковые соответствия к формальным парам катион/анион.
                      Они не доказывают, что минеральное название, кристаллогидрат, раствор или техническая смесь
                      имеют ту же формулу и фазу, что и матричная пара. Такие различия отмечены в самой записи.
                    </p>
                    @for (entry of filteredTrivialNameReferences(); track entry.id) {
                      <article class="cation-reference-card">
                        <div class="cation-reference-card-info">
                          <strong>{{ entry.trivialName }}</strong>
                          <span>Формула матричной пары: {{ entry.formula }}</span>
                          <span>Ионная пара: {{ entry.cationName }} + {{ entry.anionName }}</span>
                        </div>
                      </article>
                    }
                  </section>
                }
                @if (filteredAppearanceReferences().length > 0) {
                  <section class="cation-reference-section" aria-labelledby="appearance-reference-heading">
                    <h3 id="appearance-reference-heading" class="selected-label">Окраска веществ, растворов и осадков</h3>
                    <p class="empty-filter-note">
                      Цвет указан для конкретной формы и среды. Цвет раствора, свежего осадка,
                      состарившегося осадка и кристаллогидрата не переносится автоматически на безводную соль.
                      Цветовые плашки — приблизительные экранные образцы, не результат колориметрии.
                    </p>
                    @for (entry of filteredAppearanceReferences(); track entry.id) {
                      <article class="cation-reference-card appearance-reference-card">
                        <span
                          class="appearance-reference-swatch"
                          [style.background-color]="entry.swatchHex"
                          role="img"
                          [attr.aria-label]="'Условный образец цвета: ' + entry.appearance"
                        ></span>
                        <div class="cation-reference-card-info">
                          <strong>{{ entry.formula }} — {{ entry.name }}</strong>
                          <span>{{ entry.kind === 'solid' ? 'Твёрдое вещество' : entry.kind === 'aqueous-solution' ? 'Водный раствор' : 'Осадок' }}; форма: {{ entry.form }}</span>
                          <span>Окраска: {{ entry.appearance }}</span>
                          <span>{{ entry.note }}</span>
                          <a [href]="entry.sourceUrl" target="_blank" rel="noopener noreferrer"
                            [attr.aria-label]="'Источник для ' + entry.name + ' (открывается в новой вкладке)'">
                            Источник: {{ entry.sourceTitle }} (открывается в новой вкладке)
                          </a>
                        </div>
                      </article>
                    }
                  </section>
                }
            </div>
            }
          </details>
        </main>
      </div>

      <!-- Custom Cation Modal -->
      @if (activeModal() === 'custom-cation') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="customCationDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-cation-title"
          >
            <div class="modal-header">
              <h2 id="custom-cation-title" class="modal-title">Создать свой катион</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <form class="modal-form" [formGroup]="customCationForm" (ngSubmit)="submitCustomCation()">
              <label class="rule-field-label" for="custom-cation-name">
                <span>Название катиона</span>
                <input
                  id="custom-cation-name"
                  type="text"
                  class="text-field"
                  placeholder="Например: Ванадил или Гидразиний"
                  formControlName="name"
                />
              </label>

              <label class="rule-field-label" for="custom-cation-formula">
                <span>Формула (без заряда, латиница и цифры)</span>
                <input
                  id="custom-cation-formula"
                  type="text"
                  class="text-field"
                  placeholder="Например: VO или UO2"
                  formControlName="formula"
                />
              </label>

              <label class="rule-field-label" for="custom-cation-charge">
                <span>Положительный заряд (от +1 до +8)</span>
                <input
                  id="custom-cation-charge"
                  type="number"
                  min="1"
                  max="8"
                  step="1"
                  class="text-field"
                  formControlName="charge"
                />
              </label>

              @if (customCationPreview(); as preview) {
                <div class="modal-preview">
                  <span>Предпросмотр катиона:</span>
                  <span>
                    @for (part of preview.parts; track $index) {
                      <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                    }
                    <sup>{{ preview.chargeSup }}</sup>
                  </span>
                </div>
              }

              @if (modalError()) {
                <p class="modal-error">{{ modalError() }}</p>
              }

              <div class="modal-actions">
                <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                <button type="submit" class="action-btn primary">
                  <mat-icon>add</mat-icon>
                  <span>Создать катион</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Custom Anion Modal -->
      @if (activeModal() === 'custom-anion') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="customAnionDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="custom-anion-title"
          >
            <div class="modal-header">
              <h2 id="custom-anion-title" class="modal-title">Создать свой анион</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <form class="modal-form" [formGroup]="customAnionForm" (ngSubmit)="submitCustomAnion()">
              <label class="rule-field-label" for="custom-anion-name">
                <span>Название аниона</span>
                <input
                  id="custom-anion-name"
                  type="text"
                  class="text-field"
                  placeholder="Например: Тиосульфат или Арсенат"
                  formControlName="name"
                />
              </label>

              <label class="rule-field-label" for="custom-anion-formula">
                <span>Формула (без заряда, латиница и цифры)</span>
                <input
                  id="custom-anion-formula"
                  type="text"
                  class="text-field"
                  placeholder="Например: S2O3 или AsO4"
                  formControlName="formula"
                />
              </label>

              <label class="rule-field-label" for="custom-anion-charge">
                <span>Отрицательный заряд (от −1 до −8)</span>
                <input
                  id="custom-anion-charge"
                  type="number"
                  min="1"
                  max="8"
                  step="1"
                  class="text-field"
                  formControlName="charge"
                />
              </label>

              @if (customAnionPreview(); as preview) {
                <div class="modal-preview">
                  <span>Предпросмотр аниона:</span>
                  <span>
                    @for (part of preview.parts; track $index) {
                      <span>{{ part.text }}@if (part.sub) {<sub>{{ part.sub }}</sub>}</span>
                    }
                    <sup>{{ preview.chargeSup }}</sup>
                  </span>
                </div>
              }

              @if (modalError()) {
                <p class="modal-error">{{ modalError() }}</p>
              }

              <div class="modal-actions">
                <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                <button type="submit" class="action-btn primary">
                  <mat-icon>add</mat-icon>
                  <span>Создать анион</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Share Modal -->
      @if (activeModal() === 'share') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="shareDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-dialog-title"
          >
            <div class="modal-header">
              <h2 id="share-dialog-title" class="modal-title">Поделиться конфигурацией</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <p class="empty-text">
              Буквенно-цифровой код содержит выбранные ионы, пользовательские ионы, настройки долей легенды, цвета, тему, шрифт, скругление интерфейса, параметры листа, ряд активности и правки ячеек.
            </p>
            <label class="rule-field-label" for="shareCodeOutput">
              <span>Код конфигурации</span>
              <textarea
                id="shareCodeOutput"
                class="textarea-field"
                readonly
                rows="4"
                [value]="shareCodeText()"
              ></textarea>
            </label>
            <div class="modal-actions">
              <button type="button" class="action-btn" (click)="copyShareCode()">
                <mat-icon>content_copy</mat-icon>
                <span>Копировать код</span>
              </button>
              <button type="button" class="action-btn primary" (click)="copyShareLink()">
                <mat-icon>link</mat-icon>
                <span>Копировать ссылку (#s=…)</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Restore Modal with Explicit Confirmation Step -->
      @if (activeModal() === 'restore') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="restoreDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="restore-dialog-title"
          >
            <div class="modal-header">
              <h2 id="restore-dialog-title" class="modal-title">Восстановить конфигурацию</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            @if (pendingRestoreConfig(); as previewCfg) {
              <div id="restoreConfirmPanel" class="restore-confirm-panel">
                @if (pendingRestoreMode() === 'vital') {
                  <span class="restore-mode-badge">Режим: только данные (экспортная метка)</span>
                  <p class="empty-text">
                    <strong>Подтвердите восстановление данных.</strong> Будут загружены выбранные ионы, ряд активности и настройки долей легенды. Тема, шрифт, лист, цвета и интерфейс останутся прежними.
                  </p>
                } @else {
                  <span class="restore-mode-badge">Режим: полная конфигурация</span>
                  <p class="empty-text">
                    <strong>Подтвердите замену текущей конфигурации.</strong> Текущая таблица, выбранные ионы, настройки долей легенды, цвета и правки ячеек будут перезаписаны данными из кода.
                  </p>
                }
                <div class="modal-preview tabular-nums">
                  <span>
                    Катионов: {{ previewCfg.metals.length }}; Анионов: {{ previewCfg.anions.length }}
                    @if (previewCfg.customCations.length + previewCfg.customAnions.length > 0) {
                      ; Своих ионов: {{ previewCfg.customCations.length + previewCfg.customAnions.length }}
                    }
                  </span>
                  <span class="paper-badge">
                    Доли легенды: {{ previewCfg.threshold.insoluble.toFixed(2) }} / {{ previewCfg.threshold.soluble.toFixed(2) }}
                  </span>
                </div>
                <div class="modal-actions">
                  <button type="button" class="action-btn" (click)="cancelRestoreConfirm()">Назад</button>
                  <button type="button" class="action-btn primary" (click)="confirmRestoreCode()">
                    <mat-icon>check</mat-icon>
                    <span>Подтвердить восстановление</span>
                  </button>
                </div>
              </div>
            } @else {
              <form class="modal-form" [formGroup]="restoreCodeForm" (ngSubmit)="submitRestoreCode()">
                <label class="rule-field-label" for="restoreCodeInput">
                  <span>Ключ из имени файла (38 или 29 символов), буквенно-цифровой код или ссылка #s=…</span>
                  <textarea
                    id="restoreCodeInput"
                    class="textarea-field"
                    rows="4"
                    placeholder="Вставьте 38- или 29-символьный ключ из экспорта, буквенно-цифровой код или ссылку..."
                    formControlName="codeText"
                  ></textarea>
                </label>

                @if (modalError()) {
                  <p class="modal-error">{{ modalError() }}</p>
                }

                <div class="modal-actions">
                  <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                  <button type="submit" class="action-btn primary">
                    <mat-icon>restore_page</mat-icon>
                    <span>Проверить и применить</span>
                  </button>
                </div>
              </form>
            }
          </div>
        </div>
      }

      <!-- Unified Destructive Action Confirmation Modal -->
      @if (activeModal() === 'confirm-action' && confirmActionMeta(); as meta) {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="confirmActionDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-action-title"
          >
            <div class="modal-header">
              <h2 id="confirm-action-title" class="modal-title">{{ meta.title }}</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <p class="empty-text">{{ meta.description }}</p>
            <div class="modal-actions">
              <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
              <button type="button" class="action-btn danger-outline" (click)="executeConfirmedAction()">
                <mat-icon>{{ meta.icon }}</mat-icon>
                <span>{{ meta.confirmLabel }}</span>
              </button>
            </div>
          </div>
        </div>
      }

      <!-- Modified Cell Editor Modal (Color, Decomposition Product & Conditions, Reset only) -->
      @if (activeModal() === 'cell-editor' && editingCellDetail(); as cellDetail) {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="cellEditorDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cell-editor-title"
          >
            <div class="modal-header">
              <h2 id="cell-editor-title" class="modal-title">Редактор ячейки</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="modal-preview">
              <span>
                @if (cellDetail.formula.isValid) {
                  @for (token of cellDetail.formula.tokens; track $index) {
                    <span>{{ token.text }}@if (token.sub) {<sub>{{ token.sub }}</sub>}</span>
                  }
                } @else {
                  <span>—</span>
                }
                @if (cellDetail.solubility.systematicName && cellDetail.solubility.systematicName !== '—') {
                  ({{ cellDetail.solubility.systematicName }})
                }
                ; {{ cellDetail.cation.name }} + {{ cellDetail.anion.name }}
              </span>
              <span class="paper-badge">
                {{ cellDetail.solubility.mark ? cellDetail.solubility.mark + '; ' : '' }}{{ cellDetail.solubility.label }}
              </span>
            </div>

            <form class="modal-form" [formGroup]="cellEditorForm" (ngSubmit)="submitCellEditor()">
              <div class="rule-field-label">
                <span>Статус растворимости (— / ? / Н / М / Р)</span>
                <div class="cell-status-picker" role="group" aria-label="Выбор статуса растворимости">
                  @for (choice of cellStatusChoices; track choice.value) {
                    <button
                      type="button"
                      [id]="'cell-status-' + (choice.value || 'auto')"
                      class="cell-status-btn"
                      [class.cell-status-btn-auto]="choice.value === ''"
                      [class.active]="cellEditorForm.controls.status.value === choice.value"
                      [attr.aria-pressed]="cellEditorForm.controls.status.value === choice.value"
                      [title]="choice.title"
                      (click)="setCellEditorStatus(choice.value)"
                    >
                      {{ choice.label }}
                    </button>
                  }
                </div>
              </div>

              <div class="cell-color-editor-row">
                <label class="checkbox-row">
                  <input
                    id="cell-custom-color-toggle"
                    type="checkbox"
                    [checked]="cellEditorHasCustomColor()"
                    (change)="onToggleCellCustomColor($event)"
                  />
                  <span>Свой цвет ячейки / осадка</span>
                </label>
                <input
                  id="cell-color-input"
                  type="color"
                  class="status-color-input"
                  formControlName="color"
                  (input)="onCellColorPick()"
                  aria-label="Цвет ячейки"
                />
              </div>

              <label class="rule-field-label" for="cell-trivial-input">
                <span>Тривиальное название вещества</span>
                <input
                  id="cell-trivial-input"
                  type="text"
                  class="text-field"
                  [placeholder]="
                    cellDetail.solubility.trivialName && !cellDetail.solubility.trivialNameIsCustom
                      ? 'Справочник: ' + cellDetail.solubility.trivialName
                      : 'Например: Медный купорос, поваренная соль'
                  "
                  formControlName="trivialName"
                />
              </label>

              <label class="rule-field-label" for="cell-product-input">
                <span>Продукт разложения / осадка</span>
                <input
                  id="cell-product-input"
                  type="text"
                  class="text-field"
                  placeholder="Например: Ag₂O, Fe(OH)₃"
                  formControlName="product"
                />
              </label>

              <label class="rule-field-label" for="cell-conditions-input">
                <span>Условия разложения / реакции</span>
                <textarea
                  id="cell-conditions-input"
                  class="textarea-field"
                  rows="3"
                  placeholder="Например: при нагревании, полный необратимый гидролиз в водной среде"
                  formControlName="conditions"
                ></textarea>
              </label>

              <div class="modal-actions">
                <button
                  type="button"
                  class="action-btn danger-outline"
                  (click)="resetEditingCell()"
                >
                  <mat-icon>restart_alt</mat-icon>
                  <span>Сбросить ячейку</span>
                </button>
                <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                <button type="submit" class="action-btn primary">
                  <mat-icon>check</mat-icon>
                  <span>Сохранить</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Save Table Preset Modal -->
      @if (activeModal() === 'save-table') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="saveTableDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="save-table-title"
          >
            <div class="modal-header">
              <h2 id="save-table-title" class="modal-title">Сохранить таблицу в шапку</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <form class="modal-form" [formGroup]="saveTableForm" (ngSubmit)="submitSaveTable()">
              <label class="rule-field-label" for="save-table-name">
                <span>Название таблицы</span>
                <input
                  id="save-table-name"
                  type="text"
                  class="text-field"
                  placeholder="Например: Качественные реакции"
                  formControlName="name"
                />
              </label>
              @if (modalError()) {
                <p class="modal-error">{{ modalError() }}</p>
              }
              <div class="modal-actions">
                <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                <button type="submit" class="action-btn primary">
                  <mat-icon>bookmark_add</mat-icon>
                  <span>Сохранить</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Import Table Modal -->
      @if (activeModal() === 'import-table') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="importTableDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-table-title"
          >
            <div class="modal-header">
              <h2 id="import-table-title" class="modal-title">Импорт таблицы</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <form class="modal-form" [formGroup]="importTableForm" (ngSubmit)="submitImportTable()">
              <label class="rule-field-label" for="import-table-name">
                <span>Название в списке «Таблицы»</span>
                <input
                  id="import-table-name"
                  type="text"
                  class="text-field"
                  placeholder="Например: Импортированная таблица"
                  formControlName="name"
                />
              </label>
              <label class="rule-field-label" for="import-table-file">
                <span>Загрузить файл (.json или .txt)</span>
                <input
                  id="import-table-file"
                  type="file"
                  accept=".json,.txt,application/json,text/plain"
                  class="text-field"
                  (change)="onImportTableFileSelected($event)"
                />
              </label>
              <label class="rule-field-label" for="import-table-text">
                <span>Или вставьте JSON, буквенно-цифровой код или ссылку #s=…</span>
                <textarea
                  id="import-table-text"
                  class="textarea-field"
                  rows="4"
                  placeholder="JSON-конфигурация, буквенно-цифровой код или #s=..."
                  formControlName="payload"
                ></textarea>
              </label>
              @if (modalError()) {
                <p class="modal-error">{{ modalError() }}</p>
              }
              <div class="modal-actions">
                <button type="button" class="action-btn" (click)="closeModal()">Отмена</button>
                <button type="submit" class="action-btn primary">
                  <mat-icon>file_upload</mat-icon>
                  <span>Импортировать и сохранить</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Header Visibility Customizer Modal -->
      @if (activeModal() === 'header-customize') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="headerCustomizeDialog"
            class="modal-card"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-customize-title"
          >
            <div class="modal-header">
              <h2 id="header-customize-title" class="modal-title">Кнопки в шапке</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>
            <p class="empty-text">
              Отметьте элементы, которые должны отображаться в шапке. Кнопка «Шапка» остаётся доступной всегда.
            </p>
            <div class="header-customize-list" role="group" aria-label="Видимость кнопок шапки">
              @for (opt of headerUiOptions; track opt.key) {
                <label class="checkbox-row">
                  <input
                    [id]="'header-vis-' + opt.key"
                    type="checkbox"
                    [checked]="headerVisibility()[opt.key]"
                    (change)="toggleHeaderButtonVisibility(opt.key, $event)"
                  />
                  <span>{{ opt.label }}</span>
                </label>
              }
            </div>
            <div class="modal-actions">
              <button type="button" class="action-btn" (click)="resetHeaderVisibility()">
                <mat-icon>visibility</mat-icon>
                <span>Показать все</span>
              </button>
              <button type="button" class="action-btn primary" (click)="closeModal()">Готово</button>
            </div>
          </div>
        </div>
      }

      <!-- Print Preview & Print Dialog -->
      @if (activeModal() === 'print-preview') {
        <div class="modal-backdrop print-hide">
          <button type="button" class="modal-backdrop-dismiss" aria-label="Закрыть окно" (click)="closeModal()"></button>
          <div
            id="printPreviewDialog"
            class="modal-card modal-card-wide"
            cdkTrapFocus
            [cdkTrapFocusAutoCapture]="true"
            role="dialog"
            aria-modal="true"
            aria-labelledby="print-preview-title"
          >
            <div class="modal-header">
              <h2 id="print-preview-title" class="modal-title">Предпросмотр и печать</h2>
              <button type="button" class="mini-icon-btn" (click)="closeModal()" aria-label="Закрыть окно">
                <mat-icon>close</mat-icon>
              </button>
            </div>

            <div class="print-preview-meta tabular-nums">
              <span>
                Лист: {{ paperSize() }}; {{ orientation() === 'landscape' ? 'альбомная' : 'книжная' }};
                Страниц: {{ printPreviewPages().length }}
              </span>
              @if (printPreviewPages().length > 1) {
                <span>Включён справочник тривиальных названий</span>
              }
            </div>

            <div class="print-preview-pages">
              @for (page of printPreviewPages(); track page.index) {
                <div class="print-preview-page-card">
                  <span class="print-preview-page-caption">Страница {{ page.index }}; {{ page.title }}</span>
                  <img
                    class="print-preview-page-img"
                    [src]="page.dataUrl"
                    [alt]="page.title"
                    referrerpolicy="no-referrer"
                  />
                </div>
              }
            </div>

            @if (modalError()) {
              <p class="modal-error">{{ modalError() }}</p>
            }

            <div class="modal-actions">
              <button type="button" class="action-btn" (click)="closeModal()">Закрыть</button>
              <button type="button" class="action-btn" (click)="exportPdf(); closeModal()">
                <mat-icon>picture_as_pdf</mat-icon>
                <span>Скачать PDF</span>
              </button>
              <button type="button" id="confirm-print-btn" class="action-btn primary" (click)="executePrintFromPreview()">
                <mat-icon>print</mat-icon>
                <span>Печать</span>
              </button>
            </div>
          </div>
        </div>
      }

      @if (toastMessage()) {
        <div class="toast-banner print-hide" role="status" aria-live="polite">
          {{ toastMessage() }}
        </div>
      }
    </div>
  `,
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly themes = THEMES;
  readonly fontOptions = FONT_OPTIONS;
  readonly statusPickerItems = STATUS_PICKER_ITEMS;
  readonly cellStatusChoices = CELL_STATUS_CHOICES;
  readonly allActivityMetals = ACTIVITY_SERIES;
  readonly headerUiOptions = HEADER_UI_OPTIONS;
  readonly defaultTableFontSize = DEFAULT_TABLE_FONT_SIZE;
  readonly tableFontSizeMin = TABLE_FONT_SIZE_MIN;
  readonly tableFontSizeMax = TABLE_FONT_SIZE_MAX;
  readonly tableFontSizes = buildSteppedOptions(TABLE_FONT_SIZE_MIN, TABLE_FONT_SIZE_MAX, 0.5);
  readonly defaultActivityLabelFontSize = DEFAULT_ACTIVITY_LABEL_FONT_SIZE;
  readonly activityLabelFontSizes = ACTIVITY_LABEL_FONT_SIZES;
  readonly defaultInterfaceRadius = DEFAULT_INTERFACE_RADIUS;
  readonly interfaceRadiusMin = INTERFACE_RADIUS_MIN;
  readonly interfaceRadiusMax = INTERFACE_RADIUS_MAX;
  readonly interfaceRadiusOptions = buildSteppedOptions(
    INTERFACE_RADIUS_MIN,
    INTERFACE_RADIUS_MAX,
    1,
  );

  readonly customCations = signal<readonly Cation[]>([]);
  readonly customAnions = signal<readonly Anion[]>([]);

  readonly selectedCationIds = signal<readonly string[]>([...FIPI_CATION_IDS]);
  readonly selectedAnionIds = signal<readonly string[]>([...FIPI_ANION_IDS]);

  readonly theme = signal<ThemeId>('ege');
  readonly fontId = signal<string>(DEFAULT_FONT_ID);
  readonly tableFontSize = signal<number>(DEFAULT_TABLE_FONT_SIZE);
  readonly interfaceRadius = signal<number>(DEFAULT_INTERFACE_RADIUS);
  readonly paperSize = signal<PaperSize>('A4');
  readonly orientation = signal<PaperOrientation>('landscape');
  readonly densityMode = signal<DensityMode>('standard');

  readonly thresholds = signal<SolubilityThresholds>({ ...DEFAULT_THRESHOLDS });
  readonly statusBackgrounds = signal<StatusBackgroundMap>({ ...DEFAULT_STATUS_BACKGROUNDS });

  readonly showFormulas = signal(true);
  readonly showSolubilityColors = signal(true);
  readonly showPrecipitateColors = signal(true);
  readonly showActivitySeries = signal(true);
  readonly showActivityIntervals = signal(true);

  readonly activityIds = signal<readonly string[]>([...DEFAULT_ACTIVITY_SERIES_IDS]);
  readonly activityRules = signal<readonly ActivityRule[]>(
    ACTIVITY_RULES.map((rule) => ({ ...rule, members: [...rule.members] })),
  );
  readonly cellOverrides = signal<CellOverrideMap>({});

  readonly savedTables = signal<readonly SavedTablePreset[]>([]);
  readonly activeSavedTableId = signal<string | null>(null);
  readonly headerVisibility = signal<HeaderUiVisibility>({ ...DEFAULT_HEADER_UI_VISIBILITY });
  readonly printPreviewPages = signal<readonly PrintPreviewPage[]>([]);

  readonly cationSearch = signal('');
  readonly anionSearch = signal('');
  readonly referenceAreaOpen = signal(false);
  /** Which FIPI table preset was explicitly chosen ("ФИПИ (новая)" is the default). */
  readonly activeFipiPreset = signal<FipiPresetId>(FIPI_PRESET_IDS.new);
  readonly selectedCationPickerId = signal('Rb1');
  readonly selectedAnionPickerId = signal('CN1');
  readonly selectedAvailableMetalId = signal('');
  readonly selectedRuleId = signal<string>(ACTIVITY_RULES[0].id);
  readonly ruleMembersDraft = signal<readonly string[]>([...ACTIVITY_RULES[0].members]);

  readonly inspectedKey = signal<{ cationId: string; anionId: string } | null>(null);
  readonly editingCellKey = signal<{ cationId: string; anionId: string } | null>(null);
  readonly editingThresholdField = signal<ThresholdField | null>(null);
  readonly hoveredRowId = signal<string | null>(null);
  readonly hoveredColId = signal<string | null>(null);
  readonly sidebarOpen = signal(false);
  readonly headerCollapsed = signal(false);
  readonly isExportingPdf = signal(false);

  readonly activeModal = signal<ActiveModal>(null);
  readonly pendingConfirmAction = signal<ConfirmActionKind | null>(null);
  readonly pendingDeleteTableId = signal<string | null>(null);
  readonly pendingRestoreConfig = signal<PersistedConfig | null>(null);
  readonly pendingRestoreMode = signal<'full' | 'vital'>('full');
  readonly modalError = signal('');
  readonly shareCodeText = signal('');
  readonly toastMessage = signal('');
  readonly cellEditorHasCustomColor = signal(false);

  readonly confirmActionMeta = computed<ConfirmActionMeta | null>(() => {
    const kind = this.pendingConfirmAction();
    return kind ? CONFIRM_ACTION_META[kind] : null;
  });

  readonly availableMetalControl = new FormControl('', { nonNullable: true });
  readonly rulePickerControl = new FormControl<string>(ACTIVITY_RULES[0].id, { nonNullable: true });
  readonly thresholdManualControl = new FormControl('', { nonNullable: true });

  readonly customCationForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    formula: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    charge: new FormControl(2, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(8)] }),
  });

  readonly customAnionForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    formula: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    charge: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(8)] }),
  });

  readonly restoreCodeForm = new FormGroup({
    codeText: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  readonly saveTableForm = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  readonly importTableForm = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    payload: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  readonly ruleEditorForm = new FormGroup({
    label: new FormControl(ACTIVITY_RULES[0].label, { nonNullable: true, validators: [Validators.required] }),
    shortLabel: new FormControl(ACTIVITY_RULES[0].shortLabel, { nonNullable: true, validators: [Validators.required] }),
    level: new FormControl<number>(ACTIVITY_RULES[0].level, { nonNullable: true, validators: [Validators.required, Validators.min(1)] }),
    color: new FormControl(ACTIVITY_RULES[0].color, { nonNullable: true }),
    fontSize: new FormControl<number>(DEFAULT_ACTIVITY_LABEL_FONT_SIZE, { nonNullable: true }),
    note: new FormControl(ACTIVITY_RULES[0].note, { nonNullable: true }),
  });

  readonly cellEditorForm = new FormGroup({
    status: new FormControl<EditableStatus | ''>('', { nonNullable: true }),
    color: new FormControl('#F5F4EF', { nonNullable: true }),
    trivialName: new FormControl('', { nonNullable: true }),
    product: new FormControl('', { nonNullable: true }),
    conditions: new FormControl('', { nonNullable: true }),
  });

  private readonly customCationFormulaValue = signal('');
  private readonly customCationChargeValue = signal(2);
  private readonly customAnionFormulaValue = signal('');
  private readonly customAnionChargeValue = signal(1);
  readonly ruleLevelDraft = signal<number>(ACTIVITY_RULES[0].level);
  readonly ruleFontSizeDraft = signal<number>(DEFAULT_ACTIVITY_LABEL_FONT_SIZE);
  readonly isCustomRuleFontSize = computed(() => !this.activityLabelFontSizes.includes(this.ruleFontSizeDraft()));
  private toastTimerId: number | null = null;
  private initialized = false;

  readonly currentTheme = computed(() => getThemeDefinition(this.theme()));
  readonly currentFont = computed(() => getFontOption(this.fontId()));

  readonly allCations = computed<readonly Cation[]>(() => [...CATIONS, ...this.customCations()]);
  readonly allAnions = computed<readonly Anion[]>(() => [...ANIONS, ...this.customAnions()]);
  readonly phosphoniumReference = CATIONS.find((cation) => cation.id === 'PH4');
  readonly buildCellContextText = buildCellContextText;

  readonly selectedCationSet = computed(() => new Set(this.selectedCationIds()));
  readonly selectedAnionSet = computed(() => new Set(this.selectedAnionIds()));

  readonly selectedCations = computed<readonly Cation[]>(() => {
    const customs = this.customCations();
    const result: Cation[] = [];
    for (const id of this.selectedCationIds()) {
      const ion = getCationById(id, customs);
      if (ion) {
        result.push(ion);
      }
    }
    return result;
  });

  readonly selectedAnions = computed<readonly Anion[]>(() => {
    const customs = this.customAnions();
    const result: Anion[] = [];
    for (const id of this.selectedAnionIds()) {
      const ion = getAnionById(id, customs);
      if (ion) {
        result.push(ion);
      }
    }
    return result;
  });

  readonly hasMatrix = computed(
    () => this.selectedCations().length > 0 && this.selectedAnions().length > 0,
  );

  readonly activitySeries = computed<readonly ActivityMetal[]>(() =>
    resolveActivitySeries(this.activityIds()),
  );

  readonly activityLanes = computed<readonly ActivityIntervalLane[]>(() =>
    buildActivityIntervalLanes(this.activitySeries(), this.activityRules()),
  );

  readonly activeActivityMetalSet = computed(() => new Set(this.activityIds()));

  readonly availableActivityMetals = computed<readonly ActivityMetal[]>(() => {
    const activeSet = this.activeActivityMetalSet();
    return ACTIVITY_SERIES.filter((m) => !activeSet.has(m.id));
  });

  readonly activeAvailableMetalId = computed(() => {
    const list = this.availableActivityMetals();
    const preferred = this.selectedAvailableMetalId();
    if (list.some((m) => m.id === preferred)) {
      return preferred;
    }
    return list[0]?.id ?? '';
  });

  readonly activeRuleId = computed(() => {
    const list = this.activityRules();
    const preferred = this.selectedRuleId();
    if (list.some((r) => r.id === preferred)) {
      return preferred;
    }
    return list[0]?.id ?? '';
  });

  readonly selectedRule = computed<ActivityRule | null>(() => {
    const id = this.activeRuleId();
    return this.activityRules().find((r) => r.id === id) ?? null;
  });

  readonly maxRuleLevel = computed(() => getMaxRuleLevel(this.activityRules()));

  readonly ruleMembersDraftSet = computed(() => new Set(this.ruleMembersDraft()));

  readonly isCustomThresholdActive = computed(() => {
    const t = this.thresholds();
    return (
      Math.abs(t.insoluble - DEFAULT_THRESHOLDS.insoluble) > 0.001 ||
      Math.abs(t.soluble - DEFAULT_THRESHOLDS.soluble) > 0.001
    );
  });

  readonly customCationPreview = computed<{ readonly parts: readonly FormulaToken[]; readonly chargeSup: string } | null>(() => {
    const parts = parseFormulaTokens(this.customCationFormulaValue());
    if (parts.length === 0) {
      return null;
    }
    const rawCharge = Math.trunc(Math.abs(this.customCationChargeValue()));
    if (!Number.isInteger(rawCharge) || rawCharge < 1 || rawCharge > 8) {
      return null;
    }
    const chargeSup = rawCharge === 1 ? '+' : `${rawCharge}+`;
    return { parts, chargeSup };
  });

  readonly customAnionPreview = computed<{ readonly parts: readonly FormulaToken[]; readonly chargeSup: string } | null>(() => {
    const parts = parseFormulaTokens(this.customAnionFormulaValue());
    if (parts.length === 0) {
      return null;
    }
    const rawCharge = Math.trunc(Math.abs(this.customAnionChargeValue()));
    if (!Number.isInteger(rawCharge) || rawCharge < 1 || rawCharge > 8) {
      return null;
    }
    const chargeSup = rawCharge === 1 ? '−' : `${rawCharge}−`;
    return { parts, chargeSup };
  });

  private normalizeSearchText(value: string): string {
    return value
      .trim()
      .toLowerCase()
      .replaceAll('ё', 'е')
      .replaceAll('й', 'и')
      .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (ch) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(ch)))
      .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (ch) => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(ch)))
      .replaceAll('⁺', '+')
      .replace(/[⁻−]/g, '-');
  }

  private matchesSearchFields(query: string, values: readonly string[]): boolean {
    const normalizedQuery = this.normalizeSearchText(query);
    if (!normalizedQuery) {
      return true;
    }

    const fields = values.map((value) => this.normalizeSearchText(value)).filter(Boolean);
    const terms = normalizedQuery.split(/\s+/).filter(Boolean);
    if (terms.every((term) => fields.some((field) => field.includes(term)))) {
      return true;
    }

    // Also accept compact notations such as B3+ and Si4+, where element and
    // oxidation state are displayed in separate fields in the reference card.
    const compactQuery = normalizedQuery.replace(/[\s()[\]{}^_+-]/g, '');
    return Boolean(
      compactQuery &&
        fields.some((field) => field.replace(/[\s()[\]{}^_+-]/g, '').includes(compactQuery)),
    );
  }

  readonly groupedCations = computed<readonly GroupedCations[]>(() => {
    const query = this.normalizeSearchText(this.cationSearch());
    const filtered = this.allCations().filter((ion) => {
      if (ion.id === 'PH4') {
        return false;
      }
      if (!query) {
        return true;
      }
      return this.matchesSearchFields(query, [
        ion.id,
        ion.name,
        ion.symbol,
        ion.oxidationState,
        `${ion.symbol}${ion.oxidationState}`,
        `${ion.symbol}${ion.charge > 0 ? '+' : '-'}${Math.abs(ion.charge) === 1 ? '' : Math.abs(ion.charge)}`,
        ion.category,
      ]);
    });

    const groups = new Map<string, Cation[]>();
    for (const ion of filtered) {
      const list = groups.get(ion.category) ?? [];
      list.push(ion);
      groups.set(ion.category, list);
    }

    return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
  });

  readonly filteredCationCount = computed(() =>
    this.groupedCations().reduce((count, group) => count + group.items.length, 0),
  );

  readonly filteredSpecialCationSpecies = computed<readonly SpecialCationSpecies[]>(() => {
    const query = this.normalizeSearchText(this.cationSearch());
    return SPECIAL_CATION_SPECIES.filter((species) => {
      if (!query) {
        return true;
      }
      return this.matchesSearchFields(query, [
        species.id,
        species.name,
        species.formula,
        species.displayFormula,
        species.centralElement,
        species.centralAtomOxidationState,
        `${species.centralElement}${species.centralAtomOxidationState}`,
        `${species.centralElement}${this.formatChargeText(species.charge)}`,
        species.ligandArchitecture,
        species.phase,
        species.medium,
        species.conditions,
      ]);
    });
  });

  readonly filteredFormalOxidationStates = computed<readonly FormalOxidationState[]>(() => {
    const query = this.normalizeSearchText(this.cationSearch());
    return FORMAL_OXIDATION_STATES.filter((state) => {
      if (!query) {
        return true;
      }
      return this.matchesSearchFields(query, [
        state.id,
        state.name,
        state.symbol,
        state.oxidationState,
        `${state.symbol}${state.oxidationState}`,
        state.aqueousSpeciation,
      ]);
    });
  });

  readonly filteredSolidCompoundSpecies = computed<readonly SolidCompoundSpecies[]>(() => {
    const query = this.cationSearch();
    return SOLID_COMPOUND_SPECIES.filter((species) => this.matchesSearchFields(query, [
      species.id, species.formula, species.name, species.classification, species.aqueousBehavior,
    ]));
  });

  readonly filteredNeutralCompoundSpecies = computed<readonly NeutralCompoundSpecies[]>(() => {
    const query = this.cationSearch();
    return NEUTRAL_COMPOUND_SPECIES.filter((species) => this.matchesSearchFields(query, [
      species.id, species.formula, species.name, species.aqueousBehavior, species.aqueousProducts ?? '',
    ]));
  });

  readonly filteredSolidPhaseReferences = computed<readonly SolidPhaseReference[]>(() => {
    const query = this.cationSearch();
    return SOLID_PHASE_REFERENCES.filter((phase) => this.matchesSearchFields(query, [
      phase.id, phase.formula, phase.name, phase.parentAnhydrousFormula, phase.stability,
    ]));
  });

  readonly filteredTrivialNameReferences = computed<readonly TrivialNameReferenceEntry[]>(() => {
    const query = this.cationSearch();
    return getTrivialNameReferences().filter((entry) => this.matchesSearchFields(query, [
      entry.id,
      entry.formula,
      entry.trivialName,
      entry.cationName,
      entry.anionName,
    ]));
  });

  readonly filteredAppearanceReferences = computed<readonly AppearanceReference[]>(() => {
    const query = this.cationSearch();
    return APPEARANCE_REFERENCES.filter((entry) => this.matchesSearchFields(query, [
      entry.id,
      entry.formula,
      entry.name,
      entry.kind,
      entry.form,
      entry.appearance,
      entry.note,
    ]));
  });

  readonly showPhosphoniumReference = computed(() => {
    const query = this.normalizeSearchText(this.cationSearch());
    if (!query) {
      return true;
    }
    const phosphonium = this.phosphoniumReference;
    return this.matchesSearchFields(query, [
      phosphonium?.name ?? '',
      phosphonium?.symbol ?? '',
      phosphonium?.speciesContext?.medium ?? '',
      phosphonium?.speciesContext?.conditions ?? '',
      'PH4',
      'PH₄⁺',
      'PH3',
      'фосфин',
      'фосфоний',
      'кислая водная среда',
    ]);
  });

  readonly groupedAnions = computed<readonly GroupedAnions[]>(() => {
    const query = this.normalizeSearchText(this.anionSearch());
    const filtered = this.allAnions().filter((ion) => {
      if (!query) {
        return true;
      }
      return (
        this.normalizeSearchText(ion.name).includes(query) ||
        this.normalizeSearchText(ion.formula).includes(query) ||
        this.normalizeSearchText(ion.category).includes(query)
      );
    });

    const groups = new Map<string, Anion[]>();
    for (const ion of filtered) {
      const list = groups.get(ion.category) ?? [];
      list.push(ion);
      groups.set(ion.category, list);
    }

    return Array.from(groups.entries()).map(([category, items]) => ({ category, items }));
  });

  readonly filteredAnionCount = computed(() =>
    this.groupedAnions().reduce((count, group) => count + group.items.length, 0),
  );

  readonly activeCationPickerId = computed(() => {
    const preferred = this.selectedCationPickerId();
    const groups = this.groupedCations();
    const selectedSet = this.selectedCationSet();
    const visibleIons = groups.flatMap((g) => g.items);
    if (visibleIons.some((ion) => ion.id === preferred && !selectedSet.has(ion.id))) {
      return preferred;
    }
    const firstAvailable = visibleIons.find((ion) => !selectedSet.has(ion.id));
    return firstAvailable?.id ?? visibleIons[0]?.id ?? '';
  });

  readonly activeAnionPickerId = computed(() => {
    const preferred = this.selectedAnionPickerId();
    const groups = this.groupedAnions();
    const selectedSet = this.selectedAnionSet();
    const visibleIons = groups.flatMap((g) => g.items);
    if (visibleIons.some((ion) => ion.id === preferred && !selectedSet.has(ion.id))) {
      return preferred;
    }
    const firstAvailable = visibleIons.find((ion) => !selectedSet.has(ion.id));
    return firstAvailable?.id ?? visibleIons[0]?.id ?? '';
  });

  readonly canAddSelectedCation = computed(() => {
    const id = this.activeCationPickerId();
    return Boolean(getCationById(id, this.customCations())) && !this.selectedCationSet().has(id);
  });

  readonly canAddSelectedAnion = computed(() => {
    const id = this.activeAnionPickerId();
    return Boolean(getAnionById(id, this.customAnions())) && !this.selectedAnionSet().has(id);
  });

  readonly cationColumns = computed<readonly CationColumnView[]>(() =>
    this.selectedCations().map((cation) => ({
      cation,
      tokens: getCationDisplayTokens(cation),
    })),
  );

  readonly matrixRows = computed<readonly MatrixRowView[]>(() => {
    const cations = this.selectedCations();
    const anions = this.selectedAnions();
    const useSolubilityColors = this.showSolubilityColors();
    const usePrecipColors = this.showPrecipitateColors();
    const statusMap = this.statusBackgrounds();
    const themeObj = this.currentTheme();
    const thresholdBounds = this.thresholds();
    const overrides = this.cellOverrides();
    const legacyFipi = this.isLegacyFipiPresetActive();

    return anions.map((anion) => {
      const cells: MatrixCellView[] = cations.map((cation) => {
        const key = `${cation.id}|${anion.id}`;
        const override = overrides[key] ?? null;
        const formula = buildCompoundFormula(cation, anion);
        const solubility = resolveSolubility(cation, anion, thresholdBounds, override, { legacyFipi });

        const hasCustomColor = (useSolubilityColors || usePrecipColors) && Boolean(override?.color);
        const isPrecipColored =
          !hasCustomColor &&
          usePrecipColors &&
          solubility.precipitateColor !== null &&
          (solubility.status === 'M' || solubility.status === 'N' || solubility.status === 'R');

        const statusColor =
          solubility.status === 'W' ? themeObj.paper : statusMap[solubility.status];

        const statusBg = useSolubilityColors ? statusColor : themeObj.paper;
        const bgColor =
          hasCustomColor && override?.color
            ? override.color
            : isPrecipColored && solubility.precipitateColor
              ? solubility.precipitateColor
              : statusBg;

        const textColor =
          hasCustomColor || isPrecipColored || (useSolubilityColors && solubility.status !== 'W')
            ? contrastInkForHex(bgColor)
            : themeObj.ink;

        return {
          key,
          cation,
          anion,
          formula,
          solubility,
          bgColor,
          textColor,
          isPrecipitateColored: isPrecipColored || hasCustomColor,
          hasOverride: Boolean(override),
        };
      });

      return {
        anion,
        anionTokens: getAnionDisplayTokens(anion),
        cells,
      };
    });
  });

  /** True when at least one cell in the current table has the unknown ('U') status. */
  readonly hasUnknownCells = computed(() =>
    this.matrixRows().some((row) => row.cells.some((cell) => cell.solubility.status === 'U')),
  );

  readonly inspectedCell = computed<MatrixCellView | null>(() => {
    const target = this.inspectedKey();
    if (!target) {
      return null;
    }
    for (const row of this.matrixRows()) {
      if (row.anion.id === target.anionId) {
        for (const cell of row.cells) {
          if (cell.cation.id === target.cationId) {
            return cell;
          }
        }
      }
    }
    return null;
  });

  readonly editingCellDetail = computed<MatrixCellView | null>(() => {
    const target = this.editingCellKey();
    if (!target) {
      return null;
    }
    for (const row of this.matrixRows()) {
      if (row.anion.id === target.anionId) {
        for (const cell of row.cells) {
          if (cell.cation.id === target.cationId) {
            return cell;
          }
        }
      }
    }
    return null;
  });

  readonly isFipiPresetActive = computed(() => {
    const m = this.selectedCationIds();
    const a = this.selectedAnionIds();
    return (
      m.length === FIPI_CATION_IDS.length &&
      a.length === FIPI_ANION_IDS.length &&
      m.every((id, i) => id === FIPI_CATION_IDS[i]) &&
      a.every((id, i) => id === FIPI_ANION_IDS[i])
    );
  });

  /**
   * Whether the legacy FIPI preset is the active one. Both FIPI tables share the
   * same 20x25 ion set, so the selected preset id disambiguates which printed
   * matrix (legacy vs 2027 "новая") supplies the cell statuses.
   */
  readonly isLegacyFipiPresetActive = computed(() => {
    const sameIons =
      this.selectedCationIds().length === FIPI_CATION_IDS.length &&
      this.selectedAnionIds().length === FIPI_ANION_IDS.length &&
      this.selectedCationIds().every((id, i) => id === FIPI_CATION_IDS[i]) &&
      this.selectedAnionIds().every((id, i) => id === FIPI_ANION_IDS[i]);
    return sameIons && this.activeFipiPreset() === FIPI_PRESET_IDS.legacy;
  });

  readonly isOxidationPresetActive = computed(() => {
    const m = this.selectedCationIds();
    const a = this.selectedAnionIds();
    return (
      m.length === OXIDATION_PRESET_CATION_IDS.length &&
      a.length === OXIDATION_PRESET_ANION_IDS.length &&
      m.every((id, i) => id === OXIDATION_PRESET_CATION_IDS[i]) &&
      a.every((id, i) => id === OXIDATION_PRESET_ANION_IDS[i])
    );
  });

  constructor() {
    this.customCationForm.valueChanges.subscribe((val) => {
      this.customCationFormulaValue.set(val.formula ?? '');
      this.customCationChargeValue.set(Number(val.charge ?? 1));
    });

    this.customAnionForm.valueChanges.subscribe((val) => {
      this.customAnionFormulaValue.set(val.formula ?? '');
      this.customAnionChargeValue.set(Number(val.charge ?? 1));
    });

    this.ruleEditorForm.controls.level.valueChanges.subscribe((lvl) => {
      if (typeof lvl === 'number' && Number.isFinite(lvl)) {
        this.ruleLevelDraft.set(Math.trunc(lvl));
      }
    });

    this.ruleEditorForm.controls.fontSize.valueChanges.subscribe((rawSz) => {
      const normalized = normalizeActivityLabelFontSize(Number(rawSz));
      if (normalized !== undefined) {
        this.ruleFontSizeDraft.set(normalized);
      }
    });

    if (this.isBrowser) {
      this.sidebarOpen.set(window.innerWidth > 960);
      this.loadPersistedConfig();
      this.loadSavedTablesFromStorage();
      this.loadHeaderVisibilityFromStorage();
      this.syncRuleEditorFromRule(this.selectedRule());
      void this.tryLoadFromLocationHash();
      this.initialized = true;
    }

    effect(() => {
      const nextMetalId = this.activeAvailableMetalId();
      if (this.availableMetalControl.value !== nextMetalId) {
        this.availableMetalControl.setValue(nextMetalId, { emitEvent: false });
      }
    });

    effect(() => {
      const nextRuleId = this.activeRuleId();
      if (this.rulePickerControl.value !== nextRuleId) {
        this.rulePickerControl.setValue(nextRuleId, { emitEvent: false });
      }
    });

    effect(() => {
      if (!this.isBrowser || !this.initialized) {
        return;
      }
      this.persistConfigToStorage(this.buildCurrentConfig());
    });

    effect(() => {
      if (!this.isBrowser) {
        return;
      }
      this.updateDynamicPageStyle(this.paperSize(), this.orientation());
    });
  }

  private persistConfigToStorage(config: PersistedConfig): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore quota or private-browsing storage errors safely
    }
  }

  private persistSavedTablesToStorage(tables: readonly SavedTablePreset[]): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_SAVED_TABLES_KEY, JSON.stringify(tables));
    } catch {
      // Ignore storage quota errors
    }
  }

  private persistHeaderVisibilityToStorage(vis: HeaderUiVisibility): void {
    if (!this.isBrowser) {
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_HEADER_UI_KEY, JSON.stringify(vis));
    } catch {
      // Ignore storage quota errors
    }
  }

  private buildCurrentConfig(): PersistedConfig {
    return {
      metals: this.selectedCationIds(),
      anions: this.selectedAnionIds(),
      customCations: this.customCations(),
      customAnions: this.customAnions(),
      theme: this.theme(),
      font: this.fontId(),
      tableFontSize: this.tableFontSize(),
      interfaceRadius: this.interfaceRadius(),
      paperSize: this.paperSize(),
      orientation: this.orientation(),
      densityMode: this.densityMode(),
      threshold: this.thresholds(),
      statusBackgrounds: this.statusBackgrounds(),
      showFormulas: this.showFormulas(),
      showSolubilityColors: this.showSolubilityColors(),
      showPrecipitateColors: this.showPrecipitateColors(),
      showActivitySeries: this.showActivitySeries(),
      showActivityIntervals: this.showActivityIntervals(),
      activity: this.activityIds(),
      activityRules: this.activityRules(),
      cellOverrides: this.cellOverrides(),
    };
  }

  private applyConfig(safe: PersistedConfig): void {
    this.customCations.set([...safe.customCations]);
    this.customAnions.set([...safe.customAnions]);
    this.selectedCationIds.set([...safe.metals]);
    this.selectedAnionIds.set([...safe.anions]);
    this.activeFipiPreset.set(FIPI_PRESET_IDS.new);
    this.theme.set(safe.theme);
    this.fontId.set(safe.font);
    this.tableFontSize.set(safe.tableFontSize);
    this.interfaceRadius.set(safe.interfaceRadius);
    this.paperSize.set(safe.paperSize);
    this.orientation.set(safe.orientation);
    this.densityMode.set(safe.densityMode);
    this.thresholds.set({ ...safe.threshold });
    this.statusBackgrounds.set({ ...safe.statusBackgrounds });
    this.showFormulas.set(safe.showFormulas);
    this.showSolubilityColors.set(safe.showSolubilityColors);
    this.showPrecipitateColors.set(safe.showPrecipitateColors);
    this.showActivitySeries.set(safe.showActivitySeries);
    this.showActivityIntervals.set(safe.showActivityIntervals);
    this.activityIds.set([...safe.activity]);
    this.activityRules.set(safe.activityRules.map((r) => ({ ...r, members: [...r.members] })));
    this.cellOverrides.set({ ...safe.cellOverrides });
    this.inspectedKey.set(null);
    this.editingCellKey.set(null);

    const firstRule = safe.activityRules[0] ?? null;
    if (firstRule) {
      this.selectedRuleId.set(firstRule.id);
      this.syncRuleEditorFromRule(firstRule);
    }
    if (this.initialized) {
      this.persistConfigToStorage(this.buildCurrentConfig());
    }
  }

  private syncRuleEditorFromRule(rule: ActivityRule | null): void {
    if (!rule) {
      this.ruleMembersDraft.set([]);
      return;
    }
    const normalizedLevel =
      typeof rule.level === 'number' && Number.isFinite(rule.level) && rule.level >= 1
        ? Math.trunc(rule.level)
        : getDefaultLevelForGroup(rule.group);
    const normalizedFontSize =
      normalizeActivityLabelFontSize(rule.fontSize) ?? DEFAULT_ACTIVITY_LABEL_FONT_SIZE;
    this.ruleEditorForm.setValue({
      label: rule.label,
      shortLabel: rule.shortLabel,
      level: normalizedLevel,
      color: rule.color,
      fontSize: normalizedFontSize,
      note: rule.note,
    });
    this.ruleLevelDraft.set(normalizedLevel);
    this.ruleFontSizeDraft.set(normalizedFontSize);
    this.ruleMembersDraft.set([...rule.members]);
  }

  private updateDynamicPageStyle(size: PaperSize, orient: PaperOrientation): void {
    const id = 'dynamic-page-style';
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!el) {
      el = document.createElement('style');
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = `@media print { @page { size: ${size} ${orient}; margin: 8mm; } }`;
  }

  private showToast(message: string): void {
    this.toastMessage.set(message);
    if (!this.isBrowser) {
      return;
    }
    if (this.toastTimerId !== null) {
      window.clearTimeout(this.toastTimerId);
    }
    this.toastTimerId = window.setTimeout(() => {
      this.toastMessage.set('');
      this.toastTimerId = null;
    }, 2600);
  }

  cationTokens(cation: Cation): IonTokens {
    return getCationDisplayTokens(cation);
  }

  anionTokens(anion: Anion): IonTokens {
    return getAnionDisplayTokens(anion);
  }

  formatCationOptionFormula(cation: Cation): string {
    return formatCationText(cation);
  }

  formatChargeText(charge: number): string {
    const abs = Math.abs(charge);
    const sign = charge > 0 ? '+' : '−';
    return abs === 1 ? sign : `${abs}${sign}`;
  }

  contrastInk(hex: string): string {
    return contrastInkForHex(hex);
  }

  onCationSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.cationSearch.set(input.value);
  }

  onAnionSearch(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.anionSearch.set(input.value);
  }

  onCationPickerChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedCationPickerId.set(select.value);
  }

  onAnionPickerChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedAnionPickerId.set(select.value);
  }

  addSelectedCation(): void {
    this.addCationById(this.activeCationPickerId());
  }

  addSelectedAnion(): void {
    this.addAnionById(this.activeAnionPickerId());
  }

  addCationById(id: string): void {
    if (!getCationById(id, this.customCations())) {
      return;
    }
    this.selectedCationIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  addAnionById(id: string): void {
    if (!getAnionById(id, this.customAnions())) {
      return;
    }
    this.selectedAnionIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  removeCation(id: string): void {
    this.selectedCationIds.update((prev) => prev.filter((item) => item !== id));
    const inspected = this.inspectedKey();
    if (inspected?.cationId === id) {
      this.inspectedKey.set(null);
    }
  }

  removeAnion(id: string): void {
    this.selectedAnionIds.update((prev) => prev.filter((item) => item !== id));
    const inspected = this.inspectedKey();
    if (inspected?.anionId === id) {
      this.inspectedKey.set(null);
    }
  }

  deleteCustomCation(id: string): void {
    this.customCations.update((prev) => prev.filter((c) => c.id !== id));
    this.removeCation(id);
    this.showToast('Пользовательский катион удалён');
  }

  deleteCustomAnion(id: string): void {
    this.customAnions.update((prev) => prev.filter((a) => a.id !== id));
    this.removeAnion(id);
    this.showToast('Пользовательский анион удалён');
  }

  moveCation(index: number, delta: -1 | 1): void {
    this.selectedCationIds.update((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  }

  moveAnion(index: number, delta: -1 | 1): void {
    this.selectedAnionIds.update((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const temp = next[index];
      next[index] = next[target];
      next[target] = temp;
      return next;
    });
  }

  clearCations(): void {
    this.selectedCationIds.set([]);
    this.inspectedKey.set(null);
  }

  clearAnions(): void {
    this.selectedAnionIds.set([]);
    this.inspectedKey.set(null);
  }

  clearAll(): void {
    this.selectedCationIds.set([]);
    this.selectedAnionIds.set([]);
    this.inspectedKey.set(null);
  }

  /** Applies the current ("ФИПИ (новая)", 2027) table preset. */
  applyFipiPreset(): void {
    this.activeSavedTableId.set(null);
    this.activeFipiPreset.set(FIPI_PRESET_IDS.new);
    this.selectedCationIds.set([...FIPI_CATION_IDS]);
    this.selectedAnionIds.set([...FIPI_ANION_IDS]);
    this.inspectedKey.set(null);
  }

  /** Applies the legacy ("ФИПИ") table preset — the edition printed before 2027. */
  applyLegacyFipiPreset(): void {
    this.activeSavedTableId.set(null);
    this.activeFipiPreset.set(FIPI_PRESET_IDS.legacy);
    this.selectedCationIds.set([...FIPI_CATION_IDS]);
    this.selectedAnionIds.set([...FIPI_ANION_IDS]);
    this.inspectedKey.set(null);
  }

  applyOxidationPreset(): void {
    this.activeSavedTableId.set(null);
    this.selectedCationIds.set([...OXIDATION_PRESET_CATION_IDS]);
    this.selectedAnionIds.set([...OXIDATION_PRESET_ANION_IDS]);
    this.inspectedKey.set(null);
  }

  openSaveTableModal(): void {
    this.modalError.set('');
    const defaultName = `Таблица ${this.savedTables().length + 1}`;
    this.saveTableForm.reset({ name: defaultName });
    this.activeModal.set('save-table');
  }

  submitSaveTable(): void {
    const rawName = this.saveTableForm.getRawValue().name.trim().slice(0, 40);
    if (!rawName) {
      this.modalError.set('Введите название таблицы.');
      return;
    }
    const preset: SavedTablePreset = {
      id: `tbl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: rawName,
      createdAt: new Date().toISOString(),
      config: this.buildCurrentConfig(),
    };
    this.savedTables.update((prev) => {
      const next = [...prev, preset];
      this.persistSavedTablesToStorage(next);
      return next;
    });
    this.activeSavedTableId.set(preset.id);
    this.revealSavedTableChip();
    this.closeModal();
    this.showToast(`Таблица «${rawName}» сохранена`);
  }

  private revealSavedTableChip(): void {
    if (!this.isBrowser) {
      return;
    }
    requestAnimationFrame(() => {
      const scroller = document.querySelector('.header-tables-scroll');
      if (scroller) {
        scroller.scrollLeft = scroller.scrollWidth;
      }
    });
  }

  applySavedTable(id: string): void {
    const preset = this.savedTables().find((item) => item.id === id);
    if (!preset) {
      return;
    }
    this.applyConfig(preset.config);
    this.activeSavedTableId.set(preset.id);
    this.showToast(`Загружена таблица «${preset.name}»`);
  }

  requestDeleteSavedTable(id: string): void {
    const preset = this.savedTables().find((item) => item.id === id);
    if (!preset) {
      return;
    }
    this.pendingDeleteTableId.set(id);
    this.openConfirmAction('delete-saved-table');
  }

  deleteSavedTableById(id: string): void {
    this.savedTables.update((prev) => {
      const next = prev.filter((item) => item.id !== id);
      this.persistSavedTablesToStorage(next);
      return next;
    });
    if (this.activeSavedTableId() === id) {
      this.activeSavedTableId.set(null);
    }
    this.showToast('Сохранённая таблица удалена');
  }

  openImportTableModal(): void {
    this.modalError.set('');
    this.importTableForm.reset({ name: '', payload: '' });
    this.activeModal.set('import-table');
  }

  onImportTableFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }
    if (file.size > 1024 * 1024) {
      this.modalError.set('Файл слишком большой (максимум 1 МБ).');
      return;
    }
    const baseName = file.name.replace(/\.(json|txt)$/i, '').trim().slice(0, 40);
    if (baseName && !this.importTableForm.controls.name.value.trim()) {
      this.importTableForm.controls.name.setValue(baseName);
    }
    void file.text().then(
      (content) => {
        this.importTableForm.controls.payload.setValue(content.trim());
        this.modalError.set('');
      },
      () => {
        this.modalError.set('Не удалось прочитать выбранный файл.');
      },
    );
  }

  async submitImportTable(): Promise<void> {
    const raw = this.importTableForm.getRawValue();
    const payload = raw.payload.trim();
    if (!payload) {
      this.modalError.set('Вставьте JSON, буквенно-цифровой код или выберите файл.');
      return;
    }

    let importedConfig: PersistedConfig | null = null;
    let derivedName = '';

    if (payload.startsWith('{')) {
      try {
        const parsed = JSON.parse(payload) as unknown;
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const obj = parsed as Record<string, unknown>;
          if (typeof obj['name'] === 'string' && obj['name'].trim()) {
            derivedName = obj['name'].trim().slice(0, 40);
          }
          const inner = obj['config'] && typeof obj['config'] === 'object' ? obj['config'] : obj;
          const innerRecord = inner as Record<string, unknown>;
          const hasKnownKeys =
            Array.isArray(innerRecord['metals']) ||
            Array.isArray(innerRecord['cations']) ||
            Array.isArray(innerRecord['anions']) ||
            Array.isArray(innerRecord['customCations']) ||
            Array.isArray(innerRecord['customAnions']) ||
            typeof innerRecord['theme'] === 'string' ||
            (innerRecord['cellOverrides'] && typeof innerRecord['cellOverrides'] === 'object');
          if (!hasKnownKeys) {
            this.modalError.set('JSON не содержит параметров таблицы растворимости.');
            return;
          }
          importedConfig = sanitizePersistedConfig(inner);
        }
      } catch {
        this.modalError.set('Некорректный JSON конфигурации.');
        return;
      }
    } else {
      const code = extractShareCode(payload);
      if (!code) {
        this.modalError.set('Не распознан JSON-формат или код конфигурации #s=…');
        return;
      }
      try {
        importedConfig = await decodeShareCode(code);
      } catch (err) {
        this.modalError.set(
          err instanceof Error ? err.message : 'Не удалось прочитать импортируемый код.',
        );
        return;
      }
    }

    if (!importedConfig) {
      this.modalError.set('Не удалось распознать параметры таблицы.');
      return;
    }

    const name =
      raw.name.trim().slice(0, 40) ||
      derivedName ||
      `Импорт ${this.savedTables().length + 1}`;

    const preset: SavedTablePreset = {
      id: `tbl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name,
      createdAt: new Date().toISOString(),
      config: importedConfig,
    };
    this.savedTables.update((prev) => {
      const next = [...prev, preset];
      this.persistSavedTablesToStorage(next);
      return next;
    });
    this.applyConfig(importedConfig);
    this.activeSavedTableId.set(preset.id);
    this.revealSavedTableChip();
    this.closeModal();
    this.showToast(`Таблица «${name}» импортирована`);
  }

  openHeaderCustomizeModal(): void {
    this.modalError.set('');
    this.activeModal.set('header-customize');
  }

  toggleHeaderButtonVisibility(key: HeaderUiKey, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.headerVisibility.update((prev) => {
      const next: HeaderUiVisibility = { ...prev, [key]: checked };
      this.persistHeaderVisibilityToStorage(next);
      return next;
    });
  }

  resetHeaderVisibility(): void {
    const next = { ...DEFAULT_HEADER_UI_VISIBILITY };
    this.headerVisibility.set(next);
    this.persistHeaderVisibilityToStorage(next);
    this.showToast('Все кнопки шапки показаны');
  }

  setTheme(id: ThemeId): void {
    this.theme.set(id);
  }

  onFontChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    this.fontId.set(getFontOption(val).id);
  }

  onTableFontSizeChange(event: Event): void {
    const raw = Number((event.target as HTMLSelectElement).value);
    if (Number.isFinite(raw)) {
      this.tableFontSize.set(normalizeTableFontSize(raw));
    }
  }

  onInterfaceRadiusChange(event: Event): void {
    const raw = Number((event.target as HTMLSelectElement).value);
    this.interfaceRadius.set(normalizeInterfaceRadius(raw));
  }

  onPaperSizeChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    if (val === 'A3' || val === 'A4' || val === 'A5' || val === 'B4' || val === 'B5') {
      this.paperSize.set(val);
    }
  }

  onOrientationChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value;
    if (val === 'landscape' || val === 'portrait') {
      this.orientation.set(val);
    }
  }

  onDensityChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const val = select.value;
    if (val === 'standard' || val === 'compact' || val === 'large') {
      this.densityMode.set(val);
    }
  }

  onInsolubleThresholdInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    this.updateInsolubleThreshold(raw);
  }

  onSolubleThresholdInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    this.updateSolubleThreshold(raw);
  }

  private updateInsolubleThreshold(raw: number): void {
    if (!Number.isFinite(raw)) {
      return;
    }
    this.thresholds.update((prev) => {
      const insoluble = Math.max(0, Math.min(0.98, Math.round(raw * 100) / 100));
      const soluble = Math.max(prev.soluble, Math.min(1, Math.round((insoluble + 0.02) * 100) / 100));
      return normalizeThresholds({ insoluble, soluble });
    });
  }

  private updateSolubleThreshold(raw: number): void {
    if (!Number.isFinite(raw)) {
      return;
    }
    this.thresholds.update((prev) => {
      const soluble = Math.max(0.02, Math.min(1, Math.round(raw * 100) / 100));
      const insoluble = Math.min(prev.insoluble, Math.max(0, Math.round((soluble - 0.02) * 100) / 100));
      return normalizeThresholds({ insoluble, soluble });
    });
  }

  startThresholdManual(field: ThresholdField): void {
    this.editingThresholdField.set(field);
    this.thresholdManualControl.setValue(this.thresholds()[field].toFixed(2));
    if (this.isBrowser) {
      const inputId =
        field === 'insoluble' ? 'threshold-insoluble-manual' : 'threshold-soluble-manual';
      window.setTimeout(() => {
        const el = document.getElementById(inputId) as HTMLInputElement | null;
        el?.focus();
        el?.select();
      }, 0);
    }
  }

  commitThresholdManual(field: ThresholdField): void {
    if (this.editingThresholdField() !== field) {
      return;
    }
    const rawText = this.thresholdManualControl.value.trim().replace(',', '.');
    const parsed = Number(rawText);
    this.editingThresholdField.set(null);
    if (!rawText || !Number.isFinite(parsed)) {
      return;
    }
    if (field === 'insoluble') {
      this.updateInsolubleThreshold(parsed);
    } else {
      this.updateSolubleThreshold(parsed);
    }
  }

  cancelThresholdManual(): void {
    this.editingThresholdField.set(null);
  }

  resetThresholds(): void {
    this.thresholds.set({ ...DEFAULT_THRESHOLDS });
    this.showToast('Доли легенды сброшены (0.25 / 0.50 / 0.25)');
  }

  onStatusColorChange(status: EditableStatus, event: Event): void {
    const color = (event.target as HTMLInputElement).value;
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) {
      return;
    }
    this.statusBackgrounds.update((prev) => ({
      ...prev,
      [status]: color.toUpperCase(),
    }));
    if (!this.showSolubilityColors()) {
      this.showSolubilityColors.set(true);
    }
  }

  resetStatusColors(): void {
    this.statusBackgrounds.set({ ...DEFAULT_STATUS_BACKGROUNDS });
    this.showToast('Цвета статусов сброшены');
  }

  onToggleFormulas(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.showFormulas.set(input.checked);
  }

  onToggleSolubilityColors(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.showSolubilityColors.set(input.checked);
  }

  onTogglePrecipitateColors(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.showPrecipitateColors.set(input.checked);
  }

  onToggleActivitySeries(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.showActivitySeries.set(input.checked);
  }

  onToggleActivityIntervals(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.showActivityIntervals.set(input.checked);
  }

  // Activity Series & Interval Editor methods
  onAvailableMetalChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.selectedAvailableMetalId.set(id);
  }

  addActivityMetal(): void {
    const id = this.availableMetalControl.value || this.activeAvailableMetalId();
    if (!id) {
      return;
    }
    this.activityIds.update((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  moveActivityMetal(index: number, delta: -1 | 1): void {
    this.activityIds.update((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) {
        return prev;
      }
      const next = [...prev];
      const tmp = next[index];
      next[index] = next[target];
      next[target] = tmp;
      return next;
    });
  }

  removeActivityMetal(id: string): void {
    this.activityIds.update((prev) => prev.filter((item) => item !== id));
    this.selectedAvailableMetalId.set(id);
  }

  onSelectRule(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.selectRuleById(id);
  }

  selectRuleById(id: string): void {
    this.selectedRuleId.set(id);
    this.rulePickerControl.setValue(id, { emitEvent: false });
    const rule = this.activityRules().find((r) => r.id === id) ?? null;
    this.syncRuleEditorFromRule(rule);
  }

  toggleRuleMember(metalId: string): void {
    this.ruleMembersDraft.update((prev) =>
      prev.includes(metalId)
        ? prev.filter((id) => id !== metalId)
        : [...prev, metalId],
    );
  }

  stepRuleLevel(delta: -1 | 1): void {
    const maxLevel = this.maxRuleLevel();
    const current = Number(this.ruleEditorForm.controls.level.value ?? 1);
    const next = Math.max(1, Math.min(maxLevel, (Number.isFinite(current) ? Math.trunc(current) : 1) + delta));
    this.ruleEditorForm.controls.level.setValue(next);
    this.ruleLevelDraft.set(next);
  }

  onRuleFontSizeSelect(): void {
    const value = this.ruleEditorForm.controls.fontSize.value;
    const normalized =
      typeof value === 'number' ? normalizeActivityLabelFontSize(value) : undefined;
    this.ruleFontSizeDraft.set(normalized ?? DEFAULT_ACTIVITY_LABEL_FONT_SIZE);
  }

  saveRuleEdits(): void {
    const targetId = this.activeRuleId();
    if (!targetId || this.ruleEditorForm.invalid) {
      return;
    }
    const raw = this.ruleEditorForm.getRawValue();
    const label = raw.label.trim().slice(0, 80);
    const shortLabel = (raw.shortLabel.trim() || label).slice(0, 48);
    const maxLevel = this.maxRuleLevel();
    const parsedLevel = Number.isFinite(Number(raw.level)) ? Math.trunc(Number(raw.level)) : 1;
    const level = Math.max(1, Math.min(maxLevel, parsedLevel));
    const color = /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color : '#3b7399';
    const fontSize =
      normalizeActivityLabelFontSize(Number(raw.fontSize)) ?? DEFAULT_ACTIVITY_LABEL_FONT_SIZE;
    const note = raw.note.trim().slice(0, 280);
    const members = [...this.ruleMembersDraft()];

    this.activityRules.update((rules) =>
      rules.map((r) =>
        r.id === targetId
          ? { ...r, label, shortLabel, level, color, fontSize, note, members }
          : r,
      ),
    );
    this.ruleEditorForm.controls.level.setValue(level, { emitEvent: false });
    this.ruleLevelDraft.set(level);
    this.ruleEditorForm.controls.fontSize.setValue(fontSize, { emitEvent: false });
    this.ruleFontSizeDraft.set(fontSize);
    this.showToast('Интервал обновлён');
  }

  addCustomActivityRule(): void {
    const existingRules = this.activityRules();
    const nextLevel = getMaxRuleLevel(existingRules);
    const customCount = existingRules.filter((r) => r.group === 'custom').length + 1;
    const id = `custom_${Date.now().toString(36)}`;
    const defaultMembers = this.activitySeries().slice(0, 4).map((m) => m.id);
    const newRule: ActivityRule = {
      id,
      group: 'custom',
      level: nextLevel,
      label: `Пользовательское правило ${customCount}`,
      shortLabel: `Правило ${customCount}`,
      members: defaultMembers,
      color: '#0f766e',
      fontSize: DEFAULT_ACTIVITY_LABEL_FONT_SIZE,
      note: 'Пользовательское правило для электрохимического ряда напряжений.',
    };
    this.activityRules.update((rules) => [...rules, newRule]);
    this.selectedRuleId.set(id);
    this.syncRuleEditorFromRule(newRule);
    if (!this.showActivitySeries()) {
      this.showActivitySeries.set(true);
    }
    if (!this.showActivityIntervals()) {
      this.showActivityIntervals.set(true);
    }
    this.showToast(`Добавлена новая рамка (уровень ${nextLevel})`);
  }

  deleteSelectedRule(ruleId: string): void {
    const nextRules = this.activityRules().filter((r) => r.id !== ruleId);
    this.activityRules.set(nextRules);
    const nextSelected = nextRules[0] ?? null;
    this.selectedRuleId.set(nextSelected?.id ?? '');
    this.syncRuleEditorFromRule(nextSelected);
    this.showToast('Рамка удалена');
  }

  resetActivityAll(): void {
    const defaults = ACTIVITY_RULES.map((rule) => ({ ...rule, members: [...rule.members] }));
    this.activityIds.set([...DEFAULT_ACTIVITY_SERIES_IDS]);
    this.activityRules.set(defaults);
    this.selectedRuleId.set(defaults[0].id);
    this.syncRuleEditorFromRule(defaults[0]);
    this.showToast('Ряд напряжений и интервалы сброшены');
  }

  // Modals: Custom Cation, Custom Anion, Share, Restore, Reset
  openCustomCationModal(): void {
    this.modalError.set('');
    this.customCationForm.reset({
      name: '',
      formula: '',
      charge: 1,
    });
    this.customCationFormulaValue.set('');
    this.customCationChargeValue.set(1);
    this.activeModal.set('custom-cation');
  }

  openCustomAnionModal(): void {
    this.modalError.set('');
    this.customAnionForm.reset({
      name: '',
      formula: '',
      charge: 1,
    });
    this.customAnionFormulaValue.set('');
    this.customAnionChargeValue.set(1);
    this.activeModal.set('custom-anion');
  }

  submitCustomCation(): void {
    const raw = this.customCationForm.getRawValue();
    const res = validateCustomIon({
      kind: 'cation',
      name: raw.name,
      formula: raw.formula,
      charge: Number(raw.charge),
    });
    if (!res.ok || !res.cation) {
      this.modalError.set(res.error ?? 'Проверьте корректность данных катиона.');
      return;
    }

    const ion = res.cation;
    this.customCations.update((prev) => [...prev, ion]);
    this.selectedCationIds.update((prev) => [...prev, ion.id]);
    this.showToast(`Катион ${ion.name} добавлен в таблицу`);
    this.closeModal();
  }

  submitCustomAnion(): void {
    const raw = this.customAnionForm.getRawValue();
    const res = validateCustomIon({
      kind: 'anion',
      name: raw.name,
      formula: raw.formula,
      charge: Number(raw.charge),
    });
    if (!res.ok || !res.anion) {
      this.modalError.set(res.error ?? 'Проверьте корректность данных аниона.');
      return;
    }

    const ion = res.anion;
    this.customAnions.update((prev) => [...prev, ion]);
    this.selectedAnionIds.update((prev) => [...prev, ion.id]);
    this.showToast(`Анион ${ion.name} добавлен в таблицу`);
    this.closeModal();
  }

  async openShareModal(): Promise<void> {
    this.modalError.set('');
    try {
      const code = await encodeShareCode(this.buildCurrentConfig());
      this.shareCodeText.set(code);
      this.activeModal.set('share');
      if (this.isBrowser) {
        try {
          window.history.replaceState(null, '', `#s=${code}`);
        } catch {
          // Ignore history restriction
        }
      }
    } catch {
      this.showToast('Не удалось сформировать код конфигурации');
    }
  }

  async copyShareCode(): Promise<void> {
    const code = this.shareCodeText();
    if (!code || !this.isBrowser) {
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      this.showToast('Код скопирован в буфер обмена');
    } catch {
      this.showToast('Скопируйте код вручную из поля');
    }
  }

  async copyShareLink(): Promise<void> {
    const code = this.shareCodeText();
    if (!code || !this.isBrowser) {
      return;
    }
    const baseUrl = window.location.href.split('#')[0];
    const url = `${baseUrl}#s=${code}`;
    try {
      await navigator.clipboard.writeText(url);
      this.showToast('Ссылка #s=… скопирована');
    } catch {
      this.showToast('Не удалось скопировать ссылку автоматически');
    }
  }

  openRestoreModal(): void {
    this.modalError.set('');
    this.pendingRestoreConfig.set(null);
    this.pendingRestoreMode.set('full');
    this.restoreCodeForm.reset({ codeText: '' });
    this.activeModal.set('restore');
  }

  async submitRestoreCode(): Promise<void> {
    const raw = this.restoreCodeForm.getRawValue().codeText;
    const hasShareParam = /(?:^|[#?&])s=[0-9A-Za-z]{10,}/i.test(raw);
    const vitalKey = !hasShareParam ? extractVitalDataKey(raw) : '';
    const extracted = extractShareCode(raw);

    if (vitalKey && (!extracted || extracted.length <= 38)) {
      try {
        const decoded = decodeVitalDataKey(vitalKey, this.buildCurrentConfig());
        this.modalError.set('');
        this.pendingRestoreMode.set('vital');
        this.pendingRestoreConfig.set(decoded);
        return;
      } catch (err) {
        if (!extracted) {
          this.modalError.set(
            err instanceof Error ? err.message : 'Не удалось расшифровать ключ данных.',
          );
          return;
        }
      }
    }

    if (extracted) {
      try {
        const decoded = await decodeShareCode(extracted);
        this.modalError.set('');
        this.pendingRestoreMode.set('full');
        this.pendingRestoreConfig.set(decoded);
      } catch (err) {
        this.modalError.set(
          err instanceof Error ? err.message : 'Не удалось расшифровать код конфигурации.',
        );
      }
      return;
    }

    this.modalError.set('Не найден корректный ключ данных (38 или 29 символов), буквенно-цифровой код или параметр #s=…');
  }

  cancelRestoreConfirm(): void {
    this.pendingRestoreConfig.set(null);
    this.modalError.set('');
  }

  confirmRestoreCode(): void {
    const pending = this.pendingRestoreConfig();
    if (!pending) {
      return;
    }
    if (this.pendingRestoreMode() === 'vital') {
      // Restore ONLY vital table data; keep theme, font, paper settings, colors, toggles, and UI intact.
      this.selectedCationIds.set([...pending.metals]);
      this.selectedAnionIds.set([...pending.anions]);
      this.activityIds.set([...pending.activity]);
      this.thresholds.set({ ...pending.threshold });
      this.inspectedKey.set(null);
      this.editingCellKey.set(null);
      if (this.initialized) {
        this.persistConfigToStorage(this.buildCurrentConfig());
      }
      this.closeModal();
      this.showToast('Жизненно важные данные восстановлены (оформление сохранено)');
      return;
    }
    this.applyConfig(pending);
    this.closeModal();
    this.showToast('Конфигурация успешно восстановлена');
  }

  openConfirmAction(kind: ConfirmActionKind): void {
    this.modalError.set('');
    this.pendingConfirmAction.set(kind);
    this.activeModal.set('confirm-action');
  }

  openResetConfirmModal(): void {
    this.openConfirmAction('reset-all');
  }

  executeConfirmedAction(): void {
    const kind = this.pendingConfirmAction();
    if (!kind) {
      return;
    }
    switch (kind) {
      case 'reset-all':
        this.confirmResetAll();
        return;
      case 'clear-all':
        this.clearAll();
        this.closeModal();
        this.showToast('Таблица очищена');
        return;
      case 'clear-cations':
        this.clearCations();
        this.closeModal();
        this.showToast('Все катионы убраны из таблицы');
        return;
      case 'clear-anions':
        this.clearAnions();
        this.closeModal();
        this.showToast('Все анионы убраны из таблицы');
        return;
      case 'reset-thresholds':
        this.resetThresholds();
        this.closeModal();
        return;
      case 'reset-activity':
        this.resetActivityAll();
        this.closeModal();
        return;
      case 'delete-saved-table': {
        const targetId = this.pendingDeleteTableId();
        if (targetId) {
          this.deleteSavedTableById(targetId);
        }
        this.closeModal();
        return;
      }
    }
  }

  confirmResetAll(): void {
    this.applyConfig(createDefaultConfig());
    this.activeSavedTableId.set(null);
    this.activeFipiPreset.set(FIPI_PRESET_IDS.new);
    if (this.isBrowser && window.location.hash.includes('s=')) {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      } catch {
        // Ignore history restriction
      }
    }
    this.closeModal();
    this.showToast('Настройки сброшены к стандарту ФИПИ');
  }

  closeModal(): void {
    this.activeModal.set(null);
    this.editingCellKey.set(null);
    this.pendingConfirmAction.set(null);
    this.pendingDeleteTableId.set(null);
    this.pendingRestoreConfig.set(null);
    this.modalError.set('');
  }

  openCellEditor(cationId: string, anionId: string): void {
    const key = `${cationId}|${anionId}`;
    const existing = this.cellOverrides()[key] ?? null;
    const cell = this.matrixRows()
      .find((r) => r.anion.id === anionId)
      ?.cells.find((c) => c.cation.id === cationId);

    const fallbackColor =
      existing?.color ??
      cell?.solubility.precipitateColor ??
      (/^#[0-9a-fA-F]{6}$/.test(cell?.bgColor ?? '') ? cell!.bgColor : '#F5F4EF');

    this.modalError.set('');
    this.editingCellKey.set({ cationId, anionId });
    this.inspectedKey.set({ cationId, anionId });
    this.cellEditorHasCustomColor.set(Boolean(existing?.color));
    this.cellEditorForm.setValue({
      status: existing?.status ?? '',
      color: fallbackColor,
      trivialName: existing?.trivialName ?? '',
      product: existing?.product ?? cell?.solubility.productFormula ?? '',
      conditions: existing?.conditions ?? '',
    });
    this.activeModal.set('cell-editor');
  }

  setCellEditorStatus(status: EditableStatus | ''): void {
    this.cellEditorForm.controls.status.setValue(status);
  }

  onCellColorPick(): void {
    this.cellEditorHasCustomColor.set(true);
  }

  onToggleCellCustomColor(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.cellEditorHasCustomColor.set(checked);
  }

  submitCellEditor(): void {
    const target = this.editingCellKey();
    if (!target) {
      return;
    }
    const key = `${target.cationId}|${target.anionId}`;
    const raw = this.cellEditorForm.getRawValue();
    const status = isEditableStatus(raw.status) ? raw.status : undefined;
    const color =
      this.cellEditorHasCustomColor() && /^#[0-9a-fA-F]{6}$/.test(raw.color)
        ? raw.color.toUpperCase()
        : undefined;
    const trivialName = raw.trivialName.trim().slice(0, 120) || undefined;
    const product = raw.product.trim().slice(0, 60) || undefined;
    const conditions = raw.conditions.trim().slice(0, 180) || undefined;

    this.cellOverrides.update((prev) => {
      const next: Record<string, CellOverride> = { ...prev };
      if (!status && !color && !trivialName && !product && !conditions) {
        delete next[key];
      } else {
        next[key] = {
          ...(status ? { status } : {}),
          ...(color ? { color } : {}),
          ...(trivialName ? { trivialName } : {}),
          ...(product ? { product } : {}),
          ...(conditions ? { conditions } : {}),
        };
      }
      return next;
    });
    this.persistConfigToStorage(this.buildCurrentConfig());
    this.closeModal();
    this.showToast('Параметры ячейки сохранены');
  }

  resetEditingCell(): void {
    const target = this.editingCellKey();
    if (!target) {
      return;
    }
    this.resetCellOverride(target.cationId, target.anionId);
    this.closeModal();
  }

  resetCellOverride(cationId: string, anionId: string): void {
    const key = `${cationId}|${anionId}`;
    this.cellOverrides.update((prev) => {
      if (!(key in prev)) {
        return prev;
      }
      const next: Record<string, CellOverride> = { ...prev };
      delete next[key];
      return next;
    });
    this.persistConfigToStorage(this.buildCurrentConfig());
    this.showToast('Ячейка сброшена к справочнику');
  }

  legendBg(status: SolubilityStatus): string {
    if (!this.showSolubilityColors() || status === 'W') {
      return this.currentTheme().paper;
    }
    return this.statusBackgrounds()[status];
  }

  legendInk(status: SolubilityStatus): string {
    if (!this.showSolubilityColors() || status === 'W') {
      return this.currentTheme().ink;
    }
    return contrastInkForHex(this.statusBackgrounds()[status]);
  }

  intervalTint(hex: string): string {
    const clean = hex.replace('#', '');
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
      return 'rgba(24, 24, 27, 0.08)';
    }
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const alpha = this.currentTheme().isDark ? 0.28 : 0.14;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  inspectCell(cationId: string, anionId: string): void {
    const current = this.inspectedKey();
    if (current?.cationId === cationId && current?.anionId === anionId) {
      this.inspectedKey.set(null);
    } else {
      this.inspectedKey.set({ cationId, anionId });
    }
  }

  closeInspector(): void {
    this.inspectedKey.set(null);
  }

  setHoveredCell(cationId: string, anionId: string): void {
    this.hoveredColId.set(cationId);
    this.hoveredRowId.set(anionId);
  }

  clearHoveredCell(): void {
    this.hoveredColId.set(null);
    this.hoveredRowId.set(null);
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  toggleHeaderCollapsed(): void {
    this.headerCollapsed.update((v) => !v);
  }

  onEscapeKey(): void {
    if (this.editingThresholdField() !== null) {
      this.cancelThresholdManual();
      return;
    }
    if (this.activeModal() !== null) {
      this.closeModal();
      return;
    }
    if (this.inspectedKey() !== null) {
      this.inspectedKey.set(null);
    }
  }

  onHashChange(): void {
    if (this.isBrowser) {
      void this.tryLoadFromLocationHash();
    }
  }

  onReferenceAreaToggle(event: Event): void {
    const details = event.target;
    if (details instanceof HTMLDetailsElement) {
      this.referenceAreaOpen.set(details.open);
    }
  }

  @HostListener('click', ['$event'])
  onExternalLinkClick(event: MouseEvent): void {
    if (!this.isBrowser || !window.electronApi?.isElectron || !window.electronApi.openExternal) {
      return;
    }
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const anchor = target.closest<HTMLAnchorElement>('a[target="_blank"]');
    if (!anchor) {
      return;
    }
    event.preventDefault();
    void window.electronApi.openExternal(anchor.href).catch(() => undefined);
  }

  printTable(): void {
    if (!this.isBrowser || !this.hasMatrix()) {
      return;
    }
    this.modalError.set('');
    try {
      const canvases = renderSheetPrintPages(this.buildExportInput());
      const pages: PrintPreviewPage[] = canvases.map((canvas, idx) => ({
        index: idx + 1,
        title:
          idx === 0
            ? 'Таблица растворимости и ряд напряжений'
            : 'Справочник тривиальных названий веществ',
        dataUrl: canvas.toDataURL('image/jpeg', 0.94),
        width: canvas.width,
        height: canvas.height,
      }));
      this.printPreviewPages.set(pages);
      this.activeModal.set('print-preview');
    } catch {
      this.printPreviewPages.set([]);
      this.modalError.set('Не удалось сформировать страницы предпросмотра.');
      this.activeModal.set('print-preview');
    }
  }

  async executePrintFromPreview(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }
    const electronBridge = window.electronApi;
    if (electronBridge?.printSheet) {
      try {
        const printed = await electronBridge.printSheet({
          landscape: this.orientation() === 'landscape',
          pageSize: this.paperSize(),
          dataUrls: this.printPreviewPages().map((page) => page.dataUrl),
        });
        if (printed) {
          this.closeModal();
          return;
        }
      } catch {
        // Fall back to iframe / window print below
      }
    }

    const pages = this.printPreviewPages();
    if (pages.length === 0) {
      try {
        window.print();
      } catch {
        this.modalError.set(
          'Браузер заблокировал диалог печати. Используйте «Скачать PDF».',
        );
      }
      return;
    }

    const frame = document.createElement('iframe');
    frame.setAttribute('aria-hidden', 'true');
    frame.style.position = 'fixed';
    frame.style.right = '0';
    frame.style.bottom = '0';
    frame.style.width = '1px';
    frame.style.height = '1px';
    frame.style.border = '0';
    frame.style.opacity = '0';
    frame.style.pointerEvents = 'none';
    document.body.appendChild(frame);

    const doc = frame.contentDocument;
    const win = frame.contentWindow;
    if (!doc || !win) {
      frame.remove();
      try {
        window.print();
      } catch {
        this.modalError.set(
          'Встроенное окно ограничивает прямую печать. Скачайте PDF и распечатайте его.',
        );
      }
      return;
    }

    const styleEl = doc.createElement('style');
    styleEl.textContent = `@page { size: ${this.paperSize()} ${this.orientation()}; margin: 0; }
      html, body { margin: 0; padding: 0; background: #fff; }
      .print-page { page-break-after: always; break-after: page; width: 100%; display: flex; justify-content: center; align-items: flex-start; }
      .print-page:last-child { page-break-after: auto; break-after: auto; }
      .print-page img { width: 100%; height: auto; display: block; }`;
    doc.head.appendChild(styleEl);

    for (const page of pages) {
      const wrap = doc.createElement('div');
      wrap.className = 'print-page';
      const img = doc.createElement('img');
      img.src = page.dataUrl;
      img.alt = page.title;
      wrap.appendChild(img);
      doc.body.appendChild(wrap);
    }

    let cleaned = false;
    const cleanup = (): void => {
      if (cleaned) {
        return;
      }
      cleaned = true;
      frame.remove();
    };

    win.addEventListener('afterprint', cleanup, { once: true });
    window.setTimeout(cleanup, 60000);

    window.setTimeout(() => {
      try {
        win.focus();
        win.print();
      } catch {
        cleanup();
        try {
          window.print();
        } catch {
          this.modalError.set(
            'Печать заблокирована политикой iframe. Нажмите «Скачать PDF» для печати.',
          );
        }
      }
    }, 60);
  }

  private buildExportInput() {
    const fontOpt = this.currentFont();
    return {
      cations: this.selectedCations(),
      rows: this.matrixRows(),
      showFormulas: this.showFormulas(),
      showSolubilityColors: this.showSolubilityColors(),
      showActivitySeries: this.showActivitySeries(),
      showActivityIntervals: this.showActivityIntervals(),
      activitySeries: this.activitySeries(),
      activityLanes: this.activityLanes(),
      statusBgMap: { ...this.statusBackgrounds(), W: this.currentTheme().paper },
      paperSize: this.paperSize(),
      orientation: this.orientation(),
      densityMode: this.densityMode(),
      fontCss: fontOpt.css,
      wordFont: fontOpt.wordFont,
      tableFontSize: this.tableFontSize(),
      theme: this.currentTheme(),
    };
  }

  getCurrentExportFilename(ext: 'docx' | 'pdf' | 'csv'): string {
    const key = encodeVitalDataKey(this.buildCurrentConfig());
    return buildSafeExportFilename('solubility-table', ext, key);
  }

  exportWord(): void {
    if (!this.isBrowser || !this.hasMatrix()) {
      return;
    }
    const bytes = buildDocxBytes(this.buildExportInput());
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    this.triggerDownload(blob, this.getCurrentExportFilename('docx'));
  }

  exportPdf(): void {
    if (!this.isBrowser || !this.hasMatrix() || this.isExportingPdf()) {
      return;
    }
    this.isExportingPdf.set(true);
    try {
      const bytes = exportSheetToPdfBytes(this.buildExportInput());
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const blob = new Blob([buffer], { type: 'application/pdf' });
      this.triggerDownload(blob, this.getCurrentExportFilename('pdf'));
    } finally {
      this.isExportingPdf.set(false);
    }
  }

  exportCsv(): void {
    if (!this.isBrowser || !this.hasMatrix()) {
      return;
    }
    const bytes = buildCsvBytes(this.buildExportInput());
    const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const blob = new Blob([buffer], { type: 'text/csv;charset=utf-8' });
    this.triggerDownload(blob, this.getCurrentExportFilename('csv'));
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  private async tryLoadFromLocationHash(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }
    const code = extractShareCode(window.location.hash || window.location.search);
    if (!code) {
      return;
    }
    try {
      const decoded = await decodeShareCode(code);
      this.applyConfig(decoded);
      this.showToast('Конфигурация загружена из ссылки');
    } catch {
      this.showToast('Ссылка конфигурации #s=… повреждена');
    }
  }

  private loadPersistedConfig(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      const safe = sanitizePersistedConfig(parsed);
      this.applyConfig(safe);
    } catch {
      // Corrupt storage falls back cleanly to default FIPI configuration
    }
  }

  private loadSavedTablesFromStorage(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_SAVED_TABLES_KEY);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      this.savedTables.set(sanitizeSavedTables(parsed));
    } catch {
      // Ignore corrupt saved tables
    }
  }

  private loadHeaderVisibilityFromStorage(): void {
    try {
      const raw = window.localStorage.getItem(STORAGE_HEADER_UI_KEY);
      if (!raw) {
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      this.headerVisibility.set(sanitizeHeaderUiVisibility(parsed));
    } catch {
      // Ignore corrupt header visibility state
    }
  }
}
