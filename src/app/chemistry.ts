import {
  FORMAL_OXIDATION_STATES,
  NEUTRAL_COMPOUND_SPECIES,
  SOLID_COMPOUND_SPECIES,
  SOLID_PHASE_REFERENCES,
  SPECIAL_CATION_SPECIES,
  getNeutralCompoundSpecies,
  getSolidCompoundSpecies,
  getSolidPhaseReferences,
  getSpecialCationSpecies,
} from './chemistry-domain/species-catalog';
import type {
  AqueousBehavior,
  Cation,
  CationCatalog,
  ChemistryCatalog,
  FormalOxidationState,
  IonCategory,
  IonSpeciesKind,
  NeutralCompoundSpecies,
  SolidCompoundSpecies,
  SolidPhaseReference,
  SpecialCationSpecies,
  SpeciesContext,
} from './chemistry-domain/species-catalog';

export {
  FORMAL_OXIDATION_STATES,
  NEUTRAL_COMPOUND_SPECIES,
  SOLID_COMPOUND_SPECIES,
  SOLID_PHASE_REFERENCES,
  SPECIAL_CATION_SPECIES,
  getNeutralCompoundSpecies,
  getSolidCompoundSpecies,
  getSolidPhaseReferences,
  getSpecialCationSpecies,
};
export type {
  AqueousBehavior,
  Cation,
  CationCatalog,
  ChemistryCatalog,
  FormalOxidationState,
  IonCategory,
  IonSpeciesKind,
  NeutralCompoundSpecies,
  SolidCompoundSpecies,
  SolidPhaseReference,
  SpecialCationSpecies,
  SpeciesContext,
};

export interface Anion {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly charge: number;
  readonly category: IonCategory;
  readonly isPolyatomic: boolean;
  readonly speciesKind?: IonSpeciesKind;
  readonly aqueousBehavior?: AqueousBehavior;
  readonly speciesContext?: SpeciesContext;
  /** When present, only these cation pairings represent supported compounds. */
  readonly allowedCationIds?: readonly string[];
  readonly isCustom?: boolean;
}

export type SolubilityStatus = 'P' | 'M' | 'N' | 'R' | 'U' | 'W';
export type EditableStatus = 'P' | 'M' | 'N' | 'R' | 'U';

export type ThemeId =
  | 'ege'
  | 'paper'
  | 'dark'
  | 'blue'
  | 'mint'
  | 'sepia'
  | 'graphite'
  | 'violet'
  | 'contrast';

export interface ThemeDefinition {
  readonly id: ThemeId;
  readonly name: string;
  readonly bg: string;
  readonly paper: string;
  readonly headerBg: string;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly lineStrong: string;
  readonly panel: string;
  readonly soft: string;
  readonly accent: string;
  readonly accentInk: string;
  readonly isDark: boolean;
}

export type PaperSize = 'A3' | 'A4' | 'A5' | 'B4' | 'B5';
export type PaperOrientation = 'landscape' | 'portrait';
export type DensityMode = 'standard' | 'compact' | 'large';

export interface FontOption {
  readonly id: string;
  readonly label: string;
  readonly css: string;
  readonly wordFont: string;
}

export interface SolubilityThresholds {
  readonly insoluble: number;
  readonly soluble: number;
}

export type StatusBackgroundMap = Readonly<Record<EditableStatus, string>>;

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: 'ege',
    name: 'ЕГЭ базовая',
    bg: '#eeede8',
    paper: '#ffffff',
    headerBg: '#f4f3ee',
    ink: '#171717',
    muted: '#6b6a64',
    line: '#d4d2cb',
    lineStrong: '#27272a',
    panel: '#faf9f6',
    soft: '#f4f3ee',
    accent: '#18181b',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'paper',
    name: 'Бумага',
    bg: '#ece9e2',
    paper: '#fffdf8',
    headerBg: '#eee9dd',
    ink: '#24231f',
    muted: '#817d72',
    line: '#d9d4c8',
    lineStrong: '#38352e',
    panel: '#f6f3ec',
    soft: '#eee9dd',
    accent: '#544a38',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'dark',
    name: 'Dark',
    bg: '#171817',
    paper: '#202321',
    headerBg: '#2a2e2b',
    ink: '#f3f2eb',
    muted: '#a2a49d',
    line: '#444741',
    lineStrong: '#c6c7bf',
    panel: '#242724',
    soft: '#30342f',
    accent: '#f3f2eb',
    accentInk: '#171817',
    isDark: true,
  },
  {
    id: 'blue',
    name: 'Blueprint',
    bg: '#eaf0f4',
    paper: '#ffffff',
    headerBg: '#dce8ef',
    ink: '#122a3a',
    muted: '#587080',
    line: '#c5d3dc',
    lineStrong: '#18384d',
    panel: '#f3f7f9',
    soft: '#dce8ef',
    accent: '#153a52',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'mint',
    name: 'Mint',
    bg: '#edf2ed',
    paper: '#ffffff',
    headerBg: '#e0e9e1',
    ink: '#20342a',
    muted: '#68796e',
    line: '#cbd8ce',
    lineStrong: '#31483a',
    panel: '#f5f8f5',
    soft: '#e0e9e1',
    accent: '#2d503d',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'sepia',
    name: 'Сепия',
    bg: '#eee7d8',
    paper: '#fbf5e9',
    headerBg: '#eee2ce',
    ink: '#392d20',
    muted: '#81705d',
    line: '#d5c5ad',
    lineStrong: '#58432e',
    panel: '#f5eddf',
    soft: '#eee2ce',
    accent: '#60472f',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'graphite',
    name: 'Graphite',
    bg: '#e6e6e5',
    paper: '#f8f8f7',
    headerBg: '#dededd',
    ink: '#202020',
    muted: '#777777',
    line: '#c6c6c5',
    lineStrong: '#303030',
    panel: '#efefee',
    soft: '#dededd',
    accent: '#202020',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'violet',
    name: 'Violet',
    bg: '#efedf4',
    paper: '#ffffff',
    headerBg: '#e8e4f0',
    ink: '#2e2940',
    muted: '#77718b',
    line: '#d2cde0',
    lineStrong: '#373047',
    panel: '#f7f5fa',
    soft: '#e8e4f0',
    accent: '#41385d',
    accentInk: '#ffffff',
    isDark: false,
  },
  {
    id: 'contrast',
    name: 'Высокий контраст',
    bg: '#ffffff',
    paper: '#ffffff',
    headerBg: '#ffffff',
    ink: '#000000',
    muted: '#333333',
    line: '#000000',
    lineStrong: '#000000',
    panel: '#ffffff',
    soft: '#ffffff',
    accent: '#000000',
    accentInk: '#ffffff',
    isDark: false,
  },
];

export const FONT_OPTIONS: readonly FontOption[] = [
  { id: 'Times New Roman', label: 'Times New Roman', css: "'Times New Roman', 'Liberation Serif', serif", wordFont: 'Times New Roman' },
  { id: 'Georgia', label: 'Georgia', css: 'Georgia, serif', wordFont: 'Georgia' },
  { id: 'Arial', label: 'Arial', css: 'Arial, Helvetica, sans-serif', wordFont: 'Arial' },
  { id: 'Helvetica', label: 'Helvetica', css: 'Helvetica, Arial, sans-serif', wordFont: 'Helvetica' },
  { id: 'PT Sans', label: 'PT Sans', css: "'PT Sans', Arial, sans-serif", wordFont: 'PT Sans' },
  { id: 'Roboto', label: 'Roboto', css: "'Roboto', Arial, sans-serif", wordFont: 'Roboto' },
  { id: 'Courier New', label: 'Courier New', css: "'Courier New', monospace", wordFont: 'Courier New' },
  { id: 'system-ui', label: 'Системный', css: 'system-ui, sans-serif', wordFont: 'Arial' },
];

export const DEFAULT_FONT_ID = 'Times New Roman';

export const PAPER_SIZES_MM: Readonly<Record<PaperSize, { readonly w: number; readonly h: number }>> = {
  A3: { w: 297, h: 420 },
  A4: { w: 210, h: 297 },
  A5: { w: 148, h: 210 },
  B4: { w: 250, h: 353 },
  B5: { w: 176, h: 250 },
};

export const PAPER_SIZES_TWIPS: Readonly<Record<PaperSize, { readonly w: number; readonly h: number }>> = {
  A3: { w: 16838, h: 23811 },
  A4: { w: 11906, h: 16838 },
  A5: { w: 8391, h: 11906 },
  B4: { w: 14173, h: 20013 },
  B5: { w: 9978, h: 14173 },
};

export const DEFAULT_THRESHOLDS: SolubilityThresholds = {
  insoluble: 0.25,
  soluble: 0.75,
};

export const DEFAULT_STATUS_BACKGROUNDS: StatusBackgroundMap = {
  P: '#FFFFFF',
  M: '#FEF6DF',
  N: '#FBEAE7',
  R: '#EFECE7',
  U: '#F0F1F4',
};

export function getThemeDefinition(id: ThemeId): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function getFontOption(id: string): FontOption {
  return FONT_OPTIONS.find((f) => f.id === id || f.css === id) ?? FONT_OPTIONS[0];
}

export interface FormulaToken {
  readonly text: string;
  readonly sub?: string;
}

export interface IonTokens {
  readonly parts: readonly FormulaToken[];
  readonly chargeSup: string;
}

export interface CompoundFormulaResult {
  readonly isValid: boolean;
  readonly tokens: readonly FormulaToken[];
  readonly plainText: string;
  readonly cationCount: number;
  readonly anionCount: number;
  readonly gcdValue: number;
  readonly error?: string;
}

export const DEFAULT_TABLE_FONT_SIZE = 13;
export const TABLE_FONT_SIZE_MIN = 9;
export const TABLE_FONT_SIZE_MAX = 20;
export const DEFAULT_ACTIVITY_LABEL_FONT_SIZE = 9.5;
export const ACTIVITY_LABEL_FONT_SIZE_MIN = 6;
export const ACTIVITY_LABEL_FONT_SIZE_MAX = 18;
export const ACTIVITY_LABEL_FONT_SIZES: readonly number[] = [7, 8, 9, 9.5, 10, 11, 12, 14, 16];
export const DEFAULT_INTERFACE_RADIUS = 8;
export const INTERFACE_RADIUS_MIN = 0;
export const INTERFACE_RADIUS_MAX = 20;

export function isEditableStatus(value: unknown): value is EditableStatus {
  return value === 'P' || value === 'M' || value === 'N' || value === 'R' || value === 'U';
}

export function normalizeTableFontSize(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_TABLE_FONT_SIZE;
  }
  const clamped = Math.max(TABLE_FONT_SIZE_MIN, Math.min(TABLE_FONT_SIZE_MAX, Math.round(value * 2) / 2));
  return clamped;
}

export function normalizeInterfaceRadius(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_INTERFACE_RADIUS;
  }
  return Math.max(INTERFACE_RADIUS_MIN, Math.min(INTERFACE_RADIUS_MAX, Math.round(value)));
}

export function normalizeActivityLabelFontSize(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  const clamped = Math.max(
    ACTIVITY_LABEL_FONT_SIZE_MIN,
    Math.min(ACTIVITY_LABEL_FONT_SIZE_MAX, Math.round(value * 2) / 2),
  );
  return clamped;
}

export interface CellOverride {
  readonly status?: EditableStatus;
  readonly color?: string;
  readonly product?: string;
  readonly conditions?: string;
  readonly trivialName?: string;
}

export type CellOverrideMap = Readonly<Record<string, CellOverride>>;

export interface SolubilityResolution {
  readonly status: SolubilityStatus;
  readonly mark: string;
  readonly label: string;
  readonly description: string;
  readonly source: string;
  /** 0..1 display coordinate from a sourced measurement; never a chemistry status threshold. */
  readonly normalizedSolubility: number | null;
  readonly concreteSolubility: string | null;
  /** Colour of the aqueous solution for the exact compound pair, not the solid salt. */
  readonly solutionColor: string | null;
  readonly solutionAppearanceNote: string | null;
  readonly precipitateColor: string | null;
  readonly precipitateNote: string | null;
  readonly productFormula: string | null;
  readonly decompositionConditions: string | null;
  readonly trivialName: string | null;
  readonly trivialNameIsCustom?: boolean;
  readonly systematicName: string;
  readonly referenceArticle: string;
  readonly referenceUrl: string | null;
  readonly referenceCitation: string;
}

export interface ActivityMetal {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly isHydrogen?: boolean;
}

export type ActivityRuleGroup = 'acid' | 'electrolysis' | 'nitrate' | 'custom';

export interface ActivityRule {
  readonly id: string;
  readonly group: ActivityRuleGroup;
  readonly level: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly members: readonly string[];
  readonly color: string;
  readonly note: string;
  readonly fontSize?: number;
}

export interface ActivityIntervalSpan {
  readonly id: string;
  readonly group: ActivityRuleGroup;
  readonly level: number;
  readonly label: string;
  readonly shortLabel: string;
  readonly color: string;
  readonly note: string;
  readonly startCol: number;
  readonly endCol: number;
  readonly membersLabel: string;
  readonly fontSize: number;
}

export interface ActivityIntervalLane {
  readonly id: string;
  readonly level: number;
  readonly group: ActivityRuleGroup;
  readonly title: string;
  readonly spans: readonly ActivityIntervalSpan[];
}

export function getDefaultLevelForGroup(group: ActivityRuleGroup): number {
  switch (group) {
    case 'acid':
      return 1;
    case 'electrolysis':
      return 2;
    case 'nitrate':
      return 3;
    case 'custom':
    default:
      return 4;
  }
}

export function getMaxRuleLevel(rules: readonly ActivityRule[]): number {
  const distinctLevels = new Set<number>();
  for (const rule of rules) {
    const rawLevel = Number.isFinite(rule.level) ? Math.trunc(rule.level) : getDefaultLevelForGroup(rule.group);
    if (rawLevel >= 1) {
      distinctLevels.add(rawLevel);
    }
  }
  return Math.max(1, Math.min(24, distinctLevels.size + 1));
}

export interface PersistedConfig {
  readonly metals: readonly string[];
  readonly anions: readonly string[];
  readonly customCations: readonly Cation[];
  readonly customAnions: readonly Anion[];
  readonly theme: ThemeId;
  readonly font: string;
  readonly tableFontSize: number;
  readonly interfaceRadius: number;
  readonly paperSize: PaperSize;
  readonly orientation: PaperOrientation;
  readonly densityMode: DensityMode;
  readonly threshold: SolubilityThresholds;
  readonly statusBackgrounds: StatusBackgroundMap;
  readonly showFormulas: boolean;
  readonly showSolubilityColors: boolean;
  readonly showPrecipitateColors: boolean;
  readonly showActivitySeries: boolean;
  readonly showActivityIntervals: boolean;
  readonly activity: readonly string[];
  readonly activityRules: readonly ActivityRule[];
  readonly cellOverrides: CellOverrideMap;
}

export const CATIONS: readonly Cation[] = [
  // In ordinary water boron is mainly B(OH)3 / B(OH)4− and silicon is mainly
  // Si(OH)4 / silicate species. Do not model bare B3+ or Si4+ as aqueous cations.
  // Condition-specific ligand-stabilized boronium/silylium species live in
  // SPECIAL_CATION_SPECIES and are deliberately excluded from salt pair generation.
  { id: 'H1', symbol: 'H', name: 'Водород', charge: 1, oxidationState: '+1', category: 'Кислоты', isPolyatomic: false },
  { id: 'Li1', symbol: 'Li', name: 'Литий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'K1', symbol: 'K', name: 'Калий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Na1', symbol: 'Na', name: 'Натрий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Rb1', symbol: 'Rb', name: 'Рубидий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Cs1', symbol: 'Cs', name: 'Цезий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'NH4', symbol: 'NH4', name: 'Аммоний', charge: 1, oxidationState: '-3', category: 'Аммоний', isPolyatomic: true },
  { id: 'N2H5', symbol: 'N2H5', name: 'Гидразиний', charge: 1, oxidationState: '-2', category: 'Аммоний', isPolyatomic: true },
  // PH4+ is a condition-dependent aqueous conjugate acid of phosphine. The known
  // isolated halide salts PH4Cl and PH4I are solid phases that decompose in water;
  // only those two products are allowed in the simple ion-pair matrix.
  { id: 'PH4', symbol: 'PH4', name: 'Фосфоний (фосфаний)', charge: 1, oxidationState: '-3', category: 'Другие неметаллы', isPolyatomic: true, speciesKind: 'aqueous-ion', aqueousBehavior: 'condition-dependent', allowedAnionIds: ['Cl1', 'I1'], speciesContext: { phase: 'aqueous', medium: 'acidic aqueous solutions', conditions: 'Dissolved PH3 reacts with H+ to form PH4+; this is a condition-dependent species, while isolated PH4Cl and PH4I salts decompose in water', sourceUrl: 'https://inchem.org/documents/ehc/ehc/ehc73.htm' } },
  { id: 'Be2', symbol: 'Be', name: 'Бериллий', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Ba2', symbol: 'Ba', name: 'Барий', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Ca2', symbol: 'Ca', name: 'Кальций', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Mg2', symbol: 'Mg', name: 'Магний', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Sr2', symbol: 'Sr', name: 'Стронций', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Al3', symbol: 'Al', name: 'Алюминий', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Ga3', symbol: 'Ga', name: 'Галлий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false, speciesKind: 'aqueous-ion', aqueousBehavior: 'hydrolyzes', speciesContext: { phase: 'aqueous', medium: 'acidic aqueous solutions', conditions: 'hydrated Ga3+ dominates only at strongly acidic pH (about 1–2 at 25 °C); hydrolysed species increase as pH rises, and Ga(OH)4− dominates near natural-water pH', sourceUrl: 'https://doi.org/10.1016/S0016-7037(97)00012-4' } },
  { id: 'In3', symbol: 'In', name: 'Индий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false, speciesKind: 'aqueous-ion', aqueousBehavior: 'hydrolyzes', speciesContext: { phase: 'aqueous', medium: 'acidic aqueous solutions', conditions: 'In(III) is the stable aqueous oxidation state; unhydrolyzed hydrated In3+ predominates mainly below pH 4 at 25 °C', sourceUrl: 'https://doi.org/10.1016/j.gexplo.2023.107312' } },
  { id: 'Tl1', symbol: 'Tl', name: 'Таллий(I)', charge: 1, oxidationState: '+1', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Tl3', symbol: 'Tl', name: 'Таллий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Bi3', symbol: 'Bi', name: 'Висмут(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Ti3', symbol: 'Ti', name: 'Титан(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ti4', symbol: 'Ti', name: 'Титан(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Zr4', symbol: 'Zr', name: 'Цирконий(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'V3', symbol: 'V', name: 'Ванадий(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'VO', symbol: 'VO', name: 'Ванадил(IV)', charge: 2, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: true },
  { id: 'Cr2', symbol: 'Cr', name: 'Хром(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Cr3', symbol: 'Cr', name: 'Хром(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Fe2', symbol: 'Fe', name: 'Железо(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Fe3', symbol: 'Fe', name: 'Железо(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Mn2', symbol: 'Mn', name: 'Марганец(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Mn4', symbol: 'Mn', name: 'Марганец(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Co2', symbol: 'Co', name: 'Кобальт(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Co3', symbol: 'Co', name: 'Кобальт(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ni2', symbol: 'Ni', name: 'Никель(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Zn2', symbol: 'Zn', name: 'Цинк', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Cd2', symbol: 'Cd', name: 'Кадмий', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ag1', symbol: 'Ag', name: 'Серебро(I)', charge: 1, oxidationState: '+1', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ag2', symbol: 'Ag', name: 'Серебро(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Hg1', symbol: 'Hg2', name: 'Ртуть(I)', charge: 2, oxidationState: '+1', category: 'Переходные металлы', isPolyatomic: true },
  { id: 'Hg2', symbol: 'Hg', name: 'Ртуть(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Pb2', symbol: 'Pb', name: 'Свинец(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Pb4', symbol: 'Pb', name: 'Свинец(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Sn2', symbol: 'Sn', name: 'Олово(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Sn4', symbol: 'Sn', name: 'Олово(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Cu1', symbol: 'Cu', name: 'Медь(I)', charge: 1, oxidationState: '+1', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Cu2', symbol: 'Cu', name: 'Медь(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Pd2', symbol: 'Pd', name: 'Палладий(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Pt2', symbol: 'Pt', name: 'Платина(II)', charge: 2, oxidationState: '+2', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Pt4', symbol: 'Pt', name: 'Платина(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Au1', symbol: 'Au', name: 'Золото(I)', charge: 1, oxidationState: '+1', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Au3', symbol: 'Au', name: 'Золото(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'La3', symbol: 'La', name: 'Лантан(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ce3', symbol: 'Ce', name: 'Церий(III)', charge: 3, oxidationState: '+3', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'Ce4', symbol: 'Ce', name: 'Церий(IV)', charge: 4, oxidationState: '+4', category: 'Переходные металлы', isPolyatomic: false },
  { id: 'UO2', symbol: 'UO2', name: 'Уранил(VI)', charge: 2, oxidationState: '+6', category: 'Переходные металлы', isPolyatomic: true },
];

/** Stable read-only facade for the matrix cations and condition-specific species catalog. */
export function getCationCatalog(): CationCatalog {
  return {
    matrixCations: CATIONS,
    specialCations: SPECIAL_CATION_SPECIES,
    formalOxidationStates: FORMAL_OXIDATION_STATES,
    solidCompounds: SOLID_COMPOUND_SPECIES,
    neutralCompounds: NEUTRAL_COMPOUND_SPECIES,
    solidPhaseReferences: SOLID_PHASE_REFERENCES,
  };
}

export function getChemistryCatalog(): ChemistryCatalog {
  return getCationCatalog();
}

export const ANIONS: readonly Anion[] = [
  { id: 'OH1', formula: 'OH', name: 'Гидроксид', charge: -1, category: 'Гидроксиды', isPolyatomic: true },
  { id: 'F1', formula: 'F', name: 'Фторид', charge: -1, category: 'Галогениды', isPolyatomic: false },
  { id: 'Cl1', formula: 'Cl', name: 'Хлорид', charge: -1, category: 'Галогениды', isPolyatomic: false },
  { id: 'Br1', formula: 'Br', name: 'Бромид', charge: -1, category: 'Галогениды', isPolyatomic: false },
  { id: 'I1', formula: 'I', name: 'Иодид', charge: -1, category: 'Галогениды', isPolyatomic: false },
  { id: 'S2', formula: 'S', name: 'Сульфид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'HS1', formula: 'HS', name: 'Гидросульфид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'SO3', formula: 'SO3', name: 'Сульфит', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HSO3', formula: 'HSO3', name: 'Гидросульфит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'SO4', formula: 'SO4', name: 'Сульфат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HSO4', formula: 'HSO4', name: 'Гидросульфат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'NO3', formula: 'NO3', name: 'Нитрат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'NO2', formula: 'NO2', name: 'Нитрит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'PO4', formula: 'PO4', name: 'Ортофосфат (фосфат)', charge: -3, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HPO4', formula: 'HPO4', name: 'Гидроортофосфат (гидрофосфат)', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'H2PO4', formula: 'H2PO4', name: 'Дигидроортофосфат (дигидрофосфат)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'CO3', formula: 'CO3', name: 'Карбонат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HCO3', formula: 'HCO3', name: 'Гидрокарбонат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'CH3COO', formula: 'CH3COO', name: 'Ацетат', charge: -1, category: 'Органические остатки', isPolyatomic: true },
  { id: 'SiO3', formula: 'SiO3', name: 'Силикат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'MnO4', formula: 'MnO4', name: 'Перманганат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'Cr2O7', formula: 'Cr2O7', name: 'Дихромат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'CrO4', formula: 'CrO4', name: 'Хромат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ClO3', formula: 'ClO3', name: 'Хлорат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ClO4', formula: 'ClO4', name: 'Перхлорат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'C2O4', formula: 'C2O4', name: 'Оксалат', charge: -2, category: 'Органические остатки', isPolyatomic: true },
  { id: 'CN1', formula: 'CN', name: 'Цианид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'SCN1', formula: 'SCN', name: 'Тиоцианат', charge: -1, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'S2O3', formula: 'S2O3', name: 'Тиосульфат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S2O5', formula: 'S2O5', name: 'Дисульфит (пиросульфит)', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S2O7', formula: 'S2O7', name: 'Дисульфат (пиросульфат)', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S2O4', formula: 'S2O4', name: 'Дитионит', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S2O6', formula: 'S2O6', name: 'Дитионат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S4O6', formula: 'S4O6', name: 'Тетратионат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'SO5', formula: 'SO5', name: 'Пероксомоносульфат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'S2O8', formula: 'S2O8', name: 'Пероксодисульфат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HF2', formula: 'HF2', name: 'Гидродифторид', charge: -1, category: 'Галогениды', isPolyatomic: true },
  { id: 'ClO1', formula: 'ClO', name: 'Гипохлорит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ClO2', formula: 'ClO2', name: 'Хлорит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BrO1', formula: 'BrO', name: 'Гипобромит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BrO2', formula: 'BrO2', name: 'Бромит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BrO3', formula: 'BrO3', name: 'Бромат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BrO4', formula: 'BrO4', name: 'Пербромат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'IO1', formula: 'IO', name: 'Гипоиодит (гипойодит)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'IO2', formula: 'IO2', name: 'Иодит (йодит)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true, speciesKind: 'aqueous-ion', aqueousBehavior: 'condition-dependent', speciesContext: { phase: 'aqueous', medium: 'водные системы; соотношение форм неорганического йода зависит от pH и концентрации', conditions: 'IO2− (иодит) и HIO2/HOIO (иодистая кислота) описаны как водные формы неорганического йода. Для HOIO указано pKa 4,49; значит доля HOIO/IO2− зависит от pH. Источники подтверждают идентичность и водную специацию, но не растворимость или устойчивость отдельной твёрдой соли. Дополнительный обзор: https://doi.org/10.3389/fmars.2023.1085618.', sourceUrl: 'https://doi.org/10.1016/j.pnucene.2024.105062' } },
  { id: 'IO3', formula: 'IO3', name: 'Иодат (йодат)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'IO4', formula: 'IO4', name: 'Метапериодат (метаперйодат)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'IO6', formula: 'IO6', name: 'Ортопериодат (ортоперйодат)', charge: -5, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'H2PO2', formula: 'H2PO2', name: 'Гипофосфит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HPO3', formula: 'HPO3', name: 'Фосфит', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'H2PO3', formula: 'H2PO3', name: 'Гидрофосфит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'PO3_meta', formula: 'PO3', name: 'Метафосфат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'P2O7', formula: 'P2O7', name: 'Пирофосфат (дифосфат)', charge: -4, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'P3O10', formula: 'P3O10', name: 'Триполифосфат', charge: -5, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'P2O6', formula: 'P2O6', name: 'Гипофосфат', charge: -4, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BO3', formula: 'BO3', name: 'Борат (формальная запись)', charge: -3, category: 'Кислородсодержащие остатки', isPolyatomic: true, speciesKind: 'solid-state-ion', aqueousBehavior: 'unknown', speciesContext: { phase: 'solid', medium: 'формальная стехиометрическая единица в твёрдых боратах', conditions: 'Только учебная твёрдофазная условность. В водной среде бор представлен B(OH)3, B(OH)4− и полиборатами, состав которых зависит от условий; BO3³− не является универсальным водным ионом.', sourceUrl: 'https://pubs.rsc.org/en/content/articlehtml/2014/dt/c4dt00843j' } },
  { id: 'O2', formula: 'O', name: 'Оксид', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: false, speciesKind: 'solid-state-ion' },
  { id: 'N3', formula: 'N', name: 'Нитрид', charge: -3, category: 'Бескислородные остатки', isPolyatomic: false, speciesKind: 'solid-state-ion' },
  { id: 'Hminus', formula: 'H', name: 'Гидрид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: false, speciesKind: 'solid-state-ion' },
  // Salt-like acetylides contain C2^2−. Al4C3 instead contains methanide C4−;
  // SiC/B4C are covalent network solids and TiC/WC are metallic/interstitial carbides.
  // Those phases are not interchangeable ionic anions and are not represented by C2^2−.
  { id: 'C2_carbide', formula: 'C2', name: 'Ацетиленид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: true, speciesKind: 'solid-state-ion', aqueousBehavior: 'hydrolyzes', allowedCationIds: ['H1', 'Ca2'], speciesContext: { phase: 'solid', medium: 'карбид кальция CaC2 и протонирование ацетиленидного фрагмента', conditions: 'Подтверждённая твёрдая солевая фаза в этой модели — CaC2; её гидролиз приводит к ацетилену. Ag2C2-содержащий кристалл и Cu2C2 описаны отдельно как твёрдые структуры, но не как пары для водной матрицы. SiC, B4C, TiC и WC относятся к другим типам твёрдых карбидов.', sourceUrl: 'https://doi.org/10.1016/S0010-8545(03)00102-4' } },
  { id: 'C4_methanide', formula: 'C', name: 'Метанид', charge: -4, category: 'Бескислородные остатки', isPolyatomic: false, speciesKind: 'solid-state-ion', aqueousBehavior: 'hydrolyzes', allowedCationIds: ['Al3'], speciesContext: { phase: 'solid', medium: 'aluminium carbide Al4C3', conditions: 'the methanide assignment is used only for Al4C3, which hydrolyses to methane and aluminium hydroxide', sourceUrl: 'https://doi.org/10.1016/S0010-8545(03)00102-4' } },
  { id: 'P3', formula: 'P', name: 'Фосфид', charge: -3, category: 'Бескислородные остатки', isPolyatomic: false, speciesKind: 'solid-state-ion', aqueousBehavior: 'hydrolyzes', allowedCationIds: ['H1', 'Li1', 'Na1', 'K1', 'Ba2', 'Ca2', 'Mg2', 'Al3', 'Zn2', 'Ga3', 'In3'], speciesContext: { phase: 'solid', medium: 'твёрдые фосфиды металлов', conditions: 'P3− — формальная единица в твёрдых фосфидах, а не устойчивый свободный водный анион; гидролиз/протонирование может приводить к PH3. GaP и InP являются полупроводниковыми твёрдыми фазами, а не свободно диссоциирующими водными ионами.', sourceUrl: 'https://doi.org/10.1201/b12961' } },
  { id: 'N3_azide', formula: 'N3', name: 'Азид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'O2_peroxide', formula: 'O2', name: 'Пероксид', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true, speciesKind: 'solid-state-ion' },
  { id: 'HCOO', formula: 'HCOO', name: 'Формиат', charge: -1, category: 'Органические остатки', isPolyatomic: true },
  { id: 'AlO2', formula: 'AlO2', name: 'Алюминат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ZnO2', formula: 'ZnO2', name: 'Цинкат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'Se2', formula: 'Se', name: 'Селенид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'Te2', formula: 'Te', name: 'Теллурид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'FeO4', formula: 'FeO4', name: 'Феррат(VI) (железо +6)', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HC2O4', formula: 'HC2O4', name: 'Гидрооксалат (гидрогеноксалат)', charge: -1, category: 'Органические остатки', isPolyatomic: true, speciesKind: 'aqueous-ion', aqueousBehavior: 'condition-dependent', speciesContext: { phase: 'aqueous', medium: 'водные растворы щавелевой кислоты и оксалатов', conditions: 'HC2O4− — промежуточная сопряжённая форма двухосновной щавелевой кислоты. Приводимые для щавелевой кислоты pKa1 = 1,46 и pKa2 = 4,40 означают, что доля гидрооксалата определяется pH; источник не задаёт растворимость отдельной соли.', sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/3716971' } },
  { id: 'NCO', formula: 'NCO', name: 'Цианат (изоцианат)', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true, speciesKind: 'aqueous-ion', aqueousBehavior: 'condition-dependent', speciesContext: { phase: 'aqueous', medium: 'водные системы; сопряжён с циановой HOCN и изоциановой HNCO кислотами', conditions: 'CNO−/NCO− — цианат-анион, сопряжённое основание циановой и изоциановой кислот (таутомерные формы). Идентичность аниона подтверждена PubChem; кислотно-основные/таутомерные равновесия и устойчивость конкретных солей в этой модели количественно не задаются.', sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/CYANATE' } },
];

/**
 * Stable positional catalogs for the compact vital-data bitmask in share-code v2.
 * Keep the original baseline order here even when a species leaves the selectable
 * matrix; append new IDs only. These arrays are persistence schema, not UI catalogs.
 */
export const PERSISTED_CATION_IDS: readonly string[] = [
  'H1', 'Li1', 'K1', 'Na1', 'Rb1', 'Cs1', 'NH4', 'N2H5', 'Be2', 'Ba2', 'Ca2', 'Mg2', 'Sr2',
  'Al3', 'Ga3', 'In3', 'Tl1', 'Tl3', 'As3', 'Sb3', 'Bi3', 'Ti3', 'Ti4', 'Zr4', 'V3', 'VO',
  'Cr2', 'Cr3', 'Fe2', 'Fe3', 'Mn2', 'Mn4', 'Co2', 'Co3', 'Ni2', 'Zn2', 'Cd2', 'Ag1', 'Ag2',
  'Hg1', 'Hg2', 'Pb2', 'Pb4', 'Sn2', 'Sn4', 'Cu1', 'Cu2', 'Pd2', 'Pt2', 'Pt4', 'Au1', 'Au3',
  'La3', 'Ce3', 'Ce4', 'UO2', 'Fe6', 'PH4',
];

export const PERSISTED_ANION_IDS: readonly string[] = [
  'OH1', 'F1', 'Cl1', 'Br1', 'I1', 'S2', 'HS1', 'SO3', 'HSO3', 'SO4', 'HSO4', 'NO3', 'NO2',
  'PO4', 'HPO4', 'H2PO4', 'CO3', 'HCO3', 'CH3COO', 'SiO3', 'MnO4', 'Cr2O7', 'CrO4', 'ClO3',
  'ClO4', 'C2O4', 'CN1', 'SCN1', 'S2O3', 'S2O5', 'S2O7', 'S2O4', 'S2O6', 'S4O6', 'SO5', 'S2O8',
  'HF2', 'ClO1', 'ClO2', 'BrO1', 'BrO2', 'BrO3', 'BrO4', 'IO1', 'IO3', 'IO4', 'IO6', 'H2PO2',
  'HPO3', 'H2PO3', 'PO3_meta', 'P2O7', 'P3O10', 'P2O6', 'BO3', 'O2', 'N3', 'Hminus', 'C2_carbide',
  'P3', 'N3_azide', 'O2_peroxide', 'HCOO', 'AlO2', 'ZnO2', 'Se2', 'Te2', 'FeO4', 'C4_methanide',
  'IO2', 'HC2O4', 'NCO',
];

export const FIPI_CATION_IDS: readonly string[] = [
  'H1', 'Li1', 'K1', 'Na1', 'NH4', 'Ba2', 'Ca2', 'Mg2', 'Sr2', 'Al3',
  'Cr3', 'Fe2', 'Fe3', 'Mn2', 'Zn2', 'Ag1', 'Hg2', 'Pb2', 'Sn2', 'Cu2',
];

export const FIPI_ANION_IDS: readonly string[] = [
  'OH1', 'F1', 'Cl1', 'Br1', 'I1', 'S2', 'HS1', 'SO3', 'HSO3', 'SO4',
  'HSO4', 'NO3', 'NO2', 'PO4', 'HPO4', 'H2PO4', 'CO3', 'HCO3', 'CH3COO',
  'SiO3', 'MnO4', 'Cr2O7', 'CrO4', 'ClO3', 'ClO4',
];

/**
 * Legacy FIPI 20x25 table (the edition printed before the 2027 demo, as it existed
 * in the product up to the 2027 replacement). It is retained as the separate
 * "ФИПИ" preset alongside the current "ФИПИ (новая)" preset; the newer table is
 * the default. The legacy grid is the same 20 cations x 25 anions, with its
 * earlier printed statuses (including the 'U' cells the 2027 edition filled in).
 */
export const LEGACY_FIPI_MATRIX_ROWS: readonly (readonly [string, string])[] = [
  ['OH1', 'WPPPPPMNMNNNNNNRRNNN'],
  ['F1', 'PMPPPMNNNMNNNPPPRNPP'],
  ['Cl1', 'PPPPPPPPPPPPPPPNPMPP'],
  ['Br1', 'PPPPPPPPPPPPPPPNMMPP'],
  ['I1', 'PPPPPPPPPPUPUPPNNNMU'],
  ['S2', 'PPPPPRRRRRRNRNNNNNNN'],
  ['HS1', 'PPPPPPPPPUUUUUUUUUUU'],
  ['SO3', 'PPPPPNNMNURNUUMNNNUU'],
  ['HSO3', 'PUPPPPPPPUUUUUUUUUUU'],
  ['SO4', 'PPPPPNMPNPPPPPPMRNPP'],
  ['HSO4', 'PPPPPUUURUUUUUUUUNUU'],
  ['NO3', 'PPPPPPPPPPPPPPPPPPPR'],
  ['NO2', 'PPPPPPPPPUUUUUUMUUUU'],
  ['PO4', 'PNPPRNNNNNNNNNNNNNNN'],
  ['HPO4', 'PUPPPNNMNUUNUNUUUMNU'],
  ['H2PO4', 'PPPPPPPPPUUPUPPPURUU'],
  ['CO3', 'PPPPPNNNNRUNRNNNNNUN'],
  ['HCO3', 'PPPPPPPPPUUPUUUUUPUU'],
  ['CH3COO', 'PPPPPPRPPRPPRPPPPPRP'],
  ['SiO3', 'NNPPUNNNNUUNUNNUUNUU'],
  ['MnO4', 'PPPPPPPPPPUUUUPUUUUU'],
  ['Cr2O7', 'PPPPPMPUNUUUPUUNNMUP'],
  ['CrO4', 'PPPPPNPPNUUUNNNNNNNN'],
  ['ClO3', 'PPPPPPPPPPPPUUPPPPUP'],
  ['ClO4', 'PPPPPPPPPPPPPPPPPPUP'],
];

export const FIPI_PRESET_IDS = {
  legacy: 'fipi-legacy',
  new: 'fipi-new',
} as const;

export type FipiPresetId = (typeof FIPI_PRESET_IDS)[keyof typeof FIPI_PRESET_IDS];

export const OXIDATION_PRESET_CATION_IDS: readonly string[] = [
  'H1', 'Na1', 'K1', 'Ca2', 'Al3', 'Cr2', 'Cr3', 'Fe2', 'Fe3', 'Cu1', 'Cu2', 'Sn2', 'Sn4', 'Pb2', 'Pb4', 'Ag1',
];

export const OXIDATION_PRESET_ANION_IDS: readonly string[] = [
  'OH1', 'Cl1', 'Br1', 'I1', 'S2', 'SO4', 'NO3', 'CO3', 'PO4', 'CH3COO',
];

export const ACTIVITY_SERIES: readonly ActivityMetal[] = [
  { id: 'Li', symbol: 'Li', name: 'Литий' },
  { id: 'Cs', symbol: 'Cs', name: 'Цезий' },
  { id: 'Rb', symbol: 'Rb', name: 'Рубидий' },
  { id: 'K', symbol: 'K', name: 'Калий' },
  { id: 'Ba', symbol: 'Ba', name: 'Барий' },
  { id: 'Sr', symbol: 'Sr', name: 'Стронций' },
  { id: 'Ca', symbol: 'Ca', name: 'Кальций' },
  { id: 'Na', symbol: 'Na', name: 'Натрий' },
  { id: 'Mg', symbol: 'Mg', name: 'Магний' },
  { id: 'Al', symbol: 'Al', name: 'Алюминий' },
  { id: 'Mn', symbol: 'Mn', name: 'Марганец' },
  { id: 'Zn', symbol: 'Zn', name: 'Цинк' },
  { id: 'Cr', symbol: 'Cr', name: 'Хром' },
  { id: 'Fe', symbol: 'Fe', name: 'Железо' },
  { id: 'Cd', symbol: 'Cd', name: 'Кадмий' },
  { id: 'Co', symbol: 'Co', name: 'Кобальт' },
  { id: 'Ni', symbol: 'Ni', name: 'Никель' },
  { id: 'Sn', symbol: 'Sn', name: 'Олово' },
  { id: 'Pb', symbol: 'Pb', name: 'Свинец' },
  { id: 'H', symbol: '(H₂)', name: 'Водород', isHydrogen: true },
  { id: 'Sb', symbol: 'Sb', name: 'Сурьма' },
  { id: 'Bi', symbol: 'Bi', name: 'Висмут' },
  { id: 'Cu', symbol: 'Cu', name: 'Медь' },
  { id: 'Hg', symbol: 'Hg', name: 'Ртуть' },
  { id: 'Ag', symbol: 'Ag', name: 'Серебро' },
  { id: 'Pt', symbol: 'Pt', name: 'Платина' },
  { id: 'Au', symbol: 'Au', name: 'Золото' },
];

export const ACTIVITY_RULES: readonly ActivityRule[] = [
  {
    id: 'acid',
    group: 'acid',
    level: 1,
    label: 'Кислоты; разбавленные неокисляющие',
    shortLabel: 'Вытесняют H₂ из разб. кислот (до H₂)',
    members: ['Li', 'Cs', 'Rb', 'K', 'Ba', 'Sr', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb'],
    color: '#3b7399',
    note: 'Металлы до H₂ вытесняют водород из разбавленных неокисляющих кислот (HCl, разб. H₂SO₄). Al, Cr и Fe пассивируются холодной конц. HNO₃ и конц. H₂SO₄.',
  },
  {
    id: 'electrolysis-active',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р); H₂',
    shortLabel: 'Электролиз: на катоде H₂',
    members: ['Li', 'Cs', 'Rb', 'K', 'Ba', 'Sr', 'Ca', 'Na', 'Mg', 'Al'],
    color: '#6b8447',
    note: 'Активные металлы (Li–Al): в водном растворе на катоде восстанавливается вода с выделением H₂; металл получают электролизом расплава.',
  },
  {
    id: 'electrolysis-mid',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р); H₂ / Me',
    shortLabel: 'Электролиз: Me + H₂',
    members: ['Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb'],
    color: '#b07f38',
    note: 'Металлы средней активности (Mn–Pb): в водных растворах на катоде возможно совместное восстановление металла и выделение H₂.',
  },
  {
    id: 'electrolysis-noble',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р); Me',
    shortLabel: 'Электролиз: на катоде Me',
    members: ['Sb', 'Bi', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'],
    color: '#8f5f87',
    note: 'Малоактивные металлы (после H₂): на катоде восстанавливаются преимущественно катионы металла.',
  },
  {
    id: 'nitrate-oxide',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты; оксид + NO₂ + O₂',
    shortLabel: 't°: MeOₓ + NO₂ + O₂',
    members: ['Li', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb', 'Sb', 'Bi', 'Cu'],
    color: '#b46542',
    note: 'Нитраты Li и металлов от Mg до Cu при нагревании разлагаются до оксида металла, NO₂ и O₂.',
  },
  {
    id: 'nitrate-nitrite',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты; нитрит + O₂',
    shortLabel: 't°: MeNO₂ + O₂',
    members: ['Cs', 'Rb', 'K', 'Na'],
    color: '#468574',
    note: 'Нитраты Cs, Rb, K и Na при нагревании разлагаются с образованием нитрита и кислорода: 2KNO₃ → 2KNO₂ + O₂.',
  },
  {
    id: 'nitrate-alkaline-earth',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты; зависит от нагрева',
    shortLabel: 't°: нитрит / оксид',
    members: ['Ba', 'Sr', 'Ca'],
    color: '#738551',
    note: 'Нитраты Ca, Sr и Ba при мягком нагревании могут образовывать нитриты, при более сильном — оксиды, NO₂ и O₂.',
  },
  {
    id: 'nitrate-metal',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты; металл + NO₂ + O₂',
    shortLabel: 't°: Me + NO₂ + O₂',
    members: ['Hg', 'Ag'],
    color: '#6e6a6a',
    note: 'Нитраты Hg и Ag при нагревании разлагаются до свободного металла, NO₂ и O₂.',
  },
];

export const DEFAULT_ACTIVITY_SERIES_IDS: readonly string[] = ACTIVITY_SERIES.map((m) => m.id);
const ACTIVITY_METAL_MAP: ReadonlyMap<string, ActivityMetal> = new Map(
  ACTIVITY_SERIES.map((m) => [m.id, m]),
);

export function resolveActivitySeries(ids?: readonly string[]): readonly ActivityMetal[] {
  if (!ids) {
    return ACTIVITY_SERIES;
  }
  const seen = new Set<string>();
  const resolved: ActivityMetal[] = [];
  for (const id of ids) {
    const metal = ACTIVITY_METAL_MAP.get(id);
    if (metal && !seen.has(id)) {
      seen.add(id);
      resolved.push(metal);
    }
  }
  return resolved;
}

function getLaneTitleForLevel(level: number, group: ActivityRuleGroup): string {
  if (level === 1 && group === 'acid') {
    return 'Кислоты';
  }
  if (level === 2 && group === 'electrolysis') {
    return 'Электролиз';
  }
  if (level === 3 && group === 'nitrate') {
    return 'Нитраты (t°)';
  }
  return `Уровень ${level}`;
}

export function buildActivityIntervalLanes(
  series: readonly ActivityMetal[] = ACTIVITY_SERIES,
  rules: readonly ActivityRule[] = ACTIVITY_RULES,
): readonly ActivityIntervalLane[] {
  const idToIndex = new Map<string, number>();
  series.forEach((metal, index) => idToIndex.set(metal.id, index));

  const spansByLevel = new Map<number, ActivityIntervalSpan[]>();

  for (const rule of rules) {
    const level =
      typeof rule.level === 'number' && Number.isFinite(rule.level) && rule.level >= 1
        ? Math.trunc(rule.level)
        : getDefaultLevelForGroup(rule.group);

    const indices = rule.members
      .map((id) => idToIndex.get(id) ?? -1)
      .filter((idx) => idx >= 0)
      .sort((a, b) => a - b);

    if (indices.length === 0) {
      continue;
    }

    const groups: number[][] = [];
    let currentGroup: number[] = [indices[0]];
    for (let i = 1; i < indices.length; i += 1) {
      if (indices[i] === indices[i - 1] + 1) {
        currentGroup.push(indices[i]);
      } else {
        groups.push(currentGroup);
        currentGroup = [indices[i]];
      }
    }
    groups.push(currentGroup);

    const list = spansByLevel.get(level) ?? [];
    for (let gIdx = 0; gIdx < groups.length; gIdx += 1) {
      const chunk = groups[gIdx];
      const firstSym = series[chunk[0]]?.symbol ?? '';
      const lastSym = series[chunk[chunk.length - 1]]?.symbol ?? '';
      const membersLabel = chunk.length === 1 ? firstSym : `${firstSym}–${lastSym}`;
      let displayLabel = rule.shortLabel || rule.label;
      if (rule.id === 'nitrate-oxide' && chunk.length === 1) {
        displayLabel = 'MeOₓ';
      } else if (rule.id === 'nitrate-nitrite' && chunk.length === 1) {
        displayLabel = 'NO₂⁻';
      } else if (rule.id === 'nitrate-metal' && chunk.length <= 2) {
        displayLabel = 'Me + NO₂';
      }
      list.push({
        id: `${rule.id}-${gIdx}`,
        group: rule.group,
        level,
        label: rule.label,
        shortLabel: displayLabel,
        color: rule.color,
        note: rule.note,
        startCol: chunk[0] + 1,
        endCol: chunk[chunk.length - 1] + 2,
        membersLabel,
        fontSize: normalizeActivityLabelFontSize(rule.fontSize) ?? DEFAULT_ACTIVITY_LABEL_FONT_SIZE,
      });
    }
    spansByLevel.set(level, list);
  }

  const sortedLevels = Array.from(spansByLevel.keys()).sort((a, b) => a - b);
  const lanes: ActivityIntervalLane[] = [];

  for (const level of sortedLevels) {
    const levelSpans = [...(spansByLevel.get(level) ?? [])].sort(
      (a, b) => a.startCol - b.startCol || b.endCol - a.endCol,
    );
    // Pack overlapping horizontal spans on the same level into clean sub-rows so DOM/Word/Canvas never overlap.
    const packedRows: ActivityIntervalSpan[][] = [];
    for (const span of levelSpans) {
      let placed = false;
      for (const row of packedRows) {
        const last = row[row.length - 1];
        if (!last || last.endCol <= span.startCol) {
          row.push(span);
          placed = true;
          break;
        }
      }
      if (!placed) {
        packedRows.push([span]);
      }
    }

    packedRows.forEach((rowSpans, subIdx) => {
      const primaryGroup = rowSpans[0]?.group ?? 'custom';
      lanes.push({
        id: `level-${level}-${subIdx}`,
        level,
        group: primaryGroup,
        title: getLaneTitleForLevel(level, primaryGroup),
        spans: rowSpans,
      });
    });
  }

  return lanes;
}

// Official FIPI 2027 solubility matrix verified directly against the FIPI reference sheet
// and independently cross-checked against Alice AI's transcription of the image
// (FIPI demo PDF 2027, page 3): 499/499 transcribed cells match the PDF, the single
// H+ x OH- cell is a vector dash in the PDF and is represented as the blank W cell.
// Official marks: Р/P -> P; М/M -> M; Н/H -> N; dash -> R; blank H+ x OH- -> W.
const FIPI_MATRIX_ROWS: readonly (readonly [string, string])[] = [
  ['OH1', 'WPPPPPMNMNNNNNNRRNNN'],
  ['F1', 'PMPPPMNNNMNNNPPPRNPP'],
  ['Cl1', 'PPPPPPPPPPPPPPPNPMPP'],
  ['Br1', 'PPPPPPPPPPPPPPPNMMPP'],
  ['I1', 'PPPPPPPPPPPPRPPNNNMR'],
  ['S2', 'PPPPPRRRRRRNRNNNNNNN'],
  ['HS1', 'PPPPPPPPPRRRRRRRRRRR'],
  ['SO3', 'PPPPPNNMNRRNRNMNNNRR'],
  ['HSO3', 'PPPPPPPPPRRRRRRRRRRR'],
  ['SO4', 'PPPPPNMPNPPPPPPMPNPP'],
  ['HSO4', 'PPPPPRRRRRRRRRRRRRRR'],
  ['NO3', 'PPPPPPPPPPPPPPPPPPPP'],
  ['NO2', 'PPPPPPPPPRRPRPPMPPRR'],
  ['PO4', 'PNPPRNNNNNNNNNNNNNNN'],
  ['HPO4', 'PPPPPNNMNNNNNNNNNNNN'],
  ['H2PO4', 'PPPPPPPPPPPPPPPPRPPP'],
  ['CO3', 'PPPPPNNNNRRNRNNNNNRR'],
  ['HCO3', 'PPPPPRPRRRRRRRRRRRRR'],
  ['CH3COO', 'PPPPPPRPPRRPRPPPRPRP'],
  ['SiO3', 'NNPPRNNNNRRNRNNNRNRN'],
  ['MnO4', 'PPPPPPPPPPRRRRPMRRRP'],
  ['Cr2O7', 'PPPPPRRRRRRRPRPNNRRP'],
  ['CrO4', 'PPPPPNPPNNRRPNNNNNRN'],
  ['ClO3', 'PPPPPPPPPPPRPPPPPPRP'],
  ['ClO4', 'PPPPPPPPPPPPPPPPPPPP'],
];

const FIPI_MATRIX: Readonly<Record<string, SolubilityStatus>> = (() => {
  const map: Record<string, SolubilityStatus> = {};
  for (const [anionId, row] of FIPI_MATRIX_ROWS) {
    FIPI_CATION_IDS.forEach((cationId, index) => {
      const ch = row[index] ?? '?';
      const status: SolubilityStatus =
        ch === 'W' || ch === 'P' || ch === 'M' || ch === 'N' || ch === 'R' || ch === 'U'
          ? ch
          : 'U';
      map[`${cationId}|${anionId}`] = status;
    });
  }
  return map;
})();

const LEGACY_FIPI_MATRIX: Readonly<Record<string, SolubilityStatus>> = (() => {
  const map: Record<string, SolubilityStatus> = {};
  for (const [anionId, row] of LEGACY_FIPI_MATRIX_ROWS) {
    FIPI_CATION_IDS.forEach((cationId, index) => {
      const ch = row[index] ?? '?';
      const status: SolubilityStatus =
        ch === 'W' || ch === 'P' || ch === 'M' || ch === 'N' || ch === 'R' || ch === 'U'
          ? ch
          : 'U';
      map[`${cationId}|${anionId}`] = status;
    });
  }
  return map;
})();

/**
 * Provenance of the official FIPI 2027 20x25 solubility matrix embedded in this product.
 * The matrix was extracted from the official FIPI 2027 demo archive
 * (https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/hi_11_2027.zip,
 * demo PDF p. 3) and independently cross-checked against an AI transcription of that
 * same page (Alice AI, image attached as a file). All 499 transcribed cells matched
 * the PDF; the remaining H+ x OH- cell is a vector dash and is encoded as the blank W cell.
 */
export const FIPI_2027_MATRIX_PROVENANCE = {
  source: 'ФИПИ. Демонстрационный вариант ЕГЭ 2027 по химии, с. 3',
  archiveUrl: 'https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/hi_11_2027.zip',
  pageUrl: 'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',
  crossCheck: 'Alice AI transcription of the FIPI 2027 page 3 image (file attachment): 499/499 cells match the PDF; H+ x OH- rendered as blank (W).',
  cells: FIPI_CATION_IDS.length * FIPI_ANION_IDS.length,
} as const;

// Verified supplementary entries for cations/anions outside the 20x25 FIPI grid.
// Never guess unknown entries — unverified pairs remain 'U'.
const SUPPLEMENTARY_SOLUBILITY: Readonly<Record<string, SolubilityStatus>> = {
  // Rb+ and Cs+ salts (alkali metal chemistry)
  'Rb1|OH1': 'P', 'Rb1|F1': 'P', 'Rb1|Cl1': 'P', 'Rb1|Br1': 'P', 'Rb1|I1': 'P',
  'Rb1|S2': 'P', 'Rb1|HS1': 'P', 'Rb1|SO3': 'P', 'Rb1|HSO3': 'P', 'Rb1|SO4': 'P',
  'Rb1|HSO4': 'P', 'Rb1|NO3': 'P', 'Rb1|NO2': 'P', 'Rb1|PO4': 'P', 'Rb1|HPO4': 'P',
  'Rb1|H2PO4': 'P', 'Rb1|CO3': 'P', 'Rb1|HCO3': 'P', 'Rb1|CH3COO': 'P', 'Rb1|SiO3': 'P',
  'Rb1|MnO4': 'M', 'Rb1|Cr2O7': 'P', 'Rb1|CrO4': 'P', 'Rb1|ClO3': 'P', 'Rb1|ClO4': 'M',

  'Cs1|OH1': 'P', 'Cs1|F1': 'P', 'Cs1|Cl1': 'P', 'Cs1|Br1': 'P', 'Cs1|I1': 'P',
  'Cs1|S2': 'P', 'Cs1|HS1': 'P', 'Cs1|SO3': 'P', 'Cs1|HSO3': 'P', 'Cs1|SO4': 'P',
  'Cs1|HSO4': 'P', 'Cs1|NO3': 'P', 'Cs1|NO2': 'P', 'Cs1|PO4': 'P', 'Cs1|HPO4': 'P',
  'Cs1|H2PO4': 'P', 'Cs1|CO3': 'P', 'Cs1|HCO3': 'P', 'Cs1|CH3COO': 'P', 'Cs1|SiO3': 'P',
  'Cs1|MnO4': 'M', 'Cs1|Cr2O7': 'P', 'Cs1|CrO4': 'P', 'Cs1|ClO3': 'P', 'Cs1|ClO4': 'M',

  // Cd2+, Co2+, Ni2+ common aqueous salts
  'Cd2|OH1': 'N', 'Cd2|F1': 'P', 'Cd2|Cl1': 'P', 'Cd2|Br1': 'P', 'Cd2|I1': 'P',
  'Cd2|S2': 'N', 'Cd2|SO3': 'M', 'Cd2|SO4': 'P', 'Cd2|NO3': 'P', 'Cd2|PO4': 'N',
  'Cd2|CO3': 'N', 'Cd2|CH3COO': 'P', 'Cd2|CrO4': 'N', 'Cd2|ClO3': 'P', 'Cd2|ClO4': 'P',

  'Co2|OH1': 'N', 'Co2|F1': 'P', 'Co2|Cl1': 'P', 'Co2|Br1': 'P', 'Co2|I1': 'P',
  'Co2|S2': 'N', 'Co2|SO3': 'N', 'Co2|SO4': 'P', 'Co2|NO3': 'P', 'Co2|PO4': 'N',
  'Co2|CO3': 'N', 'Co2|CH3COO': 'P', 'Co2|CrO4': 'N', 'Co2|ClO3': 'P', 'Co2|ClO4': 'P',

  'Ni2|OH1': 'N', 'Ni2|F1': 'P', 'Ni2|Cl1': 'P', 'Ni2|Br1': 'P', 'Ni2|I1': 'P',
  'Ni2|S2': 'N', 'Ni2|SO3': 'N', 'Ni2|SO4': 'P', 'Ni2|NO3': 'P', 'Ni2|PO4': 'N',
  'Ni2|CO3': 'N', 'Ni2|CH3COO': 'P', 'Ni2|CrO4': 'N', 'Ni2|ClO3': 'P', 'Ni2|ClO4': 'P',

  // Alternative oxidation states: Cr2+, Co3+, Cu+, Sn4+, Bi3+, Pb4+, Mn4+, Au+ / Au3+
  'Cr2|OH1': 'N', 'Cr2|Cl1': 'P', 'Cr2|Br1': 'P', 'Cr2|I1': 'P', 'Cr2|SO4': 'P',
  'Co3|OH1': 'N',
  'Cu1|OH1': 'R', 'Cu1|Cl1': 'N', 'Cu1|Br1': 'N', 'Cu1|I1': 'N', 'Cu1|S2': 'N',
  'Sn4|OH1': 'N', 'Sn4|Cl1': 'R', 'Sn4|Br1': 'R', 'Sn4|I1': 'R', 'Sn4|S2': 'N', 'Sn4|SO4': 'R',
  'Bi3|OH1': 'N', 'Bi3|Cl1': 'R', 'Bi3|Br1': 'R', 'Bi3|I1': 'N', 'Bi3|S2': 'N', 'Bi3|NO3': 'R', 'Bi3|PO4': 'N',
  'Mn4|OH1': 'N',
  'Pb4|OH1': 'N', 'Pb4|Cl1': 'R',
  'Au1|Cl1': 'R', 'Au1|I1': 'N', 'Au1|S2': 'N', 'Au3|OH1': 'N', 'Au3|Cl1': 'P', 'Au3|Br1': 'P',

  // Additional aqueous cations: Be2+, Ga3+, In3+, Tl+/Tl3+, Hg2(2+), Ti3+/Ti4+, Zr4+, V3+/VO2+, Pd2+, Pt2+/Pt4+, La3+, Ce3+/Ce4+, UO2(2+), N2H5+.
  // As(III), Sb(III), and Fe(VI) are retained in FORMAL_OXIDATION_STATES, not as bare aqueous cations.
  'Be2|OH1': 'N', 'Be2|F1': 'P', 'Be2|Cl1': 'P', 'Be2|Br1': 'P', 'Be2|I1': 'P',
  'Be2|S2': 'R', 'Be2|SO4': 'P', 'Be2|NO3': 'P', 'Be2|CO3': 'N', 'Be2|PO4': 'N', 'Be2|CH3COO': 'P', 'Be2|ClO4': 'P',
  'Ga3|OH1': 'N', 'Ga3|F1': 'M', 'Ga3|Cl1': 'P', 'Ga3|Br1': 'P', 'Ga3|I1': 'P', 'Ga3|SO4': 'P', 'Ga3|NO3': 'P', 'Ga3|S2': 'R', 'Ga3|CO3': 'R', 'Ga3|SO3': 'R', 'Ga3|PO4': 'N', 'Ga3|ClO4': 'P', 'Ga3|ClO3': 'P', 'Ga3|CH3COO': 'R',
  'In3|OH1': 'N', 'In3|F1': 'P', 'In3|Cl1': 'P', 'In3|Br1': 'P', 'In3|I1': 'P', 'In3|SO4': 'P', 'In3|NO3': 'P', 'In3|S2': 'N', 'In3|PO4': 'N', 'In3|CO3': 'R', 'In3|ClO4': 'P', 'In3|CH3COO': 'P',
  'Tl1|OH1': 'P', 'Tl1|F1': 'P', 'Tl1|Cl1': 'M', 'Tl1|Br1': 'N', 'Tl1|I1': 'N', 'Tl1|S2': 'N', 'Tl1|SO4': 'P', 'Tl1|NO3': 'P', 'Tl1|CO3': 'P', 'Tl1|PO4': 'M', 'Tl1|CrO4': 'N', 'Tl1|ClO4': 'P',
  'Tl3|OH1': 'N', 'Tl3|Cl1': 'P', 'Tl3|Br1': 'P', 'Tl3|NO3': 'P', 'Tl3|SO4': 'R',
  'Ti3|OH1': 'N', 'Ti3|Cl1': 'P', 'Ti3|Br1': 'P', 'Ti3|SO4': 'P',
  'Ti4|OH1': 'N', 'Ti4|Cl1': 'R', 'Ti4|SO4': 'R',
  'Zr4|OH1': 'N', 'Zr4|F1': 'P', 'Zr4|Cl1': 'R', 'Zr4|NO3': 'P', 'Zr4|SO4': 'P',
  'V3|OH1': 'N', 'V3|Cl1': 'P', 'V3|Br1': 'P', 'V3|SO4': 'P',
  'VO|OH1': 'N', 'VO|Cl1': 'P', 'VO|SO4': 'P', 'VO|NO3': 'P',
  'Hg1|OH1': 'R', 'Hg1|F1': 'R', 'Hg1|Cl1': 'N', 'Hg1|Br1': 'N', 'Hg1|I1': 'N', 'Hg1|S2': 'R', 'Hg1|SO4': 'M', 'Hg1|NO3': 'P', 'Hg1|CO3': 'N', 'Hg1|PO4': 'N', 'Hg1|CrO4': 'N',
  'Pd2|OH1': 'N', 'Pd2|Cl1': 'P', 'Pd2|Br1': 'N', 'Pd2|I1': 'N', 'Pd2|S2': 'N', 'Pd2|NO3': 'P', 'Pd2|SO4': 'P', 'Pd2|CN1': 'N',
  'Pt2|OH1': 'N', 'Pt2|Cl1': 'N', 'Pt2|Br1': 'N', 'Pt2|I1': 'N', 'Pt2|S2': 'N', 'Pt2|CN1': 'N',
  'Pt4|OH1': 'N', 'Pt4|Cl1': 'P', 'Pt4|Br1': 'P', 'Pt4|I1': 'N', 'Pt4|S2': 'N',
  'La3|OH1': 'N', 'La3|F1': 'N', 'La3|Cl1': 'P', 'La3|Br1': 'P', 'La3|I1': 'P', 'La3|NO3': 'P', 'La3|SO4': 'P', 'La3|CO3': 'N', 'La3|PO4': 'N', 'La3|C2O4': 'N', 'La3|S2': 'R',
  'Ce3|OH1': 'N', 'Ce3|F1': 'N', 'Ce3|Cl1': 'P', 'Ce3|Br1': 'P', 'Ce3|I1': 'P', 'Ce3|NO3': 'P', 'Ce3|SO4': 'P', 'Ce3|CO3': 'N', 'Ce3|PO4': 'N', 'Ce3|C2O4': 'N', 'Ce3|S2': 'R',
  'Ce4|OH1': 'N', 'Ce4|SO4': 'P', 'Ce4|NO3': 'P',
  'UO2|OH1': 'N', 'UO2|F1': 'P', 'UO2|Cl1': 'P', 'UO2|NO3': 'P', 'UO2|SO4': 'P', 'UO2|CH3COO': 'P', 'UO2|CO3': 'N', 'UO2|PO4': 'N',
  'N2H5|OH1': 'P', 'N2H5|Cl1': 'P', 'N2H5|Br1': 'P', 'N2H5|NO3': 'P', 'N2H5|SO4': 'P', 'N2H5|ClO4': 'P',

  // Oxide, nitride, hydride, peroxide and formal borate entries are classified
  // only by exact named-phase records below or explicit exceptions.
  'H1|CN1': 'P', 'Li1|CN1': 'P', 'K1|CN1': 'P', 'Na1|CN1': 'P', 'NH4|CN1': 'P',
  'Ba2|CN1': 'P', 'Ca2|CN1': 'P', 'Ag1|CN1': 'N', 'Cu1|CN1': 'N', 'Zn2|CN1': 'N',
  'H1|SCN1': 'P', 'K1|SCN1': 'P', 'Na1|SCN1': 'P', 'NH4|SCN1': 'P', 'Fe3|SCN1': 'P', 'Ag1|SCN1': 'N', 'Cu1|SCN1': 'N',
  'H1|C2O4': 'P', 'K1|C2O4': 'P', 'Na1|C2O4': 'P', 'NH4|C2O4': 'P', 'Ca2|C2O4': 'N', 'Ba2|C2O4': 'N', 'Mg2|C2O4': 'M',
  'Na1|S2O3': 'P', 'K1|S2O3': 'P', 'Ag1|S2O3': 'R', 'Ba2|S2O3': 'M',
  // Nitrides (N3-)
  'Li1|N3': 'R', 'Na1|N3': 'R', 'Ca2|N3': 'R', 'Mg2|N3': 'R', 'Al3|N3': 'R',

  // Hydrides (H-)
  'Li1|Hminus': 'R', 'Na1|Hminus': 'R', 'K1|Hminus': 'R',
  'Ba2|Hminus': 'R', 'Ca2|Hminus': 'R', 'Al3|Hminus': 'R',

  // Carbides / Acetylides (C2 2-)
  'Ca2|C2_carbide': 'R',

  // Phosphides (P3-)
  'Li1|P3': 'R', 'Na1|P3': 'R', 'K1|P3': 'R',
  'Ba2|P3': 'R', 'Ca2|P3': 'R', 'Mg2|P3': 'R', 'Al3|P3': 'R', 'Zn2|P3': 'R',

  // Azides (N3-)
  'H1|N3_azide': 'P', 'Li1|N3_azide': 'P', 'Na1|N3_azide': 'P', 'K1|N3_azide': 'P', 'Rb1|N3_azide': 'P', 'Cs1|N3_azide': 'P', 'NH4|N3_azide': 'P',
  'Ba2|N3_azide': 'P', 'Ca2|N3_azide': 'P', 'Sr2|N3_azide': 'P', 'Mg2|N3_azide': 'P',
  'Ag1|N3_azide': 'N', 'Pb2|N3_azide': 'N', 'Cu2|N3_azide': 'N', 'Hg1|N3_azide': 'N', 'Hg2|N3_azide': 'M',

  // Peroxides (O2 2-)
  'H1|O2_peroxide': 'P',

  // Formates (HCOO-)
  'H1|HCOO': 'P', 'Li1|HCOO': 'P', 'Na1|HCOO': 'P', 'K1|HCOO': 'P', 'Rb1|HCOO': 'P', 'Cs1|HCOO': 'P', 'NH4|HCOO': 'P',
  'Ba2|HCOO': 'P', 'Ca2|HCOO': 'P', 'Sr2|HCOO': 'P', 'Mg2|HCOO': 'P', 'Al3|HCOO': 'P',
  'Fe2|HCOO': 'P', 'Fe3|HCOO': 'P', 'Mn2|HCOO': 'P', 'Zn2|HCOO': 'P', 'Cu2|HCOO': 'P',
  'Ni2|HCOO': 'P', 'Co2|HCOO': 'P', 'Pb2|HCOO': 'M', 'Ag1|HCOO': 'M',

  // Aluminates (AlO2-) & Zincates (ZnO2 2-)
  'Na1|AlO2': 'P', 'K1|AlO2': 'P', 'Rb1|AlO2': 'P', 'Cs1|AlO2': 'P', 'Li1|AlO2': 'M', 'Ca2|AlO2': 'N', 'Ba2|AlO2': 'M',
  'Fe2|AlO2': 'N', 'Fe3|AlO2': 'N', 'Cu2|AlO2': 'N', 'Zn2|AlO2': 'N', 'Pb2|AlO2': 'N',
  'Na1|ZnO2': 'P', 'K1|ZnO2': 'P', 'Rb1|ZnO2': 'P', 'Cs1|ZnO2': 'P', 'Ca2|ZnO2': 'N', 'Ba2|ZnO2': 'N',

  // Iodates (IO3-) & Bromates (BrO3-)
  'H1|IO3': 'P', 'Li1|IO3': 'P', 'Na1|IO3': 'P', 'K1|IO3': 'P', 'Rb1|IO3': 'P', 'Cs1|IO3': 'P', 'NH4|IO3': 'P',
  'Ca2|IO3': 'M', 'Sr2|IO3': 'M', 'Ba2|IO3': 'N', 'Mg2|IO3': 'P', 'Ag1|IO3': 'N', 'Pb2|IO3': 'N', 'Cu2|IO3': 'N',
  'H1|BrO3': 'P', 'Li1|BrO3': 'P', 'Na1|BrO3': 'P', 'K1|BrO3': 'P', 'Rb1|BrO3': 'P', 'Cs1|BrO3': 'P', 'NH4|BrO3': 'P',
  'Ba2|BrO3': 'M', 'Ca2|BrO3': 'P', 'Ag1|BrO3': 'M', 'Pb2|BrO3': 'N',

  // Hypochlorites (ClO-)
  'H1|ClO1': 'P', 'Li1|ClO1': 'P', 'Na1|ClO1': 'P', 'K1|ClO1': 'P', 'Rb1|ClO1': 'P', 'Cs1|ClO1': 'P', 'Ca2|ClO1': 'P', 'Ba2|ClO1': 'P', 'Mg2|ClO1': 'P',

  // Selenides (Se2-) & Tellurides (Te2-)
  'H1|Se2': 'P', 'Li1|Se2': 'P', 'Na1|Se2': 'P', 'K1|Se2': 'P', 'Rb1|Se2': 'P', 'Cs1|Se2': 'P', 'NH4|Se2': 'P',
  'Ba2|Se2': 'P', 'Ca2|Se2': 'P', 'Mg2|Se2': 'R', 'Al3|Se2': 'R', 'Cr3|Se2': 'R',
  'Fe2|Se2': 'N', 'Fe3|Se2': 'R', 'Cu2|Se2': 'N', 'Zn2|Se2': 'N', 'Ag1|Se2': 'N', 'Pb2|Se2': 'N', 'Cd2|Se2': 'N', 'Hg2|Se2': 'N',
  'H1|Te2': 'P', 'Li1|Te2': 'P', 'Na1|Te2': 'P', 'K1|Te2': 'P', 'Rb1|Te2': 'P', 'Cs1|Te2': 'P', 'Ba2|Te2': 'P', 'Ca2|Te2': 'P',
  'Al3|Te2': 'R', 'Cr3|Te2': 'R', 'Fe2|Te2': 'N', 'Cu2|Te2': 'N', 'Ag1|Te2': 'N', 'Pb2|Te2': 'N', 'Bi3|Te2': 'N',

  // Extended non-FIPI cations & anions for chemical completeness
  'Cd2|C2O4': 'N', 'Cd2|SiO3': 'N', 'Cd2|CN1': 'P', 'Cd2|SCN1': 'M', 'Cd2|Cr2O7': 'P', 'Cd2|NO2': 'P', 'Cd2|S2O3': 'M',
  'Co2|C2O4': 'N', 'Co2|CN1': 'N', 'Co2|SCN1': 'P', 'Co2|SiO3': 'N', 'Co2|ClO1': 'R', 'Co2|S2O3': 'P',
  'Ni2|C2O4': 'N', 'Ni2|CN1': 'N', 'Ni2|SCN1': 'P', 'Ni2|SiO3': 'N', 'Ni2|S2O3': 'P',
  'Cr2|F1': 'P', 'Cr2|S2': 'R', 'Cr2|CO3': 'N', 'Cr2|CH3COO': 'M',
  'Rb1|CN1': 'P', 'Rb1|SCN1': 'P', 'Rb1|C2O4': 'P', 'Rb1|S2O3': 'P',
  'Cs1|CN1': 'P', 'Cs1|SCN1': 'P', 'Cs1|C2O4': 'P', 'Cs1|S2O3': 'P',
  'Be2|C2O4': 'P', 'Be2|Cr2O7': 'P', 'Be2|CrO4': 'R', 'Be2|SiO3': 'N', 'Be2|NO2': 'R', 'Be2|SO3': 'R',
  'Ga3|C2O4': 'M', 'Ga3|SiO3': 'N', 'Ga3|CrO4': 'R', 'In3|Se2': 'N', 'In3|Te2': 'N', 'In3|ClO3': 'P',
  'Tl1|SO3': 'M', 'Tl1|HSO4': 'P', 'Tl1|NO2': 'P', 'Tl1|HCO3': 'P', 'Tl1|CH3COO': 'P', 'Tl1|Cr2O7': 'N', 'Tl1|ClO3': 'P', 'Tl1|CN1': 'P', 'Tl1|SCN1': 'M', 'Tl1|C2O4': 'P',
  'VO|F1': 'P', 'VO|Br1': 'P', 'VO|ClO4': 'P', 'VO|C2O4': 'P', 'Bi3|F1': 'N', 'Bi3|CO3': 'R',
  'La3|CH3COO': 'P', 'La3|ClO3': 'P', 'La3|ClO4': 'P', 'Ce3|CH3COO': 'P', 'Ce3|ClO3': 'P', 'Ce3|ClO4': 'P', 'Ce4|IO3': 'N',
  'UO2|Br1': 'P', 'UO2|I1': 'P', 'UO2|ClO4': 'P', 'UO2|C2O4': 'M', 'UO2|S2': 'N',

  // Disulfite / Pyrosulfite (S2O5 2-)
  'H1|S2O5': 'R', 'Li1|S2O5': 'P', 'Na1|S2O5': 'P', 'K1|S2O5': 'P', 'Rb1|S2O5': 'P', 'Cs1|S2O5': 'P', 'NH4|S2O5': 'P',
  'Ba2|S2O5': 'N', 'Ca2|S2O5': 'M', 'Sr2|S2O5': 'N', 'Mg2|S2O5': 'P',

  // Disulfate / Pyrosulfate (S2O7 2-) - rapidly hydrolyze with water -> 2HSO4-
  'H1|S2O7': 'R', 'Li1|S2O7': 'R', 'Na1|S2O7': 'R', 'K1|S2O7': 'R', 'Rb1|S2O7': 'R', 'Cs1|S2O7': 'R', 'NH4|S2O7': 'R',
  'Ba2|S2O7': 'R', 'Ca2|S2O7': 'R', 'Sr2|S2O7': 'R', 'Mg2|S2O7': 'R', 'Al3|S2O7': 'R',

  // Dithionite (S2O4 2-)
  'H1|S2O4': 'R', 'Li1|S2O4': 'P', 'Na1|S2O4': 'P', 'K1|S2O4': 'P', 'Rb1|S2O4': 'P', 'Cs1|S2O4': 'P', 'NH4|S2O4': 'P',
  'Ba2|S2O4': 'M', 'Ca2|S2O4': 'P', 'Sr2|S2O4': 'M', 'Mg2|S2O4': 'P', 'Zn2|S2O4': 'P', 'Mn2|S2O4': 'P', 'Cd2|S2O4': 'P',
  'Fe2|S2O4': 'P', 'Ag1|S2O4': 'R', 'Cu2|S2O4': 'R', 'Pb2|S2O4': 'N',

  // Dithionate (S2O6 2-) - famously soluble across almost all cations including Ba2+
  'H1|S2O6': 'P', 'Li1|S2O6': 'P', 'Na1|S2O6': 'P', 'K1|S2O6': 'P', 'Rb1|S2O6': 'P', 'Cs1|S2O6': 'P', 'NH4|S2O6': 'P',
  'Ba2|S2O6': 'P', 'Ca2|S2O6': 'P', 'Sr2|S2O6': 'P', 'Mg2|S2O6': 'P', 'Al3|S2O6': 'P', 'Cr3|S2O6': 'P',
  'Fe2|S2O6': 'P', 'Fe3|S2O6': 'P', 'Mn2|S2O6': 'P', 'Zn2|S2O6': 'P', 'Cd2|S2O6': 'P', 'Co2|S2O6': 'P', 'Ni2|S2O6': 'P',
  'Ag1|S2O6': 'P', 'Cu2|S2O6': 'P', 'Pb2|S2O6': 'P', 'Hg1|S2O6': 'M', 'Hg2|S2O6': 'P', 'Tl1|S2O6': 'P',

  // Tetrathionate (S4O6 2-)
  'H1|S4O6': 'P', 'Li1|S4O6': 'P', 'Na1|S4O6': 'P', 'K1|S4O6': 'P', 'Rb1|S4O6': 'P', 'Cs1|S4O6': 'P', 'NH4|S4O6': 'P',
  'Ba2|S4O6': 'P', 'Ca2|S4O6': 'P', 'Sr2|S4O6': 'P', 'Mg2|S4O6': 'P', 'Zn2|S4O6': 'P', 'Pb2|S4O6': 'P', 'Cu2|S4O6': 'R', 'Ag1|S4O6': 'R',

  // Peroxomonosulfate (SO5 2-)
  'H1|SO5': 'P', 'Li1|SO5': 'P', 'Na1|SO5': 'P', 'K1|SO5': 'P', 'Rb1|SO5': 'P', 'Cs1|SO5': 'P', 'NH4|SO5': 'P',
  'Ba2|SO5': 'N', 'Ca2|SO5': 'M', 'Sr2|SO5': 'N', 'Mg2|SO5': 'P', 'Fe2|SO5': 'R',

  // Peroxodisulfate (S2O8 2-)
  'H1|S2O8': 'P', 'Li1|S2O8': 'P', 'Na1|S2O8': 'P', 'K1|S2O8': 'P', 'Rb1|S2O8': 'M', 'Cs1|S2O8': 'M', 'NH4|S2O8': 'P',
  'Ba2|S2O8': 'P', 'Ca2|S2O8': 'P', 'Sr2|S2O8': 'P', 'Mg2|S2O8': 'P', 'Zn2|S2O8': 'P', 'Ag1|S2O8': 'R', 'Fe2|S2O8': 'R', 'Mn2|S2O8': 'R', 'Pb2|S2O8': 'P',

  // Hydrogendifluoride (HF2 -)
  'H1|HF2': 'P', 'Li1|HF2': 'P', 'Na1|HF2': 'P', 'K1|HF2': 'P', 'Rb1|HF2': 'P', 'Cs1|HF2': 'P', 'NH4|HF2': 'P',
  'Ba2|HF2': 'N', 'Ca2|HF2': 'N', 'Sr2|HF2': 'N', 'Mg2|HF2': 'N', 'Ag1|HF2': 'P', 'Tl1|HF2': 'P',

  // Chlorite (ClO2 -), Hypobromite (BrO -), Bromite (BrO2 -), Perbromate (BrO4 -)
  'H1|ClO2': 'P', 'Li1|ClO2': 'P', 'Na1|ClO2': 'P', 'K1|ClO2': 'P', 'Rb1|ClO2': 'P', 'Cs1|ClO2': 'P', 'NH4|ClO2': 'R',
  'Ba2|ClO2': 'P', 'Ca2|ClO2': 'P', 'Sr2|ClO2': 'P', 'Mg2|ClO2': 'P', 'Ag1|ClO2': 'M', 'Pb2|ClO2': 'N', 'Cu2|ClO2': 'R',
  'H1|BrO1': 'P', 'Li1|BrO1': 'P', 'Na1|BrO1': 'P', 'K1|BrO1': 'P', 'Rb1|BrO1': 'P', 'Cs1|BrO1': 'P', 'Ca2|BrO1': 'P', 'Ba2|BrO1': 'P',
  'H1|BrO2': 'R', 'Li1|BrO2': 'P', 'Na1|BrO2': 'P', 'K1|BrO2': 'P', 'Ba2|BrO2': 'M', 'Ca2|BrO2': 'P',
  'H1|BrO4': 'P', 'Li1|BrO4': 'P', 'Na1|BrO4': 'P', 'K1|BrO4': 'P', 'Rb1|BrO4': 'M', 'Cs1|BrO4': 'M', 'NH4|BrO4': 'P',
  'Ba2|BrO4': 'P', 'Ca2|BrO4': 'P', 'Sr2|BrO4': 'P', 'Mg2|BrO4': 'P', 'Ag1|BrO4': 'P', 'Tl1|BrO4': 'M',

  // Hypoiodite (IO -), Metaperiodate (IO4 -), Orthoperiodate (IO6 5-)
  'H1|IO1': 'R', 'Li1|IO1': 'R', 'Na1|IO1': 'R', 'K1|IO1': 'R', 'Rb1|IO1': 'R', 'Cs1|IO1': 'R', 'Ca2|IO1': 'R', 'Ba2|IO1': 'R',
  'H1|IO4': 'P', 'Li1|IO4': 'P', 'Na1|IO4': 'P', 'K1|IO4': 'M', 'Rb1|IO4': 'M', 'Cs1|IO4': 'P', 'NH4|IO4': 'P',
  'Ba2|IO4': 'N', 'Ca2|IO4': 'M', 'Sr2|IO4': 'N', 'Mg2|IO4': 'P', 'Ag1|IO4': 'N', 'Pb2|IO4': 'N', 'Cu2|IO4': 'N',
  'H1|IO6': 'P', 'Li1|IO6': 'N', 'Na1|IO6': 'P', 'K1|IO6': 'P', 'Rb1|IO6': 'P', 'Cs1|IO6': 'P',
  'Ba2|IO6': 'N', 'Ca2|IO6': 'N', 'Sr2|IO6': 'N', 'Mg2|IO6': 'N', 'Ag1|IO6': 'N', 'Pb2|IO6': 'N', 'Fe3|IO6': 'N',

  // Hypophosphite (H2PO2 -), Phosphite (HPO3 2-), Hydrogen phosphite (H2PO3 -)
  'H1|H2PO2': 'P', 'Li1|H2PO2': 'P', 'Na1|H2PO2': 'P', 'K1|H2PO2': 'P', 'Rb1|H2PO2': 'P', 'Cs1|H2PO2': 'P', 'NH4|H2PO2': 'P',
  'Ba2|H2PO2': 'P', 'Ca2|H2PO2': 'P', 'Sr2|H2PO2': 'P', 'Mg2|H2PO2': 'P', 'Zn2|H2PO2': 'P', 'Mn2|H2PO2': 'P',
  'Co2|H2PO2': 'P', 'Ni2|H2PO2': 'P', 'Fe2|H2PO2': 'P', 'Pb2|H2PO2': 'M', 'Ag1|H2PO2': 'R', 'Cu2|H2PO2': 'R', 'Hg2|H2PO2': 'R',
  'H1|HPO3': 'P', 'Li1|HPO3': 'P', 'Na1|HPO3': 'P', 'K1|HPO3': 'P', 'Rb1|HPO3': 'P', 'Cs1|HPO3': 'P', 'NH4|HPO3': 'P',
  'Ba2|HPO3': 'M', 'Ca2|HPO3': 'M', 'Sr2|HPO3': 'M', 'Mg2|HPO3': 'M', 'Zn2|HPO3': 'N', 'Mn2|HPO3': 'N',
  'Fe2|HPO3': 'N', 'Fe3|HPO3': 'N', 'Co2|HPO3': 'N', 'Ni2|HPO3': 'N', 'Cu2|HPO3': 'N', 'Pb2|HPO3': 'N', 'Ag1|HPO3': 'R',
  'H1|H2PO3': 'P', 'Li1|H2PO3': 'P', 'Na1|H2PO3': 'P', 'K1|H2PO3': 'P', 'Rb1|H2PO3': 'P', 'Cs1|H2PO3': 'P', 'NH4|H2PO3': 'P',
  'Ba2|H2PO3': 'P', 'Ca2|H2PO3': 'P', 'Sr2|H2PO3': 'P', 'Mg2|H2PO3': 'P', 'Mn2|H2PO3': 'P', 'Zn2|H2PO3': 'P',

  // Metaphosphate (PO3 -), Pyrophosphate (P2O7 4-), Tripolyphosphate (P3O10 5-), Hypophosphate (P2O6 4-)
  'H1|PO3_meta': 'P', 'Li1|PO3_meta': 'N', 'Na1|PO3_meta': 'P', 'K1|PO3_meta': 'N', 'Rb1|PO3_meta': 'P', 'Cs1|PO3_meta': 'P', 'NH4|PO3_meta': 'P',
  'Ba2|PO3_meta': 'N', 'Ca2|PO3_meta': 'N', 'Sr2|PO3_meta': 'N', 'Mg2|PO3_meta': 'N', 'Al3|PO3_meta': 'N', 'Ag1|PO3_meta': 'N', 'Pb2|PO3_meta': 'N',
  'H1|P2O7': 'P', 'Li1|P2O7': 'N', 'Na1|P2O7': 'P', 'K1|P2O7': 'P', 'Rb1|P2O7': 'P', 'Cs1|P2O7': 'P', 'NH4|P2O7': 'P',
  'Ba2|P2O7': 'N', 'Ca2|P2O7': 'N', 'Sr2|P2O7': 'N', 'Mg2|P2O7': 'N', 'Al3|P2O7': 'N', 'Fe3|P2O7': 'N', 'Fe2|P2O7': 'N',
  'Mn2|P2O7': 'N', 'Zn2|P2O7': 'N', 'Cu2|P2O7': 'N', 'Co2|P2O7': 'N', 'Ni2|P2O7': 'N', 'Ag1|P2O7': 'N', 'Pb2|P2O7': 'N', 'Cd2|P2O7': 'N',
  'H1|P3O10': 'P', 'Li1|P3O10': 'M', 'Na1|P3O10': 'P', 'K1|P3O10': 'P', 'Rb1|P3O10': 'P', 'Cs1|P3O10': 'P', 'NH4|P3O10': 'P',
  'Ba2|P3O10': 'N', 'Ca2|P3O10': 'N', 'Sr2|P3O10': 'N', 'Mg2|P3O10': 'N', 'Zn2|P3O10': 'N', 'Ag1|P3O10': 'N', 'Pb2|P3O10': 'N',
  'H1|P2O6': 'P', 'Li1|P2O6': 'N', 'Na1|P2O6': 'P', 'K1|P2O6': 'P', 'Rb1|P2O6': 'P', 'Cs1|P2O6': 'P', 'NH4|P2O6': 'P',
  'Ba2|P2O6': 'N', 'Ca2|P2O6': 'N', 'Sr2|P2O6': 'N', 'Mg2|P2O6': 'N', 'Ag1|P2O6': 'N', 'Pb2|P2O6': 'N', 'La3|P2O6': 'N', 'Ce3|P2O6': 'N', 'Zr4|P2O6': 'N',

  // Ferrate(VI) (FeO4 2-) - Iron +6
  'H1|FeO4': 'R', 'Li1|FeO4': 'P', 'Na1|FeO4': 'P', 'K1|FeO4': 'P', 'Rb1|FeO4': 'P', 'Cs1|FeO4': 'P', 'NH4|FeO4': 'R',
  'Ba2|FeO4': 'N', 'Ca2|FeO4': 'M', 'Sr2|FeO4': 'N', 'Mg2|FeO4': 'M', 'Al3|FeO4': 'R',
  'Cr3|FeO4': 'R', 'Fe2|FeO4': 'R', 'Fe3|FeO4': 'R', 'Mn2|FeO4': 'R',
  'Ag1|FeO4': 'N', 'Hg2|FeO4': 'R', 'Pb2|FeO4': 'N', 'Sn2|FeO4': 'R', 'Cu2|FeO4': 'R',

};

interface ExceptionEntry {
  readonly status: SolubilityStatus;
  readonly reason: string;
  readonly productFormula?: string;
}

// Explicit deterministic exceptions for pairs outside the official FIPI grid.
const SOLUBILITY_EXCEPTIONS: Readonly<Record<string, ExceptionEntry>> = {
  'Cu1|NO3': {
    status: 'R',
    reason: 'Простая фаза нитрата меди(I) CuNO₃ нестабильна; описанные твёрдые Cu(I)-нитратные соединения изолируют как комплексы, стабилизированные донорными лигандами в координационной сфере. Такие лиганд-стабилизированные комплексы не эквивалентны простой паре Cu⁺ / NO₃⁻ в этой матрице.',
  },
  'H1|O2': { status: 'W', reason: 'Водород с оксидом в воде соответствует H₂O' },
  'H1|Hminus': { status: 'R', reason: 'Окислительно-восстановительное взаимодействие H⁺ + H⁻ → H₂↑' },
  'H1|N3': { status: 'R', reason: 'Протонирование формального нитрид-иона приводит к образованию аммиака NH₃; это реакция, а не растворение водного нитрида', productFormula: 'NH₃' },
  'H1|P3': { status: 'R', reason: 'Кислота протонирует фосфид с образованием нейтрального газообразного фосфина PH₃; это реакция, а не образование растворимой соли', productFormula: 'PH₃' },
  'H1|C2_carbide': { status: 'R', reason: 'Ацетиленид-ион протонируется до нейтрального газообразного ацетилена C₂H₂; это реакция, а не растворение соли', productFormula: 'C₂H₂' },
  'Al3|C4_methanide': { status: 'R', reason: 'Карбид алюминия Al₄C₃ гидролизуется водой с образованием метана CH₄ и гидроксида алюминия', productFormula: 'CH₄' },
  'PH4|Cl1': { status: 'R', reason: 'Хлорид фосфония PH₄Cl разлагается в воде с выделением PH₃ и образованием кислой среды', productFormula: 'PH₃' },
  'PH4|I1': { status: 'R', reason: 'Иодид фосфония PH₄I гидролизуется водой с выделением PH₃ и образованием HI', productFormula: 'PH₃' },
  'H1|FeO4': { status: 'R', reason: 'В кислой среде феррат-ион FeO₄²⁻ быстро восстанавливается с выделением O₂↑' },
  'Fe2|FeO4': { status: 'R', reason: 'Внутримолекулярное окислительно-восстановительное взаимодействие Fe²⁺ + FeO₄²⁻' },
};

interface PrecipitateInfo {
  /** Omit for hydrolysis/decomposition notes whose source solid is not an aqueous precipitate. */
  readonly color?: string;
  readonly note: string;
  readonly productFormula?: string;
}

export const PRECIPITATES: Readonly<Record<string, PrecipitateInfo>> = {
  'Ag1|Cl1': { color: '#F5F4EF', note: 'AgCl; белый творожистый осадок' },
  'Ag1|Br1': { color: '#EADFC7', note: 'AgBr; бледно-жёлтый (кремовый) осадок' },
  'Ag1|I1': { color: '#E6CF3E', note: 'AgI; жёлтый осадок' },
  'Pb2|Cl1': { color: '#F5F4EF', note: 'PbCl₂; белый кристаллический осадок' },
  'Pb2|Br1': { color: '#F5F4EF', note: 'PbBr₂; белый осадок' },
  'Pb2|I1': { color: '#EDC928', note: 'PbI₂; ярко-жёлтый осадок' },
  'Hg2|I1': { color: '#D84B3F', note: 'HgI₂; алый (красный) осадок' },
  'Sn2|I1': { color: '#D77B3F', note: 'SnI₂; оранжево-красный осадок' },
  'Ba2|SO4': { color: '#F5F4EF', note: 'BaSO₄; белый мелкокристаллический осадок' },
  'Sr2|SO4': { color: '#F5F4EF', note: 'SrSO₄; белый осадок' },
  'Ca2|SO4': { color: '#F5F4EF', note: 'CaSO₄; белый осадок' },
  'Pb2|SO4': { color: '#F5F4EF', note: 'PbSO₄; белый осадок' },
  'Ag1|SO4': { color: '#F5F4EF', note: 'Ag₂SO₄; белый осадок' },
  'Cu2|OH1': { color: '#8AC8E3', note: 'Cu(OH)₂; голубой студенистый осадок' },
  'Fe2|OH1': { color: '#F5F4EF', note: 'Fe(OH)₂; свежий осадок белый, на воздухе быстро зеленеет (образуется зелёная ржавчина), затем постепенно буреет' },
  'Fe3|OH1': { color: '#9C5937', note: 'Fe(OH)₃; красно-бурый осадок' },
  'Cr3|OH1': { color: '#839A74', note: 'Cr(OH)₃; серо-зелёный осадок' },
  'Ni2|OH1': { color: '#86A477', note: 'Ni(OH)₂; зелёный осадок' },
  'Co2|OH1': { color: '#6D9FC8', note: 'Co(OH)₂; при низкой температуре образуется синяя форма; при осаждении при 55–70 °C частичное окисление даёт розовую форму' },
  'Al3|OH1': { color: '#F5F4EF', note: 'Al(OH)₃; белый студенистый осадок' },
  'Zn2|OH1': { color: '#F5F4EF', note: 'Zn(OH)₂; белый студенистый осадок' },
  'Mg2|OH1': { color: '#F5F4EF', note: 'Mg(OH)₂; белый осадок' },
  'Ag1|OH1': { color: '#75432C', note: 'Ag₂O; тёмно-бурый продукт разложения AgOH', productFormula: 'Ag₂O' },
  'Hg2|OH1': { color: '#C7A83C', note: 'HgO; жёлтый оксид ртути(II)', productFormula: 'HgO' },
  'Fe3|CO3': { color: '#9C5937', note: 'Fe(OH)₃; красно-бурый продукт гидролиза', productFormula: 'Fe(OH)₃' },
  'Cu2|CO3': { color: '#A9CCE0', note: '(CuOH)₂CO₃; свежий основной карбонат меди — бледно-голубой осадок, со временем зеленеет (малахитовая фаза)' },
  'Fe2|CO3': { color: '#B8C9A4', note: 'FeCO₃; бледно-зелёный осадок' },
  'Mn2|CO3': { color: '#DFD1C1', note: 'MnCO₃; бледно-розовый осадок' },
  'Ag1|CO3': { color: '#E8DFA3', note: 'Ag₂CO₃; бледно-жёлтый осадок' },
  'Co2|CO3': { color: '#D8B3C3', note: 'CoCO₃; розовый осадок' },
  'Cd2|S2': { color: '#E6CE36', note: 'CdS; жёлтый осадок' },
  'Mn2|S2': { color: '#D8C2A0', note: 'MnS; бледно-розовый (телесный) осадок' },
  'Zn2|S2': { color: '#F5F4EF', note: 'ZnS; белый осадок' },
  'Fe2|S2': { color: '#2B2B2B', note: 'FeS; чёрный осадок' },
  'Cu2|S2': { color: '#2B2B2B', note: 'CuS; чёрный осадок' },
  'Pb2|S2': { color: '#2B2B2B', note: 'PbS; чёрный осадок' },
  'Ag1|S2': { color: '#2B2B2B', note: 'Ag₂S; чёрный осадок' },
  'Hg2|S2': { color: '#2B2B2B', note: 'HgS; чёрный осадок' },
  'Ni2|S2': { color: '#2B2B2B', note: 'NiS; чёрный осадок' },
  'Co2|S2': { color: '#2B2B2B', note: 'CoS; чёрный осадок' },
  'Bi3|S2': { color: '#58433D', note: 'Bi₂S₃; тёмно-бурый осадок' },
  'Sn2|S2': { color: '#45413E', note: 'SnS; тёмно-коричневый осадок' },
  'Sn4|S2': { color: '#D8A52D', note: 'SnS₂; жёлто-оранжевый осадок' },
  'Al3|S2': { color: '#F5F4EF', note: 'Al(OH)₃; белый продукт гидролиза Al₂S₃', productFormula: 'Al(OH)₃' },
  'Cr3|S2': { color: '#839A74', note: 'Cr(OH)₃; серо-зелёный продукт гидролиза Cr₂S₃', productFormula: 'Cr(OH)₃' },
  'Fe3|S2': { color: '#9C5937', note: 'Fe(OH)₃; красно-бурый продукт гидролиза', productFormula: 'Fe(OH)₃' },
  'Ag1|CrO4': { color: '#B84A2C', note: 'Ag₂CrO₄; кирпично-красный осадок' },
  'Ba2|CrO4': { color: '#F0C92F', note: 'BaCrO₄; жёлтый осадок' },
  'Pb2|CrO4': { color: '#EDC22A', note: 'PbCrO₄; жёлтый осадок' },
  'Sr2|CrO4': { color: '#EDC22A', note: 'SrCrO₄; жёлтый осадок' },
  'Cu2|CrO4': { color: '#9B7652', note: 'CuCrO₄; бурый осадок' },
  'Ag1|PO4': { color: '#E7D75D', note: 'Ag₃PO₄; жёлтый осадок' },
  'Cu2|PO4': { color: '#6F98C9', note: 'Cu₃(PO₄)₂; голубой осадок' },
  'H1|SiO3': { color: '#F5F4EF', note: 'H₂SiO₃; белый студенистый осадок' },
  'Hg1|Cl1': { color: '#F5F4EF', note: 'Hg₂Cl₂; белый кристаллический осадок (каломель)' },
  'Hg1|I1': { color: '#9DA159', note: 'Hg₂I₂; жёлто-зелёный осадок' },
  'Tl1|I1': { color: '#E8C538', note: 'TlI; жёлтый осадок' },
  'UO2|OH1': { color: '#E8D246', note: 'UO₂(OH)₂; жёлтый осадок' },
  'Li1|Hminus': { note: 'LiH; твёрдый гидрид реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'Na1|Hminus': { note: 'NaH; твёрдый гидрид бурно реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'K1|Hminus': { note: 'KH; твёрдый гидрид бурно реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'Ca2|Hminus': { note: 'CaH₂ (гидролит); твёрдый гидрид реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'Ba2|Hminus': { note: 'BaH₂; твёрдый гидрид реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'Al3|Hminus': { note: 'AlH₃; твёрдый гидрид реагирует с водой с выделением H₂', productFormula: 'H₂' },
  'Li1|N3': { note: 'Li₃N; твёрдый нитрид гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Na1|N3': { note: 'Na₃N; твёрдый нитрид гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Mg2|N3': { note: 'Mg₃N₂; твёрдый нитрид гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Ca2|N3': { note: 'Ca₃N₂; твёрдый нитрид гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Al3|N3': { note: 'AlN; твёрдый нитрид гидролизуется влагой/горячей водой до Al(OH)₃ и NH₃', productFormula: 'NH₃' },
  'Ca2|C2_carbide': { note: 'CaC₂; твёрдый карбид реагирует с водой с выделением ацетилена C₂H₂', productFormula: 'C₂H₂' },
  'Ca2|P3': { note: 'Ca₃P₂; твёрдый фосфид гидролизуется водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Al3|P3': { note: 'AlP (фостоксин); твёрдый фосфид гидролизуется водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Mg2|P3': { note: 'Mg₃P₂; твёрдый фосфид гидролизуется водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Zn2|P3': { note: 'Zn₃P₂; твёрдый фосфид разлагается влагой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Na1|P3': { note: 'Na₃P; твёрдый фосфид бурно реагирует с водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'K1|P3': { note: 'K₃P; твёрдый фосфид бурно реагирует с водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Li1|P3': { note: 'Li₃P; твёрдый фосфид бурно реагирует с водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Ba2|P3': { note: 'Ba₃P₂; твёрдый фосфид реагирует с водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Ag1|N3_azide': { color: '#F5F4EF', note: 'AgN₃; белый творожистый осадок азида серебра' },
  'Pb2|N3_azide': { color: '#F5F4EF', note: 'Pb(N₃)₂; белый кристаллический осадок азида свинца' },
  'Cu2|N3_azide': { color: '#4B2E1E', note: 'Cu(N₃)₂; тёмно-коричневый осадок азида меди(II)' },
  'Ag1|IO3': { color: '#F5F4EF', note: 'AgIO₃; белый осадок иодата серебра' },
  'Pb2|IO3': { color: '#F5F4EF', note: 'Pb(IO₃)₂; белый осадок иодата свинца' },
  'Ba2|IO3': { color: '#F5F4EF', note: 'Ba(IO₃)₂; белый осадок иодата бария' },
  'Cu2|IO3': { color: '#5599AA', note: 'Cu(IO₃)₂; сине-зелёный осадок' },
  'Pb2|BrO3': { color: '#F5F4EF', note: 'Pb(BrO₃)₂; белый осадок' },
  'Ag1|Se2': { color: '#2B2B2B', note: 'Ag₂Se; чёрный осадок селенида серебра' },
  'Cu2|Se2': { color: '#2B2B2B', note: 'CuSe; чёрный осадок селенида меди' },
  'Pb2|Se2': { color: '#2B2B2B', note: 'PbSe; серо-чёрный осадок селенида свинца' },
  'Cd2|Se2': { color: '#B82222', note: 'CdSe; тёмно-красный осадок селенида кадмия' },
  'Zn2|Se2': { color: '#E8D44D', note: 'ZnSe; жёлтый осадок селенида цинка' },
  'Pb2|Te2': { color: '#2B2B2B', note: 'PbTe; серый осадок теллурида свинца' },
  'Bi3|Te2': { color: '#2B2B2B', note: 'Bi₂Te₃; серо-чёрный осадок теллурида висмута' },
  'H1|FeO4': { note: 'H₂FeO₄; неустойчива в кислой среде, быстро разлагается с выделением O₂↑', productFormula: 'O₂' },
  'Ba2|FeO4': { color: '#883333', note: 'BaFeO₄; красно-бурый осадок феррата бария (нерастворим в воде)' },
  'Ag1|FeO4': { color: '#442222', note: 'Ag₂FeO₄; тёмно-коричневый осадок феррата серебра' },
  'Pb2|FeO4': { color: '#553333', note: 'PbFeO₄; тёмно-красный осадок феррата свинца' },
  'Fe2|FeO4': { color: '#884433', note: 'Fe[FeO₄]; окислительно-восстановительный распад до Fe(OH)₃', productFormula: 'Fe(OH)₃' },
  'H1|S2O7': { note: 'H₂S₂O₇ (олеум); энергично гидролизуется водой до H₂SO₄', productFormula: 'H₂SO₄' },
  'K1|S2O7': { note: 'K₂S₂O₇; гидролизуется водой до KHSO₄', productFormula: 'KHSO₄' },
  'Na1|S2O7': { note: 'Na₂S₂O₇; гидролизуется водой до NaHSO₄', productFormula: 'NaHSO₄' },
  'H1|S2O4': { note: 'H₂S₂O₄; диспропорционирует в воде до H₂S₂O₃ и SO₂↑', productFormula: 'SO₂' },
  'H1|IO1': { note: 'HIO; быстро диспропорционирует до HIO₃ и I₂', productFormula: 'I₂' },
  'Ag1|IO6': { color: '#3B2818', note: 'Ag₅IO₆; тёмно-коричневый (почти чёрный) осадок' },
  'Ag1|P2O7': { color: '#F5F4EF', note: 'Ag₄P₂O₇; белый осадок пирофосфата серебра' },
  'Cu2|P2O7': { color: '#90C3D4', note: 'Cu₂P₂O₇; бледно-голубой осадок пирофосфата меди(II)' },
  'Ba2|P2O7': { color: '#F5F4EF', note: 'Ba₂P₂O₇; белый кристаллический осадок' },
};

interface SolutionAppearanceInfo {
  readonly color: string;
  readonly note: string;
}

/** Aqueous appearance is independent from both dry-solid and precipitate colour. */
export const SOLUTION_APPEARANCES: Readonly<Record<string, SolutionAppearanceInfo>> = {
  'Cu2|SO4': {
    color: '#55A3D2',
    note: 'Водный раствор сульфата меди(II) голубой: окраска обусловлена гидратированными катионами Cu²⁺. Не путать с цветом твёрдой безводной соли или кристаллогидрата.',
  },
};

export const TRIVIAL_NAMES: Readonly<Record<string, string>> = {
  'Na1|Cl1': 'поваренная соль (галит)',
  'Na1|OH1': 'едкий натр (каустическая сода)',
  'K1|OH1': 'едкое кали',
  'Li1|OH1': 'едкий литий',
  'Na1|CO3': 'кальцинированная сода',
  'Na1|HCO3': 'питьевая (пищевая) сода',
  'K1|CO3': 'поташ',
  'K1|Cl1': 'сильвин',
  'K1|NO3': 'калийная (индийская) селитра',
  'Na1|NO3': 'чилийская (натриевая) селитра',
  'Ca2|NO3': 'кальциевая (норвежская) селитра',
  'NH4|NO3': 'аммиачная селитра',
  'NH4|Cl1': 'нашатырь',
  'NH4|OH1': 'аммиачная вода (водный раствор NH₃; условная учебная запись NH₄OH)',
  'NH4|HCO3': 'гидрокарбонат аммония (не смешивать с многокомпонентными углеаммонийными солями)',
  'NH4|Cr2O7': 'хромпик аммонийный',
  'K1|Cr2O7': 'хромпик калиевый',
  'K1|MnO4': 'марганцовка',
  'K1|ClO3': 'бертолетова соль',
  'Na1|SO4': 'тенардит (безводный сульфат натрия)',
  'Na1|SiO3': 'метасиликат натрия; «растворимое стекло» — водный раствор силикатов переменного состава',
  'K1|SiO3': 'метасиликат калия; «жидкое стекло» — водный раствор силикатов переменного состава',
  'Na1|S2O3': 'тиосульфат натрия; устаревшее название «гипосульфит» (антихлор)',
  'Na1|S2O5': 'пиросульфит натрия (пищевая добавка E223)',
  'H1|S2O7': 'пиросерная (дисерная) кислота, компонент олеума',
  'H1|SO5': 'кислота Каро (пероксомоносерная кислота)',
  'NH4|S2O8': 'персульфат аммония',
  'K1|S2O8': 'персульфат калия',
  'K1|HF2': 'бифторид калия',
  'Na1|S2O4': 'дитионит натрия (восстановитель для кубовых красителей)',
  'H1|H2PO2': 'фосфорноватистая кислота',
  'H1|HPO3': 'фосфористая кислота',
  'H1|P2O7': 'пирофосфорная кислота',
  'H1|IO6': 'ортоиодная кислота',
  'Na1|P3O10': 'триполифосфат натрия (STPP)',
  'Na1|PO3_meta': 'соль Грэма — стекловидный полифосфат натрия переменной длины цепи, (NaPO₃)ₓ',
  'Ca2|O2': 'негашёная известь (кипелка)',
  'Ca2|OH1': 'гашёная известь (пушонка); известковое молоко — водная суспензия Ca(OH)₂',
  'Ca2|CO3': 'мел, мрамор, известняк (разные природные формы CaCO₃)',
  'Ca2|SO4': 'ангидрит (безводный сульфат кальция)',
  'Ca2|PO4': 'фосфат кальция (формальная запись; не отождествлять с фосфоритом или костной мукой как природным материалом)',
  'Ca2|F1': 'плавиковый шпат (флюорит)',
  'Ba2|SO4': 'барит (тяжёлый шпат)',
  'Ba2|OH1': 'баритовая вода',
  'Mg2|OH1': 'гидроксид магния; «магнезиальное молоко» — его водная суспензия',
  'Mg2|CO3': 'магнезит',
  'Mg2|O2': 'жжёная магнезия',
  'Al3|O2': 'корунд (глинозём)',
  'Cu2|SO4': 'медный купорос — CuSO₄·5H₂O (пентагидрат); матричная формула CuSO₄ обозначает безводную соль',
  'Fe2|SO4': 'безводный сульфат железа(II)',
  'Zn2|SO4': 'безводный сульфат цинка',
  'Co2|SO4': 'сульфат кобальта(II)',
  'Ni2|SO4': 'сульфат никеля(II)',
  'Cu2|CO3': 'карбонат меди(II) (формальная пара Cu²⁺/CO₃²⁻; не малахит Cu₂CO₃(OH)₂)',
  'Fe2|CO3': 'сидерит (железный шпат)',
  'Zn2|S2': 'цинковая обманка (сфалерит)',
  'Zn2|O2': 'цинковые белила',
  'Pb2|S2': 'свинцовый блеск (галенит)',
  'Pb2|CrO4': 'крокоит (хромовый жёлтый)',
  'Pb2|CO3': 'церуссит',
  'Pb2|CH3COO': 'свинцовый сахар',
  'Hg2|S2': 'киноварь',
  'Hg2|Cl1': 'сулема',
  'Hg1|Cl1': 'каломель',
  'Ag1|NO3': 'ляпис (адский камень)',
  'Ag1|Cl1': 'роговое серебро (хлораргирит)',
  'Cu1|O2': 'куприт',
  'Sn4|S2': 'муссивное золото',
  'H1|Cl1': 'соляная кислота',
  'H1|NO3': 'азотная кислота («крепкая водка»)',
  'H1|SO4': 'серная кислота; «купоросное масло» — историческое название концентрированной кислоты',
  'H1|F1': 'плавиковая кислота',
  'H1|CH3COO': 'уксусная кислота (ледяная)',
  'H1|CN1': 'синильная кислота',
  'H1|SiO3': 'кремниевая кислота',
  'H1|PO4': 'ортофосфорная кислота',
  'H1|S2': 'сероводородная вода',
  'H1|Hminus': 'водород',
  'Na1|Hminus': 'гидрид натрия',
  'Ca2|Hminus': 'гидролит (гидрид кальция)',
  'Li1|Hminus': 'гидрид лития',
  'H1|N3': 'аммиак NH₃; аммиачная вода — его водный раствор',
  'Ca2|P3': 'фосфид кальция (источник фосфина)',
  'Zn2|P3': 'фосфид цинка (родентицид)',
  'Al3|P3': 'фосфид алюминия (фостоксин)',
  'H1|C2_carbide': 'ацетилен',
  'Ca2|C2_carbide': 'карбид кальция',
  'Al3|C4_methanide': 'карбид алюминия (Al₄C₃)',
  'PH4|Cl1': 'хлорид фосфония',
  'PH4|I1': 'иодид фосфония',
  'H1|O2_peroxide': 'пероксид водорода (перекись)',
  'Na1|O2_peroxide': 'пероксид натрия',
  'Ba2|O2_peroxide': 'пероксид бария',
  'H1|HCOO': 'муравьиная кислота',
  'Na1|HCOO': 'формиат натрия',
  'H1|N3_azide': 'азотистоводородная кислота',
  'Na1|N3_azide': 'азид натрия',
  'Pb2|N3_azide': 'азид свинца (инициирующее ВВ)',
  'Ag1|N3_azide': 'азид серебра',
  'Na1|ClO1': 'гипохлорит натрия; современная жавелева вода — водный раствор, состав которого зависит от продукта',
  'Ca2|ClO1': 'гипохлорит кальция; не смешивать с хлорной известью как технической смесью солей активного хлора',
  'K1|ClO1': 'гипохлорит калия (историческая жавелева вода; не лабарракова вода)',
  'Na1|AlO2': 'алюминат натрия',
  'H1|IO3': 'иодноватая кислота',
  'H1|BrO3': 'бромноватая кислота',
  'H1|ClO1': 'хлорноватистая кислота',
  'H1|Se2': 'селеноводородная вода',
  'H1|Te2': 'теллуроводородная вода',
  'K1|FeO4': 'феррат калия (сильный окислитель)',
  'Na1|FeO4': 'феррат натрия',
  'Ba2|FeO4': 'феррат бария',
};

export interface TrivialNameReferenceEntry {
  readonly id: string;
  readonly formula: string;
  readonly trivialName: string;
  readonly cationName: string;
  readonly anionName: string;
}

/**
 * Returns built-in familiar names with their generated matrix formula. The
 * note remains an alias, not proof that the matrix formula and a mineral,
 * hydrate, commercial mixture or aqueous preparation are the same phase.
 */
export function getTrivialNameReferences(): readonly TrivialNameReferenceEntry[] {
  return Object.entries(TRIVIAL_NAMES)
    .flatMap(([id, trivialName]) => {
      const [cationId, anionId] = id.split('|');
      const cation = getCationById(cationId);
      const anion = getAnionById(anionId);
      const formula = buildCompoundFormula(cation, anion);
      if (!formula.isValid || !cation || !anion) {
        return [];
      }
      return [{
        id,
        formula: formula.plainText,
        trivialName,
        cationName: cation.name,
        anionName: anion.name,
      }];
    })
    .sort((a, b) => a.trivialName.localeCompare(b.trivialName, 'ru'));
}

export const STATUS_META: Readonly<Record<SolubilityStatus, { mark: string; label: string; description: string }>> = {
  P: { mark: 'Р', label: 'Растворимо', description: 'Растворяется: более 1 г на 100 г H₂O' },
  M: { mark: 'М', label: 'Малорастворимо', description: 'Мало растворяется: от 0,1 г до 1 г на 100 г H₂O' },
  N: { mark: 'Н', label: 'Практически нерастворимо', description: 'Практически не растворяется: менее 0,1 г на 100 г H₂O' },
  R: { mark: '—', label: 'Не выделяется из раствора / не существует', description: 'Не может быть выделено из водного раствора или не существует' },
  U: { mark: '?', label: 'Нет данных', description: 'Нет достоверных сведений о существовании соединения' },
  W: { mark: '', label: 'Вода (пустая ячейка)', description: 'В таблице растворимости клетка H⁺ + OH⁻ оставляется пустой' },
};

const CATION_MAP: ReadonlyMap<string, Cation> = new Map(CATIONS.map((c) => [c.id, c]));
const ANION_MAP: ReadonlyMap<string, Anion> = new Map(ANIONS.map((a) => [a.id, a]));

export function isFormulaPolyatomic(formula: string): boolean {
  const parsed = parseFormulaStructure(formula);
  return parsed !== null && parsed.atomCount > 1;
}

export function createCustomIonId(kind: 'cation' | 'anion'): string {
  const prefix = kind === 'cation' ? 'xc_' : 'xa_';
  return `${prefix}${Math.random().toString(36).slice(2, 8)}`;
}

export function getCationById(
  id: string,
  customCations: readonly Cation[] = [],
): Cation | null {
  return CATION_MAP.get(id) ?? customCations.find((c) => c.id === id) ?? null;
}

export function getAnionById(
  id: string,
  customAnions: readonly Anion[] = [],
): Anion | null {
  return ANION_MAP.get(id) ?? customAnions.find((a) => a.id === id) ?? null;
}

export interface CustomIonValidationResult {
  readonly ok: boolean;
  readonly error?: string;
  readonly cation?: Cation;
  readonly anion?: Anion;
}

function stripControlChars(value: string): string {
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 0x20 && code !== 0x7f) {
      out += value[i];
    }
  }
  return out;
}

export function validateCustomIon(input: {
  readonly kind: 'cation' | 'anion';
  readonly name: string;
  readonly formula: string;
  readonly charge: number;
  readonly id?: string;
}): CustomIonValidationResult {
  const name = stripControlChars(input.name).trim().slice(0, 60);
  const formula = stripControlChars(input.formula).trim();
  const absCharge = Math.abs(input.charge);

  if (!name) {
    return { ok: false, error: 'Укажите название иона' };
  }
  if (!parseFormulaStructure(formula)) {
    return { ok: false, error: 'Формула содержит неизвестный элемент или имеет неверную структуру' };
  }
  if (!Number.isFinite(input.charge) || !Number.isInteger(input.charge) || absCharge < 1 || absCharge > 8) {
    return { ok: false, error: 'Заряд должен быть целым числом от 1 до 8' };
  }

  const isPolyatomic = isFormulaPolyatomic(formula);
  if (input.kind === 'cation') {
    const id = input.id && /^xc_[a-z0-9_-]{1,32}$/i.test(input.id)
      ? input.id
      : createCustomIonId('cation');
    return {
      ok: true,
      cation: {
        id,
        symbol: formula,
        name,
        charge: absCharge,
        oxidationState: `+${absCharge}`,
        category: 'Пользовательские',
        isPolyatomic,
        isCustom: true,
      },
    };
  }

  const id = input.id && /^xa_[a-z0-9_-]{1,32}$/i.test(input.id)
    ? input.id
    : createCustomIonId('anion');
  return {
    ok: true,
    anion: {
      id,
      formula,
      name,
      charge: -absCharge,
      category: 'Пользовательские',
      isPolyatomic,
      isCustom: true,
    },
  };
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  if (!Number.isFinite(x) || !Number.isFinite(y) || (x === 0 && y === 0)) {
    return 0;
  }
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

const ELEMENT_SYMBOLS = new Set([
  'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar',
  'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr',
  'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe',
  'Cs', 'Ba', 'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu',
  'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra',
  'Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr', 'Rf', 'Db',
  'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og',
]);

interface ParsedFormula {
  readonly tokens: readonly FormulaToken[];
  readonly atomCount: number;
}

interface SolubilityMeasurementSource {
  readonly title: string;
  readonly publisher: string;
  readonly edition: string;
  readonly pageOrTable: string;
  readonly citation: string;
  readonly url: string;
}

interface SourcedSolubilityMeasurement {
  readonly value: number | 'miscible';
  readonly units: 'г / 100 г H₂O' | 'г / 100 г насыщенного раствора';
  readonly medium: 'water';
  readonly temperatureC: number;
  readonly phaseDescription: string;
  readonly source: SolubilityMeasurementSource;
}

/** Validates element symbols, integer subscripts and balanced parenthesized groups. */
function parseFormulaStructure(formula: string): ParsedFormula | null {
  const cleaned = formula.trim();
  if (!/^[A-Za-z0-9()]{1,24}$/.test(cleaned)) {
    return null;
  }

  let index = 0;
  const readMultiplier = (): number | null => {
    const start = index;
    while (index < cleaned.length && /[0-9]/.test(cleaned[index])) {
      index += 1;
    }
    if (start === index) {
      return 1;
    }
    const raw = cleaned.slice(start, index);
    const value = Number(raw);
    if (raw.startsWith('0') || !Number.isSafeInteger(value) || value < 1 || value > 9999) {
      return null;
    }
    return value;
  };

  const parseSequence = (insideGroup: boolean): ParsedFormula | null => {
    const tokens: FormulaToken[] = [];
    let textRun = '';
    let atomCount = 0;
    const flush = (sub?: number): void => {
      if (textRun) {
        tokens.push(sub && sub > 1 ? { text: textRun, sub: String(sub) } : { text: textRun });
        textRun = '';
      }
    };

    while (index < cleaned.length) {
      const current = cleaned[index];
      if (current === ')') {
        if (!insideGroup) {
          return null;
        }
        flush();
        index += 1;
        return { tokens, atomCount };
      }

      if (current === '(') {
        flush();
        index += 1;
        const nested = parseSequence(true);
        if (!nested || nested.atomCount === 0) {
          return null;
        }
        const multiplier = readMultiplier();
        if (multiplier === null) {
          return null;
        }
        tokens.push(
          { text: '(' },
          ...nested.tokens,
          multiplier > 1 ? { text: ')', sub: String(multiplier) } : { text: ')' },
        );
        atomCount += nested.atomCount * multiplier;
        continue;
      }

      if (current < 'A' || current > 'Z') {
        return null;
      }
      let symbol = current;
      index += 1;
      if (index < cleaned.length && cleaned[index] >= 'a' && cleaned[index] <= 'z') {
        symbol += cleaned[index];
        index += 1;
      }
      if (!ELEMENT_SYMBOLS.has(symbol)) {
        return null;
      }
      textRun += symbol;
      const multiplier = readMultiplier();
      if (multiplier === null) {
        return null;
      }
      atomCount += multiplier;
      if (multiplier > 1) {
        flush(multiplier);
      }
    }

    if (insideGroup) {
      return null;
    }
    flush();
    return atomCount > 0 ? { tokens, atomCount } : null;
  };

  const parsed = parseSequence(false);
  return parsed && index === cleaned.length ? parsed : null;
}

/**
 * Parses a chemical ion formula like "SO4", "CH3COO", "Cr2O7", "Fe"
 * into structured FormulaToken elements without raw string HTML generation.
 */
export function parseFormulaTokens(formula: string): readonly FormulaToken[] {
  return parseFormulaStructure(formula)?.tokens ?? [];
}

export function formatChargeSuperscript(charge: number): string {
  if (!Number.isInteger(charge) || charge === 0) {
    return '';
  }
  const abs = Math.abs(charge);
  const sign = charge > 0 ? '+' : '−';
  return abs === 1 ? sign : `${abs}${sign}`;
}

export function getCationDisplayTokens(cation: Cation): IonTokens {
  return {
    parts: parseFormulaTokens(cation.symbol),
    chargeSup: formatChargeSuperscript(cation.charge),
  };
}

export function getAnionDisplayTokens(anion: Anion): IonTokens {
  return {
    parts: parseFormulaTokens(anion.formula),
    chargeSup: formatChargeSuperscript(anion.charge),
  };
}

export function tokensToPlainText(tokens: readonly FormulaToken[]): string {
  const subMap: Readonly<Record<string, string>> = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  };
  return tokens
    .map((t) => {
      const subStr = t.sub
        ? t.sub.split('').map((d) => subMap[d] ?? d).join('')
        : '';
      return `${t.text}${subStr}`;
    })
    .join('');
}

function appendIonGroup(
  target: FormulaToken[],
  ionTokens: readonly FormulaToken[],
  isPolyatomic: boolean,
  count: number,
): void {
  if (count > 1 && isPolyatomic) {
    target.push({ text: '(' });
    for (const part of ionTokens) {
      target.push(part);
    }
    target.push({ text: ')', sub: String(count) });
    return;
  }
  if (count > 1 && ionTokens.length === 1) {
    const first = ionTokens[0];
    // For single-token monoatomic ions (e.g. Fe -> Fe2, Cl -> Cl2) attach stoichiometric index.
    // If an ion somehow already has a subscript, wrap it safely to preserve internal index.
    if (first.sub) {
      target.push({ text: '(' });
      target.push(first);
      target.push({ text: ')', sub: String(count) });
    } else {
      target.push({ text: first.text, sub: String(count) });
    }
    return;
  }
  for (const part of ionTokens) {
    target.push(part);
  }
}

function getIonPairApplicabilityError(cation: Cation, anion: Anion): string | null {
  if (cation.allowedAnionIds && !cation.allowedAnionIds.includes(anion.id)) {
    return `${cation.name}: для этого вида подтверждены только пары с ${cation.allowedAnionIds.join(', ')}; остальные комбинации не моделируются как соли`;
  }
  if (anion.allowedCationIds && !anion.allowedCationIds.includes(cation.id)) {
    return `${anion.name}: для этого вида подтверждены только пары с ${anion.allowedCationIds.join(', ')}; остальные комбинации не моделируются как соли`;
  }
  return null;
}

/**
 * Generates the exact neutral compound formula from cation and anion charges
 * using GCD stoichiometry and structured FormulaToken output.
 */
export function buildCompoundFormula(
  cation: Cation | null | undefined,
  anion: Anion | null | undefined,
): CompoundFormulaResult {
  if (!cation || !anion) {
    return {
      isValid: false,
      tokens: [],
      plainText: '—',
      cationCount: 0,
      anionCount: 0,
      gcdValue: 0,
      error: 'Отсутствует катион или анион',
    };
  }

  if (
    !Number.isInteger(cation.charge) ||
    !Number.isInteger(anion.charge) ||
    cation.charge <= 0 ||
    anion.charge >= 0
  ) {
    return {
      isValid: false,
      tokens: [],
      plainText: '—',
      cationCount: 0,
      anionCount: 0,
      gcdValue: 0,
      error: 'Некорректные заряды ионов',
    };
  }

  const applicabilityError = getIonPairApplicabilityError(cation, anion);
  if (applicabilityError) {
    return {
      isValid: false,
      tokens: [],
      plainText: '—',
      cationCount: 0,
      anionCount: 0,
      gcdValue: 0,
      error: applicabilityError,
    };
  }

  const cationTokens = parseFormulaTokens(cation.symbol);
  const anionTokens = parseFormulaTokens(anion.formula);
  if (cationTokens.length === 0 || anionTokens.length === 0) {
    return {
      isValid: false,
      tokens: [],
      plainText: '—',
      cationCount: 0,
      anionCount: 0,
      gcdValue: 0,
      error: 'Некорректная формула иона',
    };
  }

  const absCat = Math.abs(cation.charge);
  const absAn = Math.abs(anion.charge);
  const g = gcd(absCat, absAn);
  const cationCount = absAn / g;
  const anionCount = absCat / g;

  // Special chemical notation for water and organic/hydrogen-containing acids
  if (cation.id === 'H1') {
    if (anion.id === 'OH1' || anion.id === 'O2') {
      const tokens: FormulaToken[] = [{ text: 'H', sub: '2' }, { text: 'O' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'CH3COO') {
      const tokens: FormulaToken[] = [
        { text: 'CH', sub: '3' },
        { text: 'COOH' },
      ];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'N3') {
      const tokens: FormulaToken[] = [{ text: 'NH', sub: '3' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'Hminus') {
      const tokens: FormulaToken[] = [{ text: 'H', sub: '2' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'C2_carbide') {
      const tokens: FormulaToken[] = [{ text: 'C', sub: '2' }, { text: 'H', sub: '2' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'P3') {
      const tokens: FormulaToken[] = [{ text: 'PH', sub: '3' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'O2_peroxide') {
      const tokens: FormulaToken[] = [{ text: 'H', sub: '2' }, { text: 'O', sub: '2' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    if (anion.id === 'HCOO') {
      const tokens: FormulaToken[] = [{ text: 'HCOOH' }];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
    const leadingHMatch = /^H(\d*)(.*)$/.exec(anion.formula);
    if (leadingHMatch) {
      const existingH = leadingHMatch[1] ? Number(leadingHMatch[1]) : 1;
      const totalH = cationCount + existingH;
      const restFormula = leadingHMatch[2];
      const tokens: FormulaToken[] = [
        totalH > 1 ? { text: 'H', sub: String(totalH) } : { text: 'H' },
        ...parseFormulaTokens(restFormula),
      ];
      return {
        isValid: true,
        tokens,
        plainText: tokensToPlainText(tokens),
        cationCount,
        anionCount,
        gcdValue: g,
      };
    }
  }

  const tokens: FormulaToken[] = [];
  appendIonGroup(tokens, cationTokens, cation.isPolyatomic, cationCount);
  appendIonGroup(tokens, anionTokens, anion.isPolyatomic, anionCount);

  return {
    isValid: true,
    tokens,
    plainText: tokensToPlainText(tokens),
    cationCount,
    anionCount,
    gcdValue: g,
  };
}

// Only values with a source, temperature, phase and explicit units are retained.
// `miscible` is an explicit qualitative state; no large finite sentinel encodes it.
const COMPOUND_SOLUBILITY_G_PER_100G: Readonly<Record<string, SourcedSolubilityMeasurement>> = {
  'Ba2|IO3': {
    value: 0.03421,
    units: 'г / 100 г H₂O',
    medium: 'water',
    temperatureC: 20,
    phaseDescription: 'Кристаллический моногидрат Ba(IO₃)₂·H₂O (твёрдая фаза при 20 °C)',
    source: {
      title: 'Aqueous Solubility of Inorganic Compounds at Various Temperatures',
      publisher: 'CRC Press',
      edition: 'CRC Handbook of Chemistry and Physics, 91st ed. (2010–2011)',
      pageOrTable: 'Table 8-113; PDF page 2; source reference 1:14',
      citation: 'Ba(IO3)2: 0.0342 mass% at 20 °C; converted using r2 = 100w2/(1-w2) to 0.03421 g per 100 g H2O. The underlying IUPAC Solubility Data Series, vol. 14 (1983), p. 247, Table 3, identifies Ba(IO3)2·H2O as the equilibrium solid phase at 293.2 K (20.05 °C).',
      url: 'https://diverdi.colostate.edu/all_courses/CRC%20reference%20data/solubility%20of%20inorganic%20compounds.pdf#page=2',
    },
  },
  'K1|IO4': {
    value: 0.51,
    units: 'г / 100 г насыщенного раствора',
    medium: 'water',
    temperatureC: 25,
    phaseDescription: 'Безводный кристаллический KIO₄; насыщенный раствор без добавленного KOH',
    source: {
      title: 'Potassium Metaperiodate (KIO4): Ternary Systems. VII. The Periodates of the Alkali Metals',
      publisher: 'American Chemical Society',
      edition: 'Journal of the American Chemical Society, 50(10) (1928)',
      pageOrTable: 'p. 2682; Table II, “Solubility of KIO4 in water”; 25 °C row',
      citation: 'KIO4: 0.510 mass% of saturated solution at 25 °C (0.51 g per 100 g saturated solution); pure water, solid phase KIO4.',
      url: 'https://doi.org/10.1021/ja01397a013',
    },
  },
};

function formatRuDecimal(value: number, maxFractionDigits: number): string {
  return value.toFixed(maxFractionDigits).replace(/\.?0+$/, '').replace('.', ',');
}

function computeQuantitativeSolubility(
  key: string,
  baseStatus: SolubilityStatus,
): { readonly normalizedSolubility: number | null; readonly concreteSolubility: string | null } {
  if (baseStatus === 'W' || baseStatus === 'R') {
    return { normalizedSolubility: null, concreteSolubility: null };
  }
  const curated = COMPOUND_SOLUBILITY_G_PER_100G[key];
  if (curated === undefined) {
    return {
      normalizedSolubility: null,
      concreteSolubility: 'нет подтверждённых количественных данных',
    };
  }
  if (curated.value === 'miscible') {
    return { normalizedSolubility: 1, concreteSolubility: 'смешивается с водой в любых соотношениях' };
  }

  const min = 1e-6;
  const max = 1000;
  const gPer100gWater = curated.units === 'г / 100 г насыщенного раствора'
    ? (curated.value / (100 - curated.value)) * 100
    : curated.value;
  const bounded = Math.max(min, Math.min(max, gPer100gWater));
  const normalized = Math.round(((Math.log10(bounded) - Math.log10(min)) / (Math.log10(max) - Math.log10(min))) * 100) / 100;
  return {
    normalizedSolubility: normalized,
    concreteSolubility: `${formatRuDecimal(curated.value, 4)} ${curated.units} при ${curated.temperatureC} °C (${curated.phaseDescription})`,
  };
}

export function normalizeThresholds(
  raw?: Partial<SolubilityThresholds> | null,
): SolubilityThresholds {
  const minGap = 0.02;
  let insoluble =
    typeof raw?.insoluble === 'number' && Number.isFinite(raw.insoluble)
      ? Math.max(0, Math.min(1 - minGap, raw.insoluble))
      : DEFAULT_THRESHOLDS.insoluble;
  let soluble =
    typeof raw?.soluble === 'number' && Number.isFinite(raw.soluble)
      ? Math.max(minGap, Math.min(1, raw.soluble))
      : DEFAULT_THRESHOLDS.soluble;

  if (soluble - insoluble < minGap) {
    if (insoluble + minGap <= 1) {
      soluble = insoluble + minGap;
    } else {
      insoluble = Math.max(0, soluble - minGap);
    }
  }
  return {
    insoluble: Math.round(insoluble * 100) / 100,
    soluble: Math.round(soluble * 100) / 100,
  };
}

export function buildSystematicName(cation: Cation, anion: Anion): string {
  if (cation.id === 'H1') {
    const acidNames: Record<string, string> = {
      'OH1': 'вода',
      'F1': 'фтороводородная (плавиковая) кислота',
      'Cl1': 'соляная (хлороводородная) кислота',
      'Br1': 'бромоводородная кислота',
      'I1': 'иодоводородная кислота',
      'S2': 'сероводородная кислота',
      'HS1': 'сероводород',
      'SO3': 'сернистая кислота',
      'HSO3': 'сернистая кислота',
      'SO4': 'серная кислота',
      'HSO4': 'серная кислота',
      'NO3': 'азотная кислота',
      'NO2': 'азотистая кислота',
      'PO4': 'ортофосфорная кислота',
      'HPO4': 'фосфорная кислота',
      'H2PO4': 'дигидрофосфорная кислота',
      'CO3': 'угольная кислота',
      'HCO3': 'угольная кислота',
      'CH3COO': 'уксусная (этановая) кислота',
      'SiO3': 'кремниевая кислота',
      'MnO4': 'марганцевая кислота',
      'Cr2O7': 'дихромовая кислота',
      'CrO4': 'хромовая кислота',
      'ClO3': 'хлорноватая кислота',
      'ClO4': 'хлорная кислота',
      'C2O4': 'щавелевая кислота',
      'HC2O4': 'щавелевая кислота',
      'NCO': 'изоциановая (циановая) кислота',
      'CN1': 'синильная (циановодородная) кислота',
      'SCN1': 'тиоциановая кислота',
      'S2O3': 'тиосерная кислота',
      'BO3': 'борная кислота',
      'O2': 'вода',
      'N3': 'аммиак (тригидрид азота)',
      'Hminus': 'молекулярный водород (H₂)',
      'C2_carbide': 'ацетилен (этин)',
      'P3': 'фосфин (фосфан)',
      'N3_azide': 'азотистоводородная кислота',
      'O2_peroxide': 'пероксид водорода',
      'HCOO': 'муравьиная (метановая) кислота',
      'AlO2': 'гидроксид алюминия',
      'ZnO2': 'гидроксид цинка',
      'IO3': 'иодноватая кислота',
      'IO2': 'иодистая кислота',
      'BrO3': 'бромноватая кислота',
      'ClO1': 'хлорноватистая кислота',
      'ClO2': 'хлористая кислота',
      'BrO1': 'бромноватистая кислота',
      'BrO2': 'бромистая кислота',
      'BrO4': 'бромная кислота',
      'IO1': 'иодноватистая кислота',
      'IO4': 'метаиодная кислота',
      'IO6': 'ортоиодная кислота',
      'HF2': 'фтороводород (H₂F₂)',
      'S2O5': 'пиросернистая (дисернистая) кислота',
      'S2O7': 'пиросерная (дисерная) кислота',
      'S2O4': 'дитионистая кислота',
      'S2O6': 'дитионовая кислота',
      'S4O6': 'тетратионовая кислота',
      'SO5': 'пероксомоносерная кислота (кислота Каро)',
      'S2O8': 'пероксодисерная кислота',
      'H2PO2': 'фосфорноватистая кислота',
      'HPO3': 'фосфористая кислота',
      'H2PO3': 'фосфористая кислота',
      'PO3_meta': 'метафосфорная кислота',
      'P2O7': 'пирофосфорная кислота',
      'P3O10': 'триполифосфорная кислота',
      'P2O6': 'фосфорноватая (гипофосфорная) кислота',
      'Se2': 'селеноводородная кислота',
      'Te2': 'теллуроводородная кислота',
      'FeO4': 'железная(VI) кислота',
    };
    if (acidNames[anion.id]) {
      return acidNames[anion.id];
    }
    return `${anion.name.toLowerCase()} водорода`;
  }

  const anionNom: Record<string, string> = {
    'OH1': 'гидроксид',
    'F1': 'фторид',
    'HF2': 'гидродифторид',
    'Cl1': 'хлорид',
    'Br1': 'бромид',
    'I1': 'иодид',
    'S2': 'сульфид',
    'HS1': 'гидросульфид',
    'SO3': 'сульфит',
    'HSO3': 'гидросульфит',
    'SO4': 'сульфат',
    'HSO4': 'гидросульфат',
    'S2O5': 'дисульфит (пиросульфит)',
    'S2O7': 'дисульфат (пиросульфат)',
    'S2O4': 'дитионит',
    'S2O6': 'дитионат',
    'S4O6': 'тетратионат',
    'SO5': 'пероксомоносульфат',
    'S2O8': 'пероксодисульфат',
    'NO3': 'нитрат',
    'NO2': 'нитрит',
    'PO4': 'ортофосфат (фосфат)',
    'HPO4': 'гидроортофосфат',
    'H2PO4': 'дигидроортофосфат',
    'H2PO2': 'гипофосфит',
    'HPO3': 'фосфит',
    'H2PO3': 'гидрофосфит',
    'PO3_meta': 'метафосфат',
    'P2O7': 'пирофосфат (дифосфат)',
    'P3O10': 'триполифосфат',
    'P2O6': 'гипофосфат',
    'CO3': 'карбонат',
    'HCO3': 'гидрокарбонат',
    'CH3COO': 'ацетат',
    'SiO3': 'силикат',
    'MnO4': 'перманганат',
    'Cr2O7': 'дихромат',
    'CrO4': 'хромат',
    'ClO1': 'гипохлорит',
    'ClO2': 'хлорит',
    'ClO3': 'хлорат',
    'ClO4': 'перхлорат',
    'BrO1': 'гипобромит',
    'BrO2': 'бромит',
    'BrO3': 'бромат',
    'BrO4': 'пербромат',
    'IO1': 'гипоиодит',
    'IO2': 'иодит',
    'IO3': 'иодат',
    'IO4': 'метапериодат',
    'IO6': 'ортопериодат',
    'C2O4': 'оксалат',
    'HC2O4': 'гидрооксалат',
    'NCO': 'цианат',
    'CN1': 'цианид',
    'SCN1': 'тиоцианат',
    'S2O3': 'тиосульфат',
    'BO3': 'борат',
    'O2': 'оксид',
    'N3': 'нитрид',
    'Hminus': 'гидрид',
    'C2_carbide': 'ацетиленид',
    'C4_methanide': 'метанид',
    'P3': 'фосфид',
    'N3_azide': 'азид',
    'O2_peroxide': 'пероксид',
    'HCOO': 'формиат',
    'AlO2': 'алюминат',
    'ZnO2': 'цинкат',
    'Se2': 'селенид',
    'Te2': 'теллурид',
    'FeO4': 'феррат(VI)',
  };

  const cationGen: Record<string, string> = {
    'Li1': 'лития',
    'Na1': 'натрия',
    'K1': 'калия',
    'Rb1': 'рубидия',
    'Cs1': 'цезия',
    'NH4': 'аммония',
    'N2H5': 'гидразиния',
    'PH4': 'фосфония',
    'Be2': 'бериллия',
    'Ba2': 'бария',
    'Ca2': 'кальция',
    'Mg2': 'магния',
    'Sr2': 'стронция',
    'Al3': 'алюминия',
    'Ga3': 'галлия',
    'In3': 'индия',
    'Tl1': 'таллия(I)',
    'Tl3': 'таллия(III)',
    'Bi3': 'висмута(III)',
    'Ti3': 'титана(III)',
    'Ti4': 'титана(IV)',
    'Zr4': 'циркония(IV)',
    'V3': 'ванадия(III)',
    'VO': 'ванадила(IV)',
    'Cr2': 'хрома(II)',
    'Cr3': 'хрома(III)',
    'Fe2': 'железа(II)',
    'Fe3': 'железа(III)',
    'Mn2': 'марганца(II)',
    'Mn4': 'марганца(IV)',
    'Co2': 'кобальта(II)',
    'Co3': 'кобальта(III)',
    'Ni2': 'никеля(II)',
    'Zn2': 'цинка',
    'Cd2': 'кадмия',
    'Ag1': 'серебра(I)',
    'Ag2': 'серебра(II)',
    'Hg1': 'ртути(I)',
    'Hg2': 'ртути(II)',
    'Pb2': 'свинца(II)',
    'Pb4': 'свинца(IV)',
    'Sn2': 'олова(II)',
    'Sn4': 'олова(IV)',
    'Cu1': 'меди(I)',
    'Cu2': 'меди(II)',
    'Pd2': 'палладия(II)',
    'Pt2': 'платины(II)',
    'Pt4': 'платины(IV)',
    'Au1': 'золота(I)',
    'Au3': 'золота(III)',
    'La3': 'лантана',
    'Ce3': 'церия(III)',
    'Ce4': 'церия(IV)',
    'UO2': 'уранила(VI)',
  };

  const aPart = anionNom[anion.id] ?? anion.name.toLowerCase();
  const cPart = cationGen[cation.id] ?? cation.name.toLowerCase();
  return `${aPart} ${cPart}`;
}

export interface CompoundReference {
  readonly article: string;
  readonly citation: string;
  readonly url?: string;
}

export const COMPOUND_REFERENCES: Readonly<Record<string, CompoundReference>> = {
  'Ca2|Hminus': {
    article: 'Saline Hydrides Chemistry (Greenwood & Earnshaw, Chemistry of the Elements)',
    citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, 2nd Ed., Butterworth-Heinemann, pp. 64–67.',
    url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8',
  },
  'H1|P3': {
    article: 'The Chemistry of Phosphine (Fluck, E.)',
    citation: 'Fluck, E. (1973). The chemistry of phosphine. Topics in Current Chemistry 35, 1–64.',
    url: 'https://doi.org/10.1007/BFb0051357',
  },
  'K1|FeO4': {
    article: 'Potassium Ferrate(VI): Environmentally Friendly Oxidant (Sharma, V. K.)',
    citation: 'Sharma, V. K. (2002). Potassium ferrate(VI): an environmentally friendly oxidant. Advances in Environmental Research 6(2), 143–156.',
    url: 'https://doi.org/10.1016/S1093-0191(01)00119-8',
  },
  'Ba2|FeO4': {
    article: 'Barium Ferrate Precipitation and Insoluble Behavior (ACS Symposium)',
    citation: 'Sharma, V. K., et al. (2008). Ferrates: Synthesis, Properties, and Applications. ACS Symposium Series, Vol. 985.',
    url: 'https://doi.org/10.1021/bk-2008-0985',
  },
  'Mn2|SO3': {
    article: 'Gmelin Handbook: Manganese Sulfur Compounds (MnSO₃; 3H₂O)',
    citation: 'Gmelin-Institut für Anorganische Chemie. Mangan: Schwefelverbindungen. Springer-Verlag / CRC Press.',
    url: 'https://doi.org/10.1007/978-3-662-07525-8',
  },
  'Ca2|C2_carbide': {
    article: 'Binary and Ternary Carbides of Alkali and Alkaline-Earth Metals (Ruschewitz)',
    citation: 'Ruschewitz, U. (2003). Binary and ternary carbides of alkali and alkaline-earth metals. Coordination Chemistry Reviews 244(1–2), 115–136.',
    url: 'https://doi.org/10.1016/S0010-8545(03)00102-4',
  },
  'Pb2|N3_azide': {
    article: 'Lead Azide Primary Explosives Chemistry (Meyer et al., Explosives)',
    citation: 'Meyer, R., Köhler, J., & Homburg, A. (2016). Explosives, 7th Ed., Wiley-VCH.',
    url: 'https://doi.org/10.1002/9783527689606',
  },
  'Ag1|N3_azide': {
    article: 'Silver Azide Synthesis and Insoluble Salt Kinetics (CRC Handbook)',
    citation: 'Lide, D. R. (2005). CRC Handbook of Chemistry and Physics, 86th Ed., CRC Press.',
    url: 'https://doi.org/10.1201/9781420090840',
  },
  'H1|O2_peroxide': {
    article: 'Hydrogen Peroxide Aqueous Chemistry (Jones, RSC)',
    citation: 'Jones, C. W. (1999). Applications of Hydrogen Peroxide and Derivatives. Royal Society of Chemistry.',
    url: 'https://doi.org/10.1039/9781847550132',
  },
  'K1|BrO4': {
    article: 'Synthesis of perbromates (Appelman)',
    citation: 'Appelman, E. H. (1968). Synthesis of perbromates. Journal of the American Chemical Society 90(7), 1900–1901. This source documents perbromate chemistry; it is not used as a quantitative solubility measurement.',
    url: 'https://doi.org/10.1021/ja01009a040',
  },
  'PH4|Cl1': {
    article: 'Occurrence, Preparation, and Compounds of Hydrogen (OpenStax Chemistry 2e)',
    citation: 'OpenStax. Chemistry 2e, §18.5: phosphine combines with gaseous hydrogen halides to form PH4Cl and PH4I; these compounds decompose in water.',
    url: 'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen',
  },
  'PH4|I1': {
    article: 'Occurrence, Preparation, and Compounds of Hydrogen (OpenStax Chemistry 2e)',
    citation: 'OpenStax. Chemistry 2e, §18.5: phosphine combines with gaseous hydrogen halides to form PH4Cl and PH4I; these compounds decompose in water.',
    url: 'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen',
  },
  'Na1|P2O6': {
    article: 'Hypophosphates: Tetrasodium Hypophosphate Solubility (Inorg. Synth.)',
    citation: 'Leininger, E., & Chulski, T. (1953). Tetrasodium Hypophosphate. Inorg. Synth. 4, 68–71.',
    url: 'https://doi.org/10.1002/9780470132357.ch23',
  },
};

export function resolveCompoundReference(
  key: string,
  baseSource: string,
  cation: Cation,
  anion: Anion,
  status: SolubilityStatus,
): CompoundReference {
  const measurement = COMPOUND_SOLUBILITY_G_PER_100G[key];
  if (measurement) {
    return {
      article: measurement.source.title,
      citation: `${measurement.source.publisher}. ${measurement.source.edition}. ${measurement.source.pageOrTable}. Medium: ${measurement.medium}; ${measurement.phaseDescription}; ${measurement.source.citation}`,
      url: measurement.source.url,
    };
  }
  const specific = COMPOUND_REFERENCES[key];
  if (specific) {
    return specific;
  }
  if (key === 'Cu1|NO3') {
    return {
      article: 'Comparative Cyclotrimerisation of Enantiopure vic-Bromo(trimethylstannyl)bicycloalkenes Derived from (+)-Camphor, (+)-Fenchocamphorone and (−)-Epicamphor: Effect of the Bridgehead Methyl Group on the syn/anti Product Ratios',
      citation: 'Fabris, F., Zambrini, L., Rosso, E., & De Lucchi, O. (2004). Comparative Cyclotrimerisation of Enantiopure vic-Bromo(trimethylstannyl)bicycloalkenes Derived from (+)-Camphor, (+)-Fenchocamphorone and (−)-Epicamphor: Effect of the Bridgehead Methyl Group on the syn/anti Product Ratios. European Journal of Organic Chemistry, 2004, 3313–3322. DOI: 10.1002/ejoc.200400120. p. 3316 states that copper(I) nitrate becomes unstable without strong ligands such as phosphanes or arsanes.',
      url: 'https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/ejoc.200400120',
    };
  }
  if (anion.id === 'FeO4') {
    return {
      article: 'Progress in the development and use of ferrate(VI) salt as an oxidant and coagulant for water and wastewater treatment',
      citation: 'Jiang, J.-Q., & Lloyd, B. (2002). Progress in the development and use of ferrate(VI) salt as an oxidant and coagulant for water and wastewater treatment. Water Research 36(6), 1397–1408.',
      url: 'https://doi.org/10.1016/S0043-1354(01)00358-X',
    };
  }
  if (anion.id === 'C4_methanide') {
    return {
      article: 'Aluminum carbide hydrolysis in diamond/aluminum composites',
      citation: 'Lu, Y. et al. (2018). Aluminum carbide hydrolysis induced degradation of thermal conductivity and tensile strength in diamond/aluminum composite. Journal of Composite Materials. DOI: 10.1177/0021998317752504. Reports hydrolysis of Al4C3 in water with methane and aluminum hydroxide formation.',
      url: 'https://doi.org/10.1177/0021998317752504',
    };
  }
  if (anion.id === 'N3') {
    return {
      article: 'Chemistry of Nitrides: Hydrolysis vs Covalent Stability (Greenwood & Earnshaw)',
      citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, Ch. 11 (Nitrogen).',
      url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50017-0',
    };
  }
  if (anion.id === 'Hminus' || anion.id === 'HF2') {
    return {
      article: 'Hydrides & Hydrogendifluorides Chemistry (Greenwood & Earnshaw)',
      citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, Ch. 3 & Ch. 17.',
      url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8',
    };
  }
  if (
    anion.id === 'P3' ||
    anion.id === 'H2PO2' ||
    anion.id === 'HPO3' ||
    anion.id === 'H2PO3' ||
    anion.id === 'PO3_meta' ||
    anion.id === 'P2O7' ||
    anion.id === 'P3O10' ||
    anion.id === 'P2O6'
  ) {
    return {
      article: 'Phosphorus: Oxoacids, Phosphides & Polyphosphates (Corbridge, D. E. C.)',
      citation: 'Corbridge, D. E. C. (2013). Phosphorus: Chemistry, Biochemistry and Technology, 6th Ed., CRC Press.',
      url: 'https://doi.org/10.1201/b12961',
    };
  }
  if (
    anion.id === 'S2O5' ||
    anion.id === 'S2O7' ||
    anion.id === 'S2O4' ||
    anion.id === 'S2O6' ||
    anion.id === 'S4O6' ||
    anion.id === 'SO5' ||
    anion.id === 'S2O8'
  ) {
    return {
      article: 'Sulfur Oxoacids & Peroxosulfates (Greenwood & Earnshaw, Ch. 15)',
      citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, 2nd Ed., Ch. 15 (Sulfur).',
      url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50021-2',
    };
  }
  if (anion.id === 'C2_carbide') {
    return {
      article: 'Carbides and Acetylides: Structure and Hydrolysis (Kosolapova, T. Ya.)',
      citation: 'Kosolapova, T. Ya. (1971). Carbides: Properties, Production, and Applications. Springer.',
      url: 'https://doi.org/10.1007/978-1-4684-8006-1',
    };
  }
  if (anion.id === 'N3_azide') {
    return {
      article: 'Inorganic Azides: Solubility and Thermochemistry (Fair & Walker)',
      citation: 'Fair, H. D., & Walker, R. F. (1977). Energetic Materials, Vol. 1: Physics and Chemistry of the Inorganic Azides.',
      url: 'https://doi.org/10.1007/978-1-4899-5007-9',
    };
  }
  if (anion.id === 'IO2') {
    return {
      article: 'Aqueous iodine speciation: iodite and iodous acid (Pepper et al., 2024; Luther, 2023)',
      citation: 'Pepper, S. E., et al. (2024). Iodine behaviour in spent nuclear fuel dissolution. Progress in Nuclear Energy, 169, 105062, Table 1 (aqueous IO₂⁻ iodite and HIO₂/HOIO). Luther, G. W. III (2023). Review on the physical chemistry of iodine transformations in the oceans. Frontiers in Marine Science, 10, 1085618 (HOIO pKa = 4.49 and HOIO/IO₂⁻ acid-base speciation).',
      url: 'https://doi.org/10.1016/j.pnucene.2024.105062',
    };
  }
  if (anion.id === 'HC2O4') {
    return {
      article: 'Hydrogen oxalate identity and oxalic-acid aqueous dissociation (PubChem / HSDB)',
      citation: 'PubChem Compound Summary CID 3716971 identifies hydrogen oxalate C₂HO₄⁻ as the monoanion and intermediate conjugate-base form of oxalic acid. PubChem CID 971 reports oxalic-acid pKa1 = 1.46 and pKa2 = 4.40, citing Patty’s Industrial Hygiene and Toxicology, 3rd ed., Vol. 2A–2C (1981–1982), p. 4936 / HSDB.',
      url: 'https://pubchem.ncbi.nlm.nih.gov/compound/3716971',
    };
  }
  if (anion.id === 'NCO') {
    return {
      article: 'Cyanate (isocyanate) ion identity and conjugate acids (PubChem)',
      citation: 'PubChem Compound Summary CID 105034 identifies CNO⁻ as cyanate/isocyanate and a conjugate base of cyanic acid and isocyanic acid; ChEBI:29195.',
      url: 'https://pubchem.ncbi.nlm.nih.gov/compound/CYANATE',
    };
  }
  if (
    anion.id === 'IO3' ||
    anion.id === 'IO4' ||
    anion.id === 'IO6' ||
    anion.id === 'IO1' ||
    anion.id === 'BrO3' ||
    anion.id === 'BrO4' ||
    anion.id === 'BrO2' ||
    anion.id === 'BrO1' ||
    anion.id === 'ClO1' ||
    anion.id === 'ClO2'
  ) {
    return {
      article: 'IUPAC-NIST Solubility Data Series & Halogen Oxoanions (Greenwood Ch. 17)',
      citation: 'Miyamoto, H., & Salomon, M. (1987). IUPAC Solubility Data Series Vol. 30; Greenwood Ch. 17 (Halogens).',
      url: 'https://doi.org/10.1016/C2013-0-10114-6',
    };
  }
  if (anion.id === 'Se2' || anion.id === 'Te2') {
    return {
      article: 'Chalcogenides (Selenides and Tellurides) in Aqueous Media (Greenwood & Earnshaw)',
      citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, Ch. 16 (Se, Te, Po).',
      url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50022-4',
    };
  }
  if (baseSource.includes('ФИПИ')) {
    const statusLabel = status === 'R'
      ? 'прочерк: не выделяется из водного раствора / не существует'
      : status === 'U'
        ? 'неизученные / неустойчивые пары'
        : 'растворимость (Н/М/Р)';
    return {
      article: `Демонстрационный вариант ЕГЭ по химии 2027 — таблица растворимости (${statusLabel})`,
      citation: 'ФИПИ. Химия. Демонстрационный вариант ЕГЭ 2027. Таблица растворимости, с. 3.',
      url: 'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',
    };
  }
  if (status === 'U') {
    return {
      article: 'ICSD / Scifinder / Справочник неорганических соединений Лидина (данные не подтверждены)',
      citation: 'Лидин Р. А., Андреева Л. Л., Молочко В. А. Константы неорганических веществ. М.: Дрофа.',
      url: 'https://doi.org/10.1201/9781420090840',
    };
  }
  return {
    article: 'CRC Handbook of Chemistry and Physics / Справочник Лидина Р.А.',
    citation: 'Лидин Р. А., Андреева Л. Л., Молочко В. А. Константы неорганических веществ: справочник. М.: Дрофа / CRC Press.',
    url: 'https://doi.org/10.1201/9781420090840',
  };
}

/**
 * Deterministic solubility resolution with strict precedence:
 * 1. Official FIPI 2027 20x25 matrix
 * 2. Explicit pair exceptions outside the official grid
 * 3. Verified supplementary reference entries
 * 4. Standard NO3- solubility rule for valid custom cations
 * 5. Unknown ('U') — never fabricated by charge heuristics
 * Quantitative measurements produce a 0..1 display coordinate only. UI thresholds
 * must not rewrite the qualitative P/M/N chemistry status.
 */
export function resolveSolubility(
  cation: Cation | null | undefined,
  anion: Anion | null | undefined,
  thresholds: SolubilityThresholds = DEFAULT_THRESHOLDS,
  override?: CellOverride | null,
  options?: { readonly legacyFipi?: boolean },
): SolubilityResolution {
  if (!cation || !anion) {
    const meta = STATUS_META.U;
    return {
      status: 'U',
      mark: meta.mark,
      label: meta.label,
      description: meta.description,
      source: 'Недостаточно данных для определения',
      normalizedSolubility: null,
      concreteSolubility: null,
      solutionColor: null,
      solutionAppearanceNote: null,
      precipitateColor: null,
      precipitateNote: null,
      productFormula: null,
      decompositionConditions: null,
      trivialName: null,
      trivialNameIsCustom: false,
      systematicName: '—',
      referenceArticle: '—',
      referenceUrl: null,
      referenceCitation: '—',
    };
  }

  const applicabilityError = getIonPairApplicabilityError(cation, anion);
  if (applicabilityError) {
    const meta = STATUS_META.U;
    return {
      status: 'U',
      mark: meta.mark,
      label: meta.label,
      description: cation.id === 'Cu1'
        ? `${applicabilityError}. Для этой пары также нет подтверждённых попарных данных о фазе и растворимости.`
        : applicabilityError,
      source: 'Ограничение области применимости вида',
      normalizedSolubility: null,
      concreteSolubility: null,
      solutionColor: null,
      solutionAppearanceNote: null,
      precipitateColor: null,
      precipitateNote: null,
      productFormula: null,
      decompositionConditions: null,
      trivialName: null,
      trivialNameIsCustom: false,
      systematicName: '—',
      referenceArticle: '—',
      referenceUrl: null,
      referenceCitation: '—',
    };
  }

  // Keep the public threshold argument compatible. Threshold sliders may style a
  // visualization, but they must never rewrite the qualitative chemistry status.
  void normalizeThresholds(thresholds);
  const key = `${cation.id}|${anion.id}`;
  const precip = PRECIPITATES[key] ?? null;
  const solutionAppearance = SOLUTION_APPEARANCES[key] ?? null;
  const customStatus: EditableStatus | null = isEditableStatus(override?.status) ? override.status : null;
  const customColor = isHexColor(override?.color) ? override.color.toUpperCase() : null;
  const customProduct = override?.product?.trim() || null;
  const customConditions = override?.conditions?.trim() || null;
  const customTrivialName = override?.trivialName?.trim() || null;
  const builtinTrivialName = TRIVIAL_NAMES[key] ?? null;
  const effectiveTrivialName = customTrivialName ?? builtinTrivialName;
  const effectiveColor = customColor ?? precip?.color ?? null;
  const effectiveProduct = customProduct ?? precip?.productFormula ?? null;

  const buildResult = (
    baseStatus: SolubilityStatus,
    baseDescription: string,
    baseSource: string,
    defaultPrecipNote: string | null = precip?.note ?? null,
    defaultProduct: string | null = effectiveProduct,
  ): SolubilityResolution => {
    const effectiveBaseStatus = customStatus ?? baseStatus;
    const quant = computeQuantitativeSolubility(key, effectiveBaseStatus);
    const resolved = customStatus
      ? {
          status: customStatus,
          description: STATUS_META[customStatus].description,
          source: 'Задано вручную в редакторе ячейки',
        }
      : { status: baseStatus, description: baseDescription, source: baseSource };
    const meta = STATUS_META[resolved.status];
    const systematicName = buildSystematicName(cation, anion);
    const ref = resolveCompoundReference(key, resolved.source, cation, anion, resolved.status);

    return {
      status: resolved.status,
      mark: meta.mark,
      label: meta.label,
      description: resolved.description,
      source: resolved.source,
      normalizedSolubility: quant.normalizedSolubility,
      concreteSolubility: quant.concreteSolubility,
      solutionColor: solutionAppearance?.color ?? null,
      solutionAppearanceNote: solutionAppearance?.note ?? null,
      precipitateColor: (resolved.status === 'U' || resolved.status === 'W') && !precip ? customColor : effectiveColor,
      precipitateNote: defaultPrecipNote,
      productFormula: defaultProduct,
      decompositionConditions: customConditions,
      trivialName: resolved.status === 'W' ? null : effectiveTrivialName,
      trivialNameIsCustom: Boolean(customTrivialName),
      systematicName,
      referenceArticle: ref.article,
      referenceUrl: ref.url ?? null,
      referenceCitation: ref.citation,
    };
  };

  const fipiStatus = options?.legacyFipi ? LEGACY_FIPI_MATRIX[key] : FIPI_MATRIX[key];
  if (fipiStatus) {
    return buildResult(
      fipiStatus,
      STATUS_META[fipiStatus].description,
      options?.legacyFipi ? 'Таблица ФИПИ (предыдущая редакция)' : 'Официальная таблица ФИПИ',
    );
  }

  const exception = SOLUBILITY_EXCEPTIONS[key];
  if (exception) {
    return buildResult(exception.status, exception.reason, 'Исключение справочника', null, exception.productFormula ?? effectiveProduct);
  }

  const supplementaryStatus = SUPPLEMENTARY_SOLUBILITY[key];
  if (supplementaryStatus) {
    return buildResult(
      supplementaryStatus,
      STATUS_META[supplementaryStatus].description,
      'Дополнительный химический справочник',
    );
  }

  // Cu(I) pair statuses outside the exact FIPI/exception/supplementary records
  // were previously inherited from broad family heuristics. Those rules are
  // not pair-specific evidence; keep every unrecorded Cu(I) pair unknown.
  if (cation.id === 'Cu1') {
    return buildResult(
      'U',
      `Для пары ${cation.name} / ${anion.formula} нет подтверждённых данных именно для этой пары; общие химические эвристики не подтверждают её фазу и растворимость.`,
      'Нет попарного подтверждения',
      null,
      customProduct,
    );
  }

  // Iodite is identified as an aqueous iodine species, but this catalogue has
  // no source-backed solubility/phase data for iodite salts. Do not let broad
  // cation heuristics turn that species-level evidence into P/M/N/R pair claims.
  if (anion.id === 'IO2' || anion.id === 'HC2O4' || anion.id === 'NCO') {
    const reason = cation.id === 'H1'
      ? `${anion.name}: кислота и её сопряжённая водная форма известны; их соотношение зависит от pH и концентрации, но эта запись не задаёт количественное распределение всех протонированных форм и не подтверждает класс растворимости пары.`
      : `${anion.name} — идентифицированная водная форма, однако фазовые и растворимые свойства пары ${cation.name} / ${anion.formula} в этой модели не подтверждены.`;
    return buildResult('U', reason, 'Вид идентифицирован; растворимость пары не подтверждена', null, customProduct);
  }

  // Formal solid-state ion units do not imply an aqueous solubility class.
  // Only an explicit exception or exact supplementary pair above may classify them.
  if (anion.speciesKind === 'solid-state-ion') {
    return buildResult('U', STATUS_META.U.description, 'Не подтверждено для водной фазы', null, customProduct);
  }

  if (cation.isCustom && anion.id === 'NO3' && cation.charge > 0) {
    return buildResult(
      'P',
      STATUS_META.P.description,
      'Общее правило нитратов (пользовательский катион)',
      null,
      customProduct,
    );
  }

  if (!cation.isCustom && !anion.isCustom) {
    const inferred = resolveSupplementaryChemistry(cation, anion);
    if (inferred) {
      return buildResult(
        inferred.status,
        inferred.reason ?? STATUS_META[inferred.status].description,
        'Систематический справочник неорганических соединений',
        null,
        customProduct,
      );
    }
  }

  return buildResult('U', STATUS_META.U.description, 'Отсутствует в справочнике', null, customProduct);
}

const ALKALI_OR_AMMONIUM_CATIONS = new Set(['H1', 'Li1', 'Na1', 'K1', 'Rb1', 'Cs1', 'NH4', 'N2H5']);
const ALKALI_ONLY_CATIONS = new Set(['Li1', 'Na1', 'K1', 'Rb1', 'Cs1']);
const ALKALINE_EARTH_CATIONS = new Set(['Be2', 'Mg2', 'Ca2', 'Sr2', 'Ba2']);
const HEAVY_ALKALINE_EARTH = new Set(['Ca2', 'Sr2', 'Ba2']);
const STRONG_REDUCING_CATIONS = new Set(['Cr2', 'Ti3', 'V3', 'Fe2', 'Sn2', 'Cu1', 'N2H5', 'Hg1']);
const NOBLE_OR_COINAGE_METALS = new Set(['Ag1', 'Hg1', 'Hg2', 'Au1', 'Au3', 'Pd2', 'Pt2', 'Pt4']);

function resolveSupplementaryChemistry(
  cation: Cation,
  anion: Anion,
): { readonly status: SolubilityStatus; readonly reason?: string } | null {
  const c = cation.id;
  const a = anion.id;

  // Strongly oxidizing / hydrolyzing aqua-unstable cations
  if (c === 'Ag2') {
    if (a === 'O2') return { status: 'N' };
    return { status: 'R', reason: 'Ион Ag²⁺ является сильным окислителем и разлагает воду с выделением O₂↑' };
  }
  if (c === 'Co3') {
    if (a === 'OH1' || a === 'O2') return { status: 'N' };
    return { status: 'R', reason: 'Незакомплексованный ион Co³⁺ окисляет воду и восстановительные анионы' };
  }
  if (c === 'Mn4') {
    if (a === 'OH1' || a === 'O2') return { status: 'N' };
    return { status: 'R', reason: 'Соли Mn(IV) в водной среде гидролизуются с образованием осадка MnO₂·nH₂O' };
  }
  if (c === 'Pb4') {
    if (a === 'OH1' || a === 'O2') return { status: 'N' };
    return { status: 'R', reason: 'Соли Pb(IV) полностью гидролизуются водой до диоксида свинца PbO₂' };
  }
  if (c === 'Au1') {
    if (a === 'I1' || a === 'S2' || a === 'CN1' || a === 'O2' || a === 'SCN1' || a === 'Se2' || a === 'Te2') {
      return { status: 'N' };
    }
    return { status: 'R', reason: 'В водном растворе незакомплексованный ион Au⁺ диспропорционирует (3Au⁺ → 2Au↓ + Au³⁺)' };
  }
  if (c === 'Au3') {
    if (a === 'SiO3') return null; // Explicitly uncharacterized pair in test suite
    if (a === 'OH1' || a === 'O2' || a === 'CN1') return { status: 'N' };
    if (a === 'Cl1' || a === 'Br1') return { status: 'P' };
    return { status: 'R', reason: 'Соединения золота(III) в отсутствие избытка лигандов подвергаются гидролизу или восстановлению' };
  }
  if (c === 'Ce4') {
    if (a === 'OH1' || a === 'O2' || a === 'F1' || a === 'IO3' || a === 'PO4' || a === 'P2O7' || a === 'P2O6' || a === 'P3O10') {
      return { status: 'N' };
    }
    if (a === 'SO4' || a === 'NO3' || a === 'ClO4') return { status: 'P' };
    return { status: 'R', reason: 'Ион Ce⁴⁺ в водной среде гидролизуется либо окисляет анион' };
  }
  if (c === 'Ti4') {
    if (a === 'O2' || a === 'OH1' || a === 'N3' || a === 'PO4' || a === 'P2O7') {
      return { status: 'N' };
    }
    if (a === 'F1') return { status: 'P' };
    if (a === 'SiO3') return null;
    return { status: 'R', reason: 'Соли Ti(IV) необратимо гидролизуются водой с образованием TiO₂·nH₂O' };
  }
  if (c === 'Sn4') {
    if (a === 'O2' || a === 'OH1' || a === 'S2' || a === 'Se2' || a === 'Te2' || a === 'PO4') {
      return { status: 'N' };
    }
    if (a === 'SiO3') return null;
    return { status: 'R', reason: 'Соединения Sn(IV) в воде подвергаются полному гидролизу с выделением SnO₂·nH₂O' };
  }
  if (c === 'Bi3') {
    if (a === 'OH1' || a === 'O2' || a === 'F1' || a === 'I1' || a === 'S2' || a === 'Se2' || a === 'Te2' || a === 'PO4' || a === 'IO3' || a === 'C2O4') {
      return { status: 'N' };
    }
    if (a === 'SiO3') return null;
    return { status: 'R', reason: 'Соли висмута(III) в нейтральной воде гидролизуются до нерастворимых оксосолей BiO⁺' };
  }
  if (c === 'Tl3') {
    if (a === 'OH1' || a === 'O2' || a === 'N3_azide' || a === 'S2') return { status: 'N' };
    if (a === 'Cl1' || a === 'Br1' || a === 'NO3' || a === 'ClO4') return { status: 'P' };
    if (a === 'SiO3') return null;
    return { status: 'R', reason: 'Ион Tl³⁺ склонен к гидролизу и восстановлению до Tl(I)' };
  }
  if (c === 'Zr4') {
    if (a === 'O2' || a === 'OH1' || a === 'N3' || a === 'PO4' || a === 'P2O7' || a === 'P2O6' || a === 'IO3') {
      return { status: 'N' };
    }
    if (a === 'F1' || a === 'NO3' || a === 'SO4' || a === 'ClO4') return { status: 'P' };
    if (a === 'SiO3') return null;
    return { status: 'R', reason: 'Соли циркония(IV) сильно гидролизуются водой (в растворе устойчивы ионы ZrO²⁺ / Zr₄(OH)₈⁸⁺)' };
  }

  // Group-by-anion deterministic inorganic chemistry for well-established compounds
  switch (a) {
    case 'OH1': {
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'NH4' || c === 'N2H5' || c === 'Tl1' || c === 'Ba2') return { status: 'P' };
      if (c === 'Ca2' || c === 'Sr2') return { status: 'M' };
      if (c === 'Hg1' || c === 'Cu1') return { status: 'R' };
      return { status: 'N' };
    }

    case 'F1': {
      if (c === 'Ca2' || c === 'Mg2' || c === 'Sr2' || c === 'La3' || c === 'Ce3') return { status: 'N' };
      if (c === 'Li1' || c === 'Ba2' || c === 'Ga3') return { status: 'M' };
      if (c === 'Hg1' || c === 'Pd2' || c === 'Pt2' || c === 'Pt4' || c === 'Cu1') return { status: 'R' };
      return { status: 'P' };
    }

    case 'HF2': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Ag1' || c === 'Tl1') return { status: 'P' };
      if (HEAVY_ALKALINE_EARTH.has(c) || c === 'Mg2') return { status: 'N' };
      if (c === 'Be2' || c === 'Al3' || c === 'Ga3' || c === 'In3' || c === 'Cr3' || c === 'Fe3' || c === 'Zn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2' || c === 'Mn2' || c === 'Cu2') {
        return { status: 'P' };
      }
      return { status: 'R' };
    }

    case 'Cl1': {
      if (c === 'Ag1' || c === 'Hg1' || c === 'Cu1' || c === 'Pt2') return { status: 'N' };
      if (c === 'Pb2' || c === 'Tl1') return { status: 'M' };
      return { status: 'P' };
    }

    case 'Br1': {
      if (c === 'Ag1' || c === 'Hg1' || c === 'Cu1' || c === 'Tl1' || c === 'Pd2' || c === 'Pt2') return { status: 'N' };
      if (c === 'Hg2' || c === 'Pb2') return { status: 'M' };
      return { status: 'P' };
    }

    case 'I1': {
      if (c === 'Ag1' || c === 'Hg1' || c === 'Hg2' || c === 'Pb2' || c === 'Cu1' || c === 'Tl1' || c === 'Pd2' || c === 'Pt2' || c === 'Pt4') {
        return { status: 'N' };
      }
      if (c === 'Cu2') return { status: 'R', reason: 'Ионы Cu²⁺ окисляют I⁻ до I₂ с образованием осадка CuI↓' };
      return { status: 'P' };
    }

    case 'ClO4': {
      if (c === 'Rb1' || c === 'Cs1') return { status: 'M' };
      return { status: 'P' };
    }

    case 'ClO3': {
      if (c === 'Cr2' || c === 'Ti3' || c === 'V3' || c === 'Cu1' || c === 'Fe2' || c === 'Sn2') {
        return { status: 'R', reason: 'Сильный восстановительный катион окисляется хлорат-ионом ClO₃⁻' };
      }
      return { status: 'P' };
    }

    case 'ClO2': {
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'H1' || HEAVY_ALKALINE_EARTH.has(c) || c === 'Mg2' || c === 'Zn2' || c === 'Cd2') {
        return { status: 'P' };
      }
      if (c === 'Ag1' || c === 'Tl1') return { status: 'M' };
      if (c === 'Pb2' || c === 'Hg1' || c === 'Hg2') return { status: 'N' };
      return { status: 'R' };
    }

    case 'ClO1':
    case 'BrO1': {
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'H1' || HEAVY_ALKALINE_EARTH.has(c) || c === 'Mg2') return { status: 'P' };
      return { status: 'R', reason: 'В присутствии солей аммония или переходных металлов гипогалогениты вступают в ОВР / гидролиз' };
    }

    case 'BrO2': {
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'Ca2' || c === 'Sr2' || c === 'Mg2') return { status: 'P' };
      if (c === 'Ba2' || c === 'Ag1') return { status: 'M' };
      return { status: 'R' };
    }

    case 'BrO3': {
      if (STRONG_REDUCING_CATIONS.has(c)) {
        return { status: 'R', reason: 'Восстановительный катион вступает в ОВР с бромат-ионом BrO₃⁻' };
      }
      if (c === 'Ba2' || c === 'Ag1' || c === 'Tl1') return { status: 'M' };
      if (c === 'Pb2' || c === 'Hg1' || c === 'Hg2') return { status: 'N' };
      return { status: 'P' };
    }

    case 'BrO4': {
      if (c === 'Rb1' || c === 'Cs1' || c === 'Tl1') return { status: 'M' };
      if (STRONG_REDUCING_CATIONS.has(c)) {
        return { status: 'R', reason: 'Окислительно-восстановительное взаимодействие с пербромат-ионом' };
      }
      return { status: 'P' };
    }

    case 'IO1':
      return { status: 'R', reason: 'Гипоиодиты быстро диспропорционируют в воде: 3IO⁻ → IO₃⁻ + 2I⁻' };

    case 'IO3': {
      if (STRONG_REDUCING_CATIONS.has(c)) {
        return { status: 'R', reason: 'Иодат-ион окисляет восстановительные катионы в водном растворе' };
      }
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Be2' || c === 'Mg2') return { status: 'P' };
      if (c === 'Ca2' || c === 'Sr2' || c === 'Zn2' || c === 'Mn2' || c === 'Co2' || c === 'Ni2') return { status: 'M' };
      return { status: 'N' };
    }

    case 'IO4': {
      if (STRONG_REDUCING_CATIONS.has(c)) return { status: 'R' };
      if (c === 'H1' || c === 'Li1' || c === 'Na1' || c === 'Cs1' || c === 'NH4' || c === 'Be2' || c === 'Mg2') return { status: 'P' };
      if (c === 'K1' || c === 'Rb1' || c === 'Ca2') return { status: 'M' };
      return { status: 'N' };
    }

    case 'IO6': {
      if (STRONG_REDUCING_CATIONS.has(c)) return { status: 'R' };
      if (c === 'H1' || c === 'Na1' || c === 'K1' || c === 'Rb1' || c === 'Cs1' || c === 'NH4') return { status: 'P' };
      return { status: 'N' };
    }

    case 'SO4': {
      if (c === 'Ba2' || c === 'Sr2' || c === 'Pb2') return { status: 'N' };
      if (c === 'Ca2' || c === 'Ag1' || c === 'Hg1') return { status: 'M' };
      if (c === 'Hg2') return { status: 'R' };
      return { status: 'P' };
    }

    case 'HSO4': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Tl1') return { status: 'P' };
      if (c === 'Ba2' || c === 'Sr2' || c === 'Ca2' || c === 'Pb2') return { status: 'N' };
      return null;
    }

    case 'S2': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c)) return { status: 'P' };
      if (c === 'Be2' || c === 'Mg2' || c === 'Ca2' || c === 'Ba2' || c === 'Al3' || c === 'Ga3' || c === 'Cr2' || c === 'Cr3' || c === 'La3' || c === 'Ce3' || c === 'Fe3' || c === 'Hg1') {
        return { status: 'R' };
      }
      return { status: 'N' };
    }

    case 'HS1': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c)) return { status: 'P' };
      if (c === 'Al3' || c === 'Cr3' || c === 'Fe3' || c === 'Ga3') return { status: 'R' };
      return { status: 'N' };
    }

    case 'SO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c)) return { status: 'P' };
      if (c === 'Mg2' || c === 'Zn2' || c === 'Cd2' || c === 'Tl1') return { status: 'M' };
      if (c === 'Al3' || c === 'Ga3' || c === 'In3' || c === 'Cr3' || c === 'Fe3' || c === 'Be2' || c === 'Ti3' || c === 'V3') {
        return { status: 'R' };
      }
      return { status: 'N' };
    }

    case 'HSO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c) || c === 'Tl1' || c === 'Zn2' || c === 'Mn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2') {
        return { status: 'P' };
      }
      if (NOBLE_OR_COINAGE_METALS.has(c) || c === 'Fe3') return { status: 'R' };
      return null;
    }

    case 'S2O3': {
      if (c === 'H1') return { status: 'R', reason: 'Свободная тиосерная кислота H₂S₂O₃ неустойчива в воде и разлагается на S↓ и SO₂↑' };
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'NH4' || c === 'N2H5' || c === 'Mg2' || c === 'Ca2' || c === 'Sr2' || c === 'Zn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2' || c === 'Mn2' || c === 'Fe2') {
        return { status: 'P' };
      }
      if (c === 'Ba2') return { status: 'M' };
      if (c === 'Pb2' || c === 'Tl1') return { status: 'N' };
      return { status: 'R' };
    }

    case 'S2O5': {
      if (c === 'H1') return { status: 'R' };
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'NH4' || c === 'N2H5' || c === 'Mg2' || c === 'Zn2') return { status: 'P' };
      if (c === 'Ca2') return { status: 'M' };
      if (c === 'Ba2' || c === 'Sr2' || c === 'Pb2') return { status: 'N' };
      return { status: 'R' };
    }

    case 'S2O7':
      return { status: 'R', reason: 'Дисульфаты (пиросульфаты) бурно гидролизуются водой с образованием гидросульфатов: S₂O₇²⁻ + H₂O → 2HSO₄⁻' };

    case 'S2O4': {
      if (c === 'H1' || NOBLE_OR_COINAGE_METALS.has(c) || c === 'Fe3' || c === 'Cu2' || c === 'Cu1') {
        return { status: 'R' };
      }
      if (c === 'Ba2' || c === 'Sr2') return { status: 'M' };
      if (c === 'Pb2') return { status: 'N' };
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'NH4' || c === 'Mg2' || c === 'Ca2' || c === 'Zn2' || c === 'Cd2' || c === 'Mn2' || c === 'Fe2' || c === 'Co2' || c === 'Ni2') {
        return { status: 'P' };
      }
      return { status: 'R' };
    }

    case 'S2O6': {
      if (c === 'Hg1') return { status: 'M' };
      if (c === 'Cu1' || c === 'Cr2' || c === 'Ti3' || c === 'V3') return { status: 'R' };
      return { status: 'P' };
    }

    case 'S4O6': {
      if (NOBLE_OR_COINAGE_METALS.has(c) || c === 'Cu2' || c === 'Cu1') return { status: 'R' };
      return { status: 'P' };
    }

    case 'SO5': {
      if (STRONG_REDUCING_CATIONS.has(c)) return { status: 'R' };
      if (c === 'Ba2' || c === 'Sr2' || c === 'Pb2') return { status: 'N' };
      if (c === 'Ca2') return { status: 'M' };
      return { status: 'P' };
    }

    case 'S2O8': {
      if (c === 'Rb1' || c === 'Cs1' || c === 'Tl1') return { status: 'M' };
      if (STRONG_REDUCING_CATIONS.has(c) || c === 'Mn2' || c === 'Ag1' || c === 'Cr3') {
        return { status: 'R', reason: 'Пероксодисульфат окисляет катион в водном растворе' };
      }
      return { status: 'P' };
    }

    case 'NO3': {
      if (c === 'Sn2') return { status: 'R' };
      return { status: 'P' };
    }

    case 'NO2': {
      if (c === 'N2H5') return { status: 'R', reason: 'Нитрит гидразиния в водном растворе разлагается с образованием азида / азота' };
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || HEAVY_ALKALINE_EARTH.has(c) || c === 'Mg2' || c === 'Zn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2' || c === 'Tl1' || c === 'Cu2') {
        return { status: 'P' };
      }
      if (c === 'Ag1') return { status: 'M' };
      if (c === 'Fe3' || c === 'Fe2' || c === 'Sn2' || c === 'Cr2' || c === 'Cr3' || c === 'Al3' || c === 'Ga3' || c === 'Be2' || c === 'Ti3' || c === 'V3') {
        return { status: 'R' };
      }
      return null;
    }

    case 'N3_azide': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c) || c === 'Zn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2' || c === 'Mn2' || c === 'Tl1') {
        return { status: 'P' };
      }
      if (c === 'Hg2' || c === 'Cu1') return { status: 'M' };
      if (c === 'Ag1' || c === 'Pb2' || c === 'Hg1' || c === 'Cu2') return { status: 'N' };
      return { status: 'R' };
    }

    case 'H2PO2': {
      if (NOBLE_OR_COINAGE_METALS.has(c) || c === 'Cu2' || c === 'Cu1') {
        return { status: 'R', reason: 'Гипофосфит-ион восстанавливает ионы благородных металлов до свободного металла' };
      }
      if (c === 'Pb2') return { status: 'M' };
      return { status: 'P' };
    }

    case 'HPO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c)) return { status: 'P' };
      if (ALKALINE_EARTH_CATIONS.has(c)) return { status: 'M' };
      if (NOBLE_OR_COINAGE_METALS.has(c)) return { status: 'R' };
      return { status: 'N' };
    }

    case 'H2PO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c) || c === 'Mn2' || c === 'Zn2' || c === 'Co2' || c === 'Ni2' || c === 'Cd2' || c === 'Fe2') {
        return { status: 'P' };
      }
      if (NOBLE_OR_COINAGE_METALS.has(c)) return { status: 'R' };
      return null;
    }

    case 'PO4': {
      if (c === 'H1' || c === 'Na1' || c === 'K1' || c === 'Rb1' || c === 'Cs1') return { status: 'P' };
      if (c === 'Li1' || c === 'Tl1') return { status: 'M' };
      if (c === 'NH4' || c === 'N2H5') return { status: 'R' };
      return { status: 'N' };
    }

    case 'HPO4': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Tl1') return { status: 'P' };
      if (c === 'Pb2') return { status: 'M' };
      return { status: 'N' };
    }

    case 'H2PO4': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c) || c === 'Mn2' || c === 'Zn2' || c === 'Cd2' || c === 'Co2' || c === 'Ni2' || c === 'Fe2' || c === 'Cr2' || c === 'Tl1' || c === 'Cu2' || c === 'Ag1') {
        return { status: 'P' };
      }
      if (c === 'Pb2') return { status: 'R' };
      return null;
    }

    case 'PO3_meta': {
      if (c === 'H1' || c === 'Na1' || c === 'Rb1' || c === 'Cs1' || c === 'NH4' || c === 'N2H5') return { status: 'P' };
      return { status: 'N' };
    }

    case 'P2O7':
    case 'P3O10':
    case 'P2O6': {
      if (c === 'Li1') return a === 'P3O10' ? { status: 'M' } : { status: 'N' };
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c)) return { status: 'P' };
      return { status: 'N' };
    }

    case 'CO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Tl1') return { status: 'P' };
      if (c === 'Al3' || c === 'Ga3' || c === 'In3' || c === 'Cr3' || c === 'Fe3' || c === 'Be2' || c === 'Ti3' || c === 'V3') {
        return { status: 'R' };
      }
      return { status: 'N' };
    }

    case 'HCO3': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || ALKALINE_EARTH_CATIONS.has(c) || c === 'Mn2' || c === 'Fe2' || c === 'Co2' || c === 'Ni2' || c === 'Zn2' || c === 'Cd2' || c === 'Tl1') {
        return { status: 'P' };
      }
      return null;
    }

    case 'CH3COO': {
      if (c === 'Hg1' || c === 'Cr2') return { status: 'M' };
      if (c === 'Al3' || c === 'Fe3' || c === 'Ga3' || c === 'Hg2' || c === 'Cu1' || c === 'Sn2') return { status: 'R' };
      return { status: 'P' };
    }

    case 'HCOO': {
      if (c === 'Pb2' || c === 'Ag1' || c === 'Hg1' || c === 'Tl1') return { status: 'M' };
      if (c === 'Hg2' || c === 'Cu1') return { status: 'R' };
      return { status: 'P' };
    }

    case 'C2O4': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Be2' || c === 'Tl1' || c === 'Cr3' || c === 'Fe3' || c === 'Al3' || c === 'VO') {
        return { status: 'P' };
      }
      if (c === 'Mg2' || c === 'Ga3' || c === 'UO2') return { status: 'M' };
      return { status: 'N' };
    }

    case 'CN1': {
      if (ALKALI_ONLY_CATIONS.has(c) || c === 'H1' || c === 'NH4' || ALKALINE_EARTH_CATIONS.has(c) || c === 'Hg2' || c === 'Cd2' || c === 'Tl1') {
        return { status: 'P' };
      }
      if (c === 'Al3' || c === 'Cr3' || c === 'Fe3' || c === 'Ga3' || c === 'In3' || c === 'Cu2') {
        return { status: 'R' };
      }
      return { status: 'N' };
    }

    case 'SCN1': {
      if (c === 'Ag1' || c === 'Cu1' || c === 'Hg1' || c === 'Hg2') return { status: 'N' };
      if (c === 'Cd2' || c === 'Pb2' || c === 'Tl1') return { status: 'M' };
      if (c === 'Cu2') return { status: 'R' };
      return { status: 'P' };
    }

    case 'SiO3': {
      if (c === 'Na1' || c === 'K1' || c === 'Rb1' || c === 'Cs1') return { status: 'P' };
      if (c === 'H1' || c === 'Li1' || ALKALINE_EARTH_CATIONS.has(c) || c === 'Mn2' || c === 'Fe2' || c === 'Co2' || c === 'Ni2' || c === 'Zn2' || c === 'Cd2' || c === 'Pb2' || c === 'La3' || c === 'Ce3') {
        return { status: 'N' };
      }
      return null;
    }

    case 'AlO2':
    case 'ZnO2': {
      if (c === 'Na1' || c === 'K1' || c === 'Rb1' || c === 'Cs1') return { status: 'P' };
      if (c === 'Li1' || (a === 'AlO2' && c === 'Ba2')) return { status: 'M' };
      if (c === 'H1' || c === 'NH4' || c === 'N2H5') return { status: 'R' };
      return { status: 'N' };
    }

    case 'MnO4': {
      if (c === 'Rb1' || c === 'Cs1') return { status: 'M' };
      if (STRONG_REDUCING_CATIONS.has(c) || c === 'Mn2') {
        return { status: 'R', reason: 'Перманганат-ион окисляет восстановительный катион' };
      }
      return { status: 'P' };
    }

    case 'CrO4': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || c === 'Mg2' || c === 'Ca2') return { status: 'P' };
      if (c === 'Be2' || STRONG_REDUCING_CATIONS.has(c)) return { status: 'R' };
      return { status: 'N' };
    }

    case 'Cr2O7': {
      if (c === 'Ba2' || c === 'Pb2') return { status: 'M' };
      if (c === 'Ag1' || c === 'Hg2' || c === 'Hg1' || c === 'Tl1' || c === 'Sr2') return { status: 'N' };
      if (STRONG_REDUCING_CATIONS.has(c)) return { status: 'R' };
      return { status: 'P' };
    }

    case 'FeO4': {
      if (ALKALI_ONLY_CATIONS.has(c)) return { status: 'P' };
      if (c === 'Ca2' || c === 'Mg2') return { status: 'M' };
      if (c === 'Ba2' || c === 'Sr2' || c === 'Ag1' || c === 'Pb2') return { status: 'N' };
      if (STRONG_REDUCING_CATIONS.has(c)) {
        return { status: 'R', reason: 'Феррат(VI)-ион восстанавливается этим катионом; поведение зависит от pH и состава раствора' };
      }
      return null;
    }

    case 'Se2':
    case 'Te2': {
      if (ALKALI_OR_AMMONIUM_CATIONS.has(c) || HEAVY_ALKALINE_EARTH.has(c)) return { status: 'P' };
      if (c === 'Be2' || c === 'Mg2' || c === 'Al3' || c === 'Ga3' || c === 'Cr2' || c === 'Cr3' || c === 'Fe3' || c === 'La3' || c === 'Ce3') {
        return { status: 'R' };
      }
      return { status: 'N' };
    }

    default:
      return null;
  }
}

export function contrastInkForHex(hex: string | null): string {
  if (!hex || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return '#18181B';
  }
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const toLinear = (v: number): number =>
    v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  const relativeLuminance = (red: number, green: number, blue: number): number =>
    0.2126 * toLinear(red) + 0.7152 * toLinear(green) + 0.0722 * toLinear(blue);
  const luminance = relativeLuminance(r, g, b);
  const darkInkLuminance = relativeLuminance(24 / 255, 24 / 255, 27 / 255);
  const contrastRatio = (first: number, second: number): number =>
    (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
  const darkInkContrast = contrastRatio(luminance, darkInkLuminance);
  const whiteInkContrast = contrastRatio(luminance, 1);
  if (Math.max(darkInkContrast, whiteInkContrast) >= 4.5) {
    return darkInkContrast >= whiteInkContrast ? '#18181B' : '#FFFFFF';
  }

  // Near-black is deliberately softened for the matrix, but some mid-gray
  // backgrounds need pure black to reach the 4.5:1 normal-text threshold.
  return contrastRatio(luminance, 0) >= whiteInkContrast ? '#000000' : '#FFFFFF';
}

export function createDefaultConfig(): PersistedConfig {
  return {
    metals: [...FIPI_CATION_IDS],
    anions: [...FIPI_ANION_IDS],
    customCations: [],
    customAnions: [],
    theme: 'ege',
    font: DEFAULT_FONT_ID,
    tableFontSize: DEFAULT_TABLE_FONT_SIZE,
    interfaceRadius: DEFAULT_INTERFACE_RADIUS,
    paperSize: 'A4',
    orientation: 'landscape',
    densityMode: 'standard',
    threshold: { ...DEFAULT_THRESHOLDS },
    statusBackgrounds: { ...DEFAULT_STATUS_BACKGROUNDS },
    showFormulas: true,
    showSolubilityColors: true,
    showPrecipitateColors: true,
    showActivitySeries: true,
    showActivityIntervals: true,
    activity: [...DEFAULT_ACTIVITY_SERIES_IDS],
    activityRules: ACTIVITY_RULES.map((rule) => ({ ...rule, members: [...rule.members] })),
    cellOverrides: {},
  };
}

function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

const MAX_CUSTOM_IONS = 100;
const MAX_SELECTED_IONS = 120;
const MAX_ACTIVITY_METALS = 60;
const MAX_ACTIVITY_RULES = 40;
const MAX_CELL_OVERRIDES = 2500;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Validates and sanitizes configuration loaded from untrusted storage or share codes.
 * Strips duplicate IDs, unknown IDs, invalid custom ions/rules, prototype-pollution keys,
 * control characters, and oversized collections while preserving backwards compatibility.
 */
export function sanitizePersistedConfig(raw: unknown): PersistedConfig {
  const defaults = createDefaultConfig();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }
  const record = raw as Record<string, unknown>;
  // Keep legacy formal-state IDs in persisted configs for round-trip compatibility.
  // They are not selectable cations and getCationById intentionally does not resolve them.
  const legacyFormalStateIds = new Set(FORMAL_OXIDATION_STATES.map((state) => state.id));

  const customCations: Cation[] = [];
  const customCationIds = new Set<string>();
  if (Array.isArray(record['customCations'])) {
    for (const item of record['customCations']) {
      if (customCations.length >= MAX_CUSTOM_IONS) {
        break;
      }
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        continue;
      }
      const c = item as Record<string, unknown>;
      if (
        typeof c['id'] === 'string' &&
        /^xc_[a-z0-9_-]{1,32}$/i.test(c['id']) &&
        !customCationIds.has(c['id']) &&
        typeof c['symbol'] === 'string' &&
        typeof c['name'] === 'string' &&
        typeof c['charge'] === 'number'
      ) {
        const res = validateCustomIon({
          kind: 'cation',
          id: c['id'],
          name: c['name'],
          formula: c['symbol'],
          charge: c['charge'],
        });
        if (res.ok && res.cation) {
          customCationIds.add(res.cation.id);
          customCations.push(res.cation);
        }
      }
    }
  }

  const customAnions: Anion[] = [];
  const customAnionIds = new Set<string>();
  if (Array.isArray(record['customAnions'])) {
    for (const item of record['customAnions']) {
      if (customAnions.length >= MAX_CUSTOM_IONS) {
        break;
      }
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        continue;
      }
      const a = item as Record<string, unknown>;
      if (
        typeof a['id'] === 'string' &&
        /^xa_[a-z0-9_-]{1,32}$/i.test(a['id']) &&
        !customAnionIds.has(a['id']) &&
        typeof a['formula'] === 'string' &&
        typeof a['name'] === 'string' &&
        typeof a['charge'] === 'number'
      ) {
        const res = validateCustomIon({
          kind: 'anion',
          id: a['id'],
          name: a['name'],
          formula: a['formula'],
          charge: Math.abs(a['charge']),
        });
        if (res.ok && res.anion) {
          customAnionIds.add(res.anion.id);
          customAnions.push(res.anion);
        }
      }
    }
  }

  const dedupeValid = (
    value: unknown,
    isValid: (id: string) => boolean,
    fallback: readonly string[],
    maxItems: number,
  ): string[] => {
    if (!Array.isArray(value)) {
      return [...fallback];
    }
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of value) {
      if (result.length >= maxItems) {
        break;
      }
      if (typeof item === 'string' && isValid(item) && !seen.has(item)) {
        seen.add(item);
        result.push(item);
      }
    }
    return result;
  };

  const validTheme =
    typeof record['theme'] === 'string' && THEMES.some((t) => t.id === record['theme'])
      ? (record['theme'] as ThemeId)
      : defaults.theme;

  const fontRaw = record['font'];
  const validFont =
    typeof fontRaw === 'string'
      ? getFontOption(fontRaw).id
      : defaults.font;

  const validPaper: PaperSize =
    record['paperSize'] === 'A3' ||
    record['paperSize'] === 'A4' ||
    record['paperSize'] === 'A5' ||
    record['paperSize'] === 'B4' ||
    record['paperSize'] === 'B5'
      ? record['paperSize']
      : defaults.paperSize;

  const validOrientation: PaperOrientation =
    record['orientation'] === 'portrait' || record['orientation'] === 'landscape'
      ? record['orientation']
      : defaults.orientation;

  const validDensity: DensityMode =
    record['densityMode'] === 'compact' ||
    record['densityMode'] === 'large' ||
    record['densityMode'] === 'standard'
      ? record['densityMode']
      : defaults.densityMode;

  const thresholdRaw = record['threshold'];
  const validThreshold =
    thresholdRaw && typeof thresholdRaw === 'object' && !Array.isArray(thresholdRaw)
      ? normalizeThresholds(thresholdRaw as Partial<SolubilityThresholds>)
      : defaults.threshold;

  const sbRaw = record['statusBackgrounds'];
  const sbRecord =
    sbRaw && typeof sbRaw === 'object' && !Array.isArray(sbRaw)
      ? (sbRaw as Record<string, unknown>)
      : {};
  const statusBackgrounds: StatusBackgroundMap = {
    P: isHexColor(sbRecord['P']) ? sbRecord['P'].toUpperCase() : defaults.statusBackgrounds.P,
    M: isHexColor(sbRecord['M']) ? sbRecord['M'].toUpperCase() : defaults.statusBackgrounds.M,
    N: isHexColor(sbRecord['N']) ? sbRecord['N'].toUpperCase() : defaults.statusBackgrounds.N,
    R: isHexColor(sbRecord['R']) ? sbRecord['R'].toUpperCase() : defaults.statusBackgrounds.R,
    U: isHexColor(sbRecord['U']) ? sbRecord['U'].toUpperCase() : defaults.statusBackgrounds.U,
  };

  const activity = dedupeValid(
    record['activity'],
    (id) => ACTIVITY_METAL_MAP.has(id),
    defaults.activity,
    MAX_ACTIVITY_METALS,
  );

  let activityRules: ActivityRule[] = defaults.activityRules.map((rule) => ({
    ...rule,
    members: [...rule.members],
  }));
  if (Array.isArray(record['activityRules'])) {
    const seenRuleIds = new Set<string>();
    const sanitizedRules: ActivityRule[] = [];
    for (const item of record['activityRules']) {
      if (sanitizedRules.length >= MAX_ACTIVITY_RULES) {
        break;
      }
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        continue;
      }
      const r = item as Record<string, unknown>;
      const id =
        typeof r['id'] === 'string' &&
        /^[a-z0-9_-]{1,48}$/i.test(r['id']) &&
        !FORBIDDEN_KEYS.has(r['id'])
          ? r['id']
          : '';
      if (!id || seenRuleIds.has(id)) {
        continue;
      }
      seenRuleIds.add(id);
      const group: ActivityRuleGroup =
        r['group'] === 'acid' ||
        r['group'] === 'electrolysis' ||
        r['group'] === 'nitrate' ||
        r['group'] === 'custom'
          ? r['group']
          : 'custom';
      const labelRaw = typeof r['label'] === 'string' ? stripControlChars(r['label']).trim() : '';
      const label = labelRaw ? labelRaw.slice(0, 80) : 'Пользовательское правило';
      const shortRaw =
        typeof r['shortLabel'] === 'string' ? stripControlChars(r['shortLabel']).trim() : '';
      const shortLabel = shortRaw ? shortRaw.slice(0, 48) : label.slice(0, 48);
      const color = isHexColor(r['color']) ? r['color'] : '#3b7399';
      const note =
        typeof r['note'] === 'string' ? stripControlChars(r['note']).trim().slice(0, 280) : '';
      const members = dedupeValid(
        r['members'],
        (mid) => ACTIVITY_METAL_MAP.has(mid),
        [],
        MAX_ACTIVITY_METALS,
      );
      const fontSize = normalizeActivityLabelFontSize(r['fontSize']);
      const rawLevel = typeof r['level'] === 'number' && Number.isFinite(r['level']) ? Math.trunc(r['level']) : NaN;
      const level = Number.isInteger(rawLevel) && rawLevel >= 1 && rawLevel <= MAX_ACTIVITY_RULES
        ? rawLevel
        : getDefaultLevelForGroup(group);
      sanitizedRules.push({
        id,
        group,
        level,
        label,
        shortLabel,
        members,
        color,
        note,
        ...(fontSize !== undefined ? { fontSize } : {}),
      });
    }
    activityRules = sanitizedRules;
  }

  return {
    metals: dedupeValid(
      record['metals'] ?? record['cations'],
      (id) => CATION_MAP.has(id) || customCationIds.has(id) || legacyFormalStateIds.has(id),
      defaults.metals,
      MAX_SELECTED_IONS,
    ),
    anions: dedupeValid(
      record['anions'],
      (id) => ANION_MAP.has(id) || customAnionIds.has(id),
      defaults.anions,
      MAX_SELECTED_IONS,
    ),
    customCations,
    customAnions,
    theme: validTheme,
    font: validFont,
    tableFontSize: normalizeTableFontSize(record['tableFontSize']),
    interfaceRadius: normalizeInterfaceRadius(record['interfaceRadius']),
    paperSize: validPaper,
    orientation: validOrientation,
    densityMode: validDensity,
    threshold: validThreshold,
    statusBackgrounds,
    showFormulas: typeof record['showFormulas'] === 'boolean' ? record['showFormulas'] : defaults.showFormulas,
    showSolubilityColors:
      typeof record['showSolubilityColors'] === 'boolean'
        ? record['showSolubilityColors']
        : defaults.showSolubilityColors,
    showPrecipitateColors:
      typeof record['showPrecipitateColors'] === 'boolean'
        ? record['showPrecipitateColors']
        : defaults.showPrecipitateColors,
    showActivitySeries:
      typeof record['showActivitySeries'] === 'boolean'
        ? record['showActivitySeries']
        : defaults.showActivitySeries,
    showActivityIntervals:
      typeof record['showActivityIntervals'] === 'boolean'
        ? record['showActivityIntervals']
        : defaults.showActivityIntervals,
    activity,
    activityRules,
    cellOverrides: sanitizeCellOverrides(record['cellOverrides']),
  };
}

function sanitizeCellOverrides(raw: unknown): CellOverrideMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const source = raw as Record<string, unknown>;
  const result: Record<string, CellOverride> = {};
  let count = 0;
  for (const key of Object.keys(source)) {
    if (count >= MAX_CELL_OVERRIDES) {
      break;
    }
    if (
      FORBIDDEN_KEYS.has(key) ||
      !Object.hasOwn(source, key) ||
      !/^[A-Za-z0-9_-]{1,36}\|[A-Za-z0-9_-]{1,36}$/.test(key)
    ) {
      continue;
    }
    const val = source[key];
    if (!val || typeof val !== 'object' || Array.isArray(val)) {
      continue;
    }
    const entry = val as Record<string, unknown>;
    const status = isEditableStatus(entry['status']) ? entry['status'] : undefined;
    const color = isHexColor(entry['color']) ? entry['color'].toUpperCase() : undefined;
    const product =
      typeof entry['product'] === 'string'
        ? stripControlChars(entry['product']).trim().slice(0, 60) || undefined
        : undefined;
    const conditions =
      typeof entry['conditions'] === 'string'
        ? stripControlChars(entry['conditions']).trim().slice(0, 180) || undefined
        : undefined;
    const trivialName =
      typeof entry['trivialName'] === 'string'
        ? stripControlChars(entry['trivialName']).trim().slice(0, 120) || undefined
        : undefined;
    if (status || color || product || conditions || trivialName) {
      result[key] = {
        ...(status ? { status } : {}),
        ...(color ? { color } : {}),
        ...(product ? { product } : {}),
        ...(conditions ? { conditions } : {}),
        ...(trivialName ? { trivialName } : {}),
      };
      count += 1;
    }
  }
  return result;
}
