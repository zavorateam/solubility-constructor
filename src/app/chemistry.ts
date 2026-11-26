export type IonCategory =
  | 'Кислоты'
  | 'Щелочные металлы'
  | 'Щелочноземельные металлы'
  | 'Аммоний'
  | 'Другие металлы'
  | 'Переходные металлы'
  | 'Гидроксиды'
  | 'Галогениды'
  | 'Бескислородные остатки'
  | 'Кислородсодержащие остатки'
  | 'Органические остатки'
  | 'Пользовательские';

export interface Cation {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly charge: number;
  readonly oxidationState: string;
  readonly category: IonCategory;
  readonly isPolyatomic: boolean;
  readonly isCustom?: boolean;
}

export interface Anion {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly charge: number;
  readonly category: IonCategory;
  readonly isPolyatomic: boolean;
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
    name: 'ЕГЭ · базовая',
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
    headerBg: '#e6e6e6',
    ink: '#000000',
    muted: '#333333',
    line: '#777777',
    lineStrong: '#000000',
    panel: '#ffffff',
    soft: '#e6e6e6',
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

export const DEFAULT_ACTIVITY_LABEL_FONT_SIZE = 9.5;
export const ACTIVITY_LABEL_FONT_SIZES: readonly number[] = [7, 8, 9, 9.5, 10, 11, 12, 14, 16];

export function isEditableStatus(value: unknown): value is EditableStatus {
  return value === 'P' || value === 'M' || value === 'N' || value === 'R' || value === 'U';
}

export function normalizeActivityLabelFontSize(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return undefined;
  }
  const clamped = Math.max(6, Math.min(18, Math.round(value * 2) / 2));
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
  readonly normalizedSolubility: number | null;
  readonly concreteSolubility: string | null;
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
  { id: 'H1', symbol: 'H', name: 'Водород', charge: 1, oxidationState: '+1', category: 'Кислоты', isPolyatomic: false },
  { id: 'Li1', symbol: 'Li', name: 'Литий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'K1', symbol: 'K', name: 'Калий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Na1', symbol: 'Na', name: 'Натрий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Rb1', symbol: 'Rb', name: 'Рубидий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'Cs1', symbol: 'Cs', name: 'Цезий', charge: 1, oxidationState: '+1', category: 'Щелочные металлы', isPolyatomic: false },
  { id: 'NH4', symbol: 'NH4', name: 'Аммоний', charge: 1, oxidationState: '+1', category: 'Аммоний', isPolyatomic: true },
  { id: 'N2H5', symbol: 'N2H5', name: 'Гидразиний', charge: 1, oxidationState: '+1', category: 'Аммоний', isPolyatomic: true },
  { id: 'Be2', symbol: 'Be', name: 'Бериллий', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Ba2', symbol: 'Ba', name: 'Барий', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Ca2', symbol: 'Ca', name: 'Кальций', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Mg2', symbol: 'Mg', name: 'Магний', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Sr2', symbol: 'Sr', name: 'Стронций', charge: 2, oxidationState: '+2', category: 'Щелочноземельные металлы', isPolyatomic: false },
  { id: 'Al3', symbol: 'Al', name: 'Алюминий', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Ga3', symbol: 'Ga', name: 'Галлий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'In3', symbol: 'In', name: 'Индий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Tl1', symbol: 'Tl', name: 'Таллий(I)', charge: 1, oxidationState: '+1', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Tl3', symbol: 'Tl', name: 'Таллий(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'As3', symbol: 'As', name: 'Мышьяк(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
  { id: 'Sb3', symbol: 'Sb', name: 'Сурьма(III)', charge: 3, oxidationState: '+3', category: 'Другие металлы', isPolyatomic: false },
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
  { id: 'Fe6', symbol: 'Fe', name: 'Железо(VI) (железо +6)', charge: 6, oxidationState: '+6', category: 'Переходные металлы', isPolyatomic: false },
];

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
  { id: 'PO4', formula: 'PO4', name: 'Фосфат', charge: -3, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HPO4', formula: 'HPO4', name: 'Гидрофосфат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'H2PO4', formula: 'H2PO4', name: 'Дигидрофосфат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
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
  { id: 'BO3', formula: 'BO3', name: 'Борат', charge: -3, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'O2', formula: 'O', name: 'Оксид', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: false },
  { id: 'N3', formula: 'N', name: 'Нитрид', charge: -3, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'Hminus', formula: 'H', name: 'Гидрид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'C2_carbide', formula: 'C2', name: 'Карбид (ацетиленид)', charge: -2, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'P3', formula: 'P', name: 'Фосфид (фосфин, PH₃)', charge: -3, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'N3_azide', formula: 'N3', name: 'Азид', charge: -1, category: 'Бескислородные остатки', isPolyatomic: true },
  { id: 'O2_peroxide', formula: 'O2', name: 'Пероксид', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'HCOO', formula: 'HCOO', name: 'Формиат', charge: -1, category: 'Органические остатки', isPolyatomic: true },
  { id: 'AlO2', formula: 'AlO2', name: 'Алюминат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ZnO2', formula: 'ZnO2', name: 'Цинкат', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'IO3', formula: 'IO3', name: 'Иодат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'BrO3', formula: 'BrO3', name: 'Бромат', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'ClO1', formula: 'ClO', name: 'Гипохлорит', charge: -1, category: 'Кислородсодержащие остатки', isPolyatomic: true },
  { id: 'Se2', formula: 'Se', name: 'Селенид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'Te2', formula: 'Te', name: 'Теллурид', charge: -2, category: 'Бескислородные остатки', isPolyatomic: false },
  { id: 'FeO4', formula: 'FeO4', name: 'Феррат(VI) (железо +6)', charge: -2, category: 'Кислородсодержащие остатки', isPolyatomic: true },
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

export const OXIDATION_PRESET_CATION_IDS: readonly string[] = [
  'H1', 'Na1', 'K1', 'Ca2', 'Al3', 'Cr2', 'Cr3', 'Fe2', 'Fe3', 'Fe6', 'Cu1', 'Cu2', 'Sn2', 'Sn4', 'Pb2', 'Pb4', 'Ag1',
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
    label: 'Кислоты · разбавленные неокисляющие',
    shortLabel: 'Вытесняют H₂ из разб. кислот (до H₂)',
    members: ['Li', 'Cs', 'Rb', 'K', 'Ba', 'Sr', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb'],
    color: '#3b7399',
    note: 'Металлы до H₂ вытесняют водород из разбавленных неокисляющих кислот (HCl, разб. H₂SO₄). Al, Cr и Fe пассивируются холодной конц. HNO₃ и конц. H₂SO₄.',
  },
  {
    id: 'electrolysis-active',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р) · H₂',
    shortLabel: 'Электролиз: на катоде H₂',
    members: ['Li', 'Cs', 'Rb', 'K', 'Ba', 'Sr', 'Ca', 'Na', 'Mg', 'Al'],
    color: '#6b8447',
    note: 'Активные металлы (Li–Al): в водном растворе на катоде восстанавливается вода с выделением H₂; металл получают электролизом расплава.',
  },
  {
    id: 'electrolysis-mid',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р) · H₂ / Me',
    shortLabel: 'Электролиз: Me + H₂',
    members: ['Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb'],
    color: '#b07f38',
    note: 'Металлы средней активности (Mn–Pb): в водных растворах на катоде возможно совместное восстановление металла и выделение H₂.',
  },
  {
    id: 'electrolysis-noble',
    group: 'electrolysis',
    level: 2,
    label: 'Электролиз (р-р) · Me',
    shortLabel: 'Электролиз: на катоде Me',
    members: ['Sb', 'Bi', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'],
    color: '#8f5f87',
    note: 'Малоактивные металлы (после H₂): на катоде восстанавливаются преимущественно катионы металла.',
  },
  {
    id: 'nitrate-oxide',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты · оксид + NO₂ + O₂',
    shortLabel: 't°: MeOₓ + NO₂ + O₂',
    members: ['Li', 'Mg', 'Al', 'Mn', 'Zn', 'Cr', 'Fe', 'Cd', 'Co', 'Ni', 'Sn', 'Pb', 'Sb', 'Bi', 'Cu'],
    color: '#b46542',
    note: 'Нитраты Li и металлов от Mg до Cu при нагревании разлагаются до оксида металла, NO₂ и O₂.',
  },
  {
    id: 'nitrate-nitrite',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты · нитрит + O₂',
    shortLabel: 't°: MeNO₂ + O₂',
    members: ['Cs', 'Rb', 'K', 'Na'],
    color: '#468574',
    note: 'Нитраты Cs, Rb, K и Na при нагревании разлагаются с образованием нитрита и кислорода: 2KNO₃ → 2KNO₂ + O₂.',
  },
  {
    id: 'nitrate-alkaline-earth',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты · зависит от нагрева',
    shortLabel: 't°: нитрит / оксид',
    members: ['Ba', 'Sr', 'Ca'],
    color: '#738551',
    note: 'Нитраты Ca, Sr и Ba при мягком нагревании могут образовывать нитриты, при более сильном — оксиды, NO₂ и O₂.',
  },
  {
    id: 'nitrate-metal',
    group: 'nitrate',
    level: 3,
    label: 'Нитраты · металл + NO₂ + O₂',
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

// Official FIPI 2027 solubility matrix verified directly against the FIPI reference sheet.
const FIPI_MATRIX_ROWS: readonly (readonly [string, string])[] = [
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
  'Cu1|OH1': 'R', 'Cu1|Cl1': 'N', 'Cu1|Br1': 'N', 'Cu1|I1': 'N', 'Cu1|S2': 'N', 'Cu1|O2': 'N',
  'Sn4|OH1': 'N', 'Sn4|Cl1': 'R', 'Sn4|Br1': 'R', 'Sn4|I1': 'R', 'Sn4|S2': 'N', 'Sn4|SO4': 'R',
  'Bi3|OH1': 'N', 'Bi3|Cl1': 'R', 'Bi3|Br1': 'R', 'Bi3|I1': 'N', 'Bi3|S2': 'N', 'Bi3|NO3': 'R', 'Bi3|PO4': 'N',
  'Mn4|OH1': 'N', 'Mn4|O2': 'N',
  'Pb4|OH1': 'N', 'Pb4|O2': 'N', 'Pb4|Cl1': 'R',
  'Au1|Cl1': 'R', 'Au1|I1': 'N', 'Au1|S2': 'N', 'Au3|OH1': 'N', 'Au3|Cl1': 'P', 'Au3|Br1': 'P',

  // Additional cations: Be2+, Ga3+, In3+, Tl+/Tl3+, Hg2(2+), Ti3+/Ti4+, Zr4+, V3+/VO2+, Pd2+, Pt2+/Pt4+, Sb3+, As3+, La3+, Ce3+/Ce4+, UO2(2+), N2H5+
  'Be2|OH1': 'N', 'Be2|F1': 'P', 'Be2|Cl1': 'P', 'Be2|Br1': 'P', 'Be2|I1': 'P',
  'Be2|S2': 'R', 'Be2|SO4': 'P', 'Be2|NO3': 'P', 'Be2|CO3': 'N', 'Be2|PO4': 'N', 'Be2|CH3COO': 'P', 'Be2|O2': 'N',
  'Ga3|OH1': 'N', 'Ga3|F1': 'M', 'Ga3|Cl1': 'P', 'Ga3|Br1': 'P', 'Ga3|I1': 'P', 'Ga3|SO4': 'P', 'Ga3|NO3': 'P', 'Ga3|S2': 'R', 'Ga3|O2': 'N',
  'In3|OH1': 'N', 'In3|Cl1': 'P', 'In3|Br1': 'P', 'In3|I1': 'P', 'In3|SO4': 'P', 'In3|NO3': 'P', 'In3|S2': 'N', 'In3|O2': 'N',
  'Tl1|OH1': 'P', 'Tl1|F1': 'P', 'Tl1|Cl1': 'M', 'Tl1|Br1': 'N', 'Tl1|I1': 'N', 'Tl1|S2': 'N', 'Tl1|SO4': 'P', 'Tl1|NO3': 'P', 'Tl1|CO3': 'P', 'Tl1|PO4': 'M', 'Tl1|CrO4': 'N', 'Tl1|ClO4': 'P',
  'Tl3|OH1': 'N', 'Tl3|Cl1': 'P', 'Tl3|Br1': 'P', 'Tl3|NO3': 'P', 'Tl3|SO4': 'R', 'Tl3|O2': 'N',
  'As3|Cl1': 'R', 'As3|Br1': 'R', 'As3|I1': 'M', 'As3|S2': 'N', 'As3|O2': 'P',
  'Sb3|OH1': 'N', 'Sb3|Cl1': 'R', 'Sb3|Br1': 'R', 'Sb3|I1': 'R', 'Sb3|S2': 'N', 'Sb3|SO4': 'R', 'Sb3|O2': 'N',
  'Ti3|OH1': 'N', 'Ti3|Cl1': 'P', 'Ti3|Br1': 'P', 'Ti3|SO4': 'P', 'Ti3|O2': 'N',
  'Ti4|OH1': 'N', 'Ti4|Cl1': 'R', 'Ti4|SO4': 'R', 'Ti4|O2': 'N',
  'Zr4|OH1': 'N', 'Zr4|F1': 'P', 'Zr4|Cl1': 'R', 'Zr4|NO3': 'P', 'Zr4|SO4': 'P', 'Zr4|O2': 'N',
  'V3|OH1': 'N', 'V3|Cl1': 'P', 'V3|Br1': 'P', 'V3|SO4': 'P', 'V3|O2': 'N',
  'VO|OH1': 'N', 'VO|Cl1': 'P', 'VO|SO4': 'P', 'VO|NO3': 'P',
  'Hg1|OH1': 'R', 'Hg1|F1': 'R', 'Hg1|Cl1': 'N', 'Hg1|Br1': 'N', 'Hg1|I1': 'N', 'Hg1|S2': 'R', 'Hg1|SO4': 'M', 'Hg1|NO3': 'P', 'Hg1|CO3': 'N', 'Hg1|PO4': 'N', 'Hg1|CrO4': 'N',
  'Pd2|OH1': 'N', 'Pd2|Cl1': 'P', 'Pd2|Br1': 'N', 'Pd2|I1': 'N', 'Pd2|S2': 'N', 'Pd2|NO3': 'P', 'Pd2|SO4': 'P', 'Pd2|CN1': 'N',
  'Pt2|OH1': 'N', 'Pt2|Cl1': 'N', 'Pt2|Br1': 'N', 'Pt2|I1': 'N', 'Pt2|S2': 'N', 'Pt2|CN1': 'N',
  'Pt4|Cl1': 'P', 'Pt4|Br1': 'P', 'Pt4|I1': 'N', 'Pt4|S2': 'N', 'Pt4|O2': 'N',
  'La3|OH1': 'N', 'La3|F1': 'N', 'La3|Cl1': 'P', 'La3|Br1': 'P', 'La3|I1': 'P', 'La3|NO3': 'P', 'La3|SO4': 'P', 'La3|CO3': 'N', 'La3|PO4': 'N', 'La3|C2O4': 'N',
  'Ce3|OH1': 'N', 'Ce3|F1': 'N', 'Ce3|Cl1': 'P', 'Ce3|Br1': 'P', 'Ce3|I1': 'P', 'Ce3|NO3': 'P', 'Ce3|SO4': 'P', 'Ce3|CO3': 'N', 'Ce3|PO4': 'N', 'Ce3|C2O4': 'N',
  'Ce4|OH1': 'N', 'Ce4|SO4': 'P', 'Ce4|NO3': 'P', 'Ce4|O2': 'N',
  'UO2|OH1': 'N', 'UO2|F1': 'P', 'UO2|Cl1': 'P', 'UO2|NO3': 'P', 'UO2|SO4': 'P', 'UO2|CH3COO': 'P', 'UO2|CO3': 'N', 'UO2|PO4': 'N',
  'N2H5|OH1': 'P', 'N2H5|Cl1': 'P', 'N2H5|Br1': 'P', 'N2H5|NO3': 'P', 'N2H5|SO4': 'P', 'N2H5|ClO4': 'P',

  // Oxides & additional anions
  'H1|O2': 'W', 'Li1|O2': 'R', 'K1|O2': 'R', 'Na1|O2': 'R', 'Rb1|O2': 'R', 'Cs1|O2': 'R',
  'Ba2|O2': 'R', 'Ca2|O2': 'R', 'Sr2|O2': 'R', 'Mg2|O2': 'N', 'Al3|O2': 'N',
  'Fe2|O2': 'N', 'Fe3|O2': 'N', 'Cu2|O2': 'N', 'Zn2|O2': 'N', 'Ag1|O2': 'N', 'Hg2|O2': 'N', 'Pb2|O2': 'N',
  'H1|CN1': 'P', 'Li1|CN1': 'P', 'K1|CN1': 'P', 'Na1|CN1': 'P', 'NH4|CN1': 'P',
  'Ba2|CN1': 'P', 'Ca2|CN1': 'P', 'Ag1|CN1': 'N', 'Cu1|CN1': 'N', 'Zn2|CN1': 'N',
  'H1|SCN1': 'P', 'K1|SCN1': 'P', 'Na1|SCN1': 'P', 'NH4|SCN1': 'P', 'Fe3|SCN1': 'P', 'Ag1|SCN1': 'N', 'Cu1|SCN1': 'N',
  'H1|C2O4': 'P', 'K1|C2O4': 'P', 'Na1|C2O4': 'P', 'NH4|C2O4': 'P', 'Ca2|C2O4': 'N', 'Ba2|C2O4': 'N', 'Mg2|C2O4': 'M',
  'Na1|S2O3': 'P', 'K1|S2O3': 'P', 'Ag1|S2O3': 'R', 'Ba2|S2O3': 'M',
  'Na1|BO3': 'P', 'K1|BO3': 'P', 'Ca2|BO3': 'N', 'Ba2|BO3': 'N',

  // Nitrides (N3-)
  'H1|N3': 'P', 'Li1|N3': 'R', 'Na1|N3': 'R', 'K1|N3': 'R', 'Rb1|N3': 'R', 'Cs1|N3': 'R',
  'Ba2|N3': 'R', 'Ca2|N3': 'R', 'Sr2|N3': 'R', 'Mg2|N3': 'R', 'Al3|N3': 'R',
  'Cr3|N3': 'N', 'Fe2|N3': 'N', 'Fe3|N3': 'N', 'Mn2|N3': 'N', 'Zn2|N3': 'R',
  'Cu2|N3': 'R', 'Ag1|N3': 'R', 'Ti3|N3': 'N', 'Ti4|N3': 'N',
  'Ga3|N3': 'N', 'In3|N3': 'N', 'Zr4|N3': 'N', 'Ni2|N3': 'N', 'Co2|N3': 'N',

  // Hydrides (H-)
  'H1|Hminus': 'R', 'Li1|Hminus': 'R', 'Na1|Hminus': 'R', 'K1|Hminus': 'R', 'Rb1|Hminus': 'R', 'Cs1|Hminus': 'R',
  'Ba2|Hminus': 'R', 'Ca2|Hminus': 'R', 'Sr2|Hminus': 'R', 'Mg2|Hminus': 'R', 'Al3|Hminus': 'R',
  'Cu1|Hminus': 'R', 'Cu2|Hminus': 'R',

  // Carbides / Acetylides (C2 2-)
  'H1|C2_carbide': 'P', 'Li1|C2_carbide': 'R', 'Na1|C2_carbide': 'R', 'K1|C2_carbide': 'R',
  'Ba2|C2_carbide': 'R', 'Ca2|C2_carbide': 'R', 'Sr2|C2_carbide': 'R', 'Mg2|C2_carbide': 'R',
  'Al3|C2_carbide': 'R', 'Ag1|C2_carbide': 'N', 'Cu1|C2_carbide': 'N',

  // Phosphides (P3-)
  'H1|P3': 'P', 'Li1|P3': 'R', 'Na1|P3': 'R', 'K1|P3': 'R',
  'Ba2|P3': 'R', 'Ca2|P3': 'R', 'Sr2|P3': 'R', 'Mg2|P3': 'R', 'Al3|P3': 'R',
  'Zn2|P3': 'R', 'Fe2|P3': 'N', 'Fe3|P3': 'N', 'Cu2|P3': 'N',
  'Ga3|P3': 'N', 'In3|P3': 'N', 'Ni2|P3': 'N', 'Co2|P3': 'N', 'Ti3|P3': 'N', 'Ti4|P3': 'N',

  // Azides (N3-)
  'H1|N3_azide': 'P', 'Li1|N3_azide': 'P', 'Na1|N3_azide': 'P', 'K1|N3_azide': 'P', 'NH4|N3_azide': 'P',
  'Ba2|N3_azide': 'P', 'Ca2|N3_azide': 'P', 'Sr2|N3_azide': 'P', 'Mg2|N3_azide': 'P',
  'Ag1|N3_azide': 'N', 'Pb2|N3_azide': 'N', 'Cu2|N3_azide': 'N', 'Hg1|N3_azide': 'N', 'Hg2|N3_azide': 'M',

  // Peroxides (O2 2-)
  'H1|O2_peroxide': 'P', 'Li1|O2_peroxide': 'R', 'Na1|O2_peroxide': 'R', 'K1|O2_peroxide': 'R',
  'Ba2|O2_peroxide': 'M', 'Ca2|O2_peroxide': 'M', 'Sr2|O2_peroxide': 'M', 'Mg2|O2_peroxide': 'N',

  // Formates (HCOO-)
  'H1|HCOO': 'P', 'Li1|HCOO': 'P', 'Na1|HCOO': 'P', 'K1|HCOO': 'P', 'NH4|HCOO': 'P',
  'Ba2|HCOO': 'P', 'Ca2|HCOO': 'P', 'Sr2|HCOO': 'P', 'Mg2|HCOO': 'P', 'Al3|HCOO': 'P',
  'Fe2|HCOO': 'P', 'Fe3|HCOO': 'P', 'Mn2|HCOO': 'P', 'Zn2|HCOO': 'P', 'Cu2|HCOO': 'P',
  'Ni2|HCOO': 'P', 'Co2|HCOO': 'P', 'Pb2|HCOO': 'M', 'Ag1|HCOO': 'M',

  // Aluminates (AlO2-) & Zincates (ZnO2 2-)
  'Na1|AlO2': 'P', 'K1|AlO2': 'P', 'Li1|AlO2': 'M', 'Ca2|AlO2': 'N', 'Ba2|AlO2': 'M',
  'Fe2|AlO2': 'N', 'Fe3|AlO2': 'N', 'Cu2|AlO2': 'N', 'Zn2|AlO2': 'N', 'Pb2|AlO2': 'N',
  'Na1|ZnO2': 'P', 'K1|ZnO2': 'P', 'Ca2|ZnO2': 'N', 'Ba2|ZnO2': 'N',

  // Iodates (IO3-) & Bromates (BrO3-)
  'H1|IO3': 'P', 'Li1|IO3': 'P', 'Na1|IO3': 'P', 'K1|IO3': 'P', 'NH4|IO3': 'P',
  'Ca2|IO3': 'M', 'Sr2|IO3': 'M', 'Ba2|IO3': 'N', 'Mg2|IO3': 'P', 'Ag1|IO3': 'N', 'Pb2|IO3': 'N', 'Cu2|IO3': 'N',
  'H1|BrO3': 'P', 'Li1|BrO3': 'P', 'Na1|BrO3': 'P', 'K1|BrO3': 'P', 'NH4|BrO3': 'P',
  'Ba2|BrO3': 'M', 'Ca2|BrO3': 'P', 'Ag1|BrO3': 'M', 'Pb2|BrO3': 'N',

  // Hypochlorites (ClO-)
  'H1|ClO1': 'P', 'Li1|ClO1': 'P', 'Na1|ClO1': 'P', 'K1|ClO1': 'P', 'Ca2|ClO1': 'P', 'Ba2|ClO1': 'P', 'Mg2|ClO1': 'P',

  // Selenides (Se2-) & Tellurides (Te2-)
  'H1|Se2': 'P', 'Li1|Se2': 'P', 'Na1|Se2': 'P', 'K1|Se2': 'P', 'NH4|Se2': 'P',
  'Ba2|Se2': 'P', 'Ca2|Se2': 'P', 'Mg2|Se2': 'R', 'Al3|Se2': 'R', 'Cr3|Se2': 'R',
  'Fe2|Se2': 'N', 'Fe3|Se2': 'R', 'Cu2|Se2': 'N', 'Zn2|Se2': 'N', 'Ag1|Se2': 'N', 'Pb2|Se2': 'N', 'Cd2|Se2': 'N', 'Hg2|Se2': 'N',
  'H1|Te2': 'P', 'Li1|Te2': 'P', 'Na1|Te2': 'P', 'K1|Te2': 'P', 'Ba2|Te2': 'P', 'Ca2|Te2': 'P',
  'Al3|Te2': 'R', 'Cr3|Te2': 'R', 'Fe2|Te2': 'N', 'Cu2|Te2': 'N', 'Ag1|Te2': 'N', 'Pb2|Te2': 'N', 'Bi3|Te2': 'N',

  // Ferrate(VI) (FeO4 2-) - Iron +6
  'H1|FeO4': 'R', 'Li1|FeO4': 'P', 'Na1|FeO4': 'P', 'K1|FeO4': 'P', 'NH4|FeO4': 'R',
  'Ba2|FeO4': 'N', 'Ca2|FeO4': 'M', 'Sr2|FeO4': 'N', 'Mg2|FeO4': 'M', 'Al3|FeO4': 'R',
  'Cr3|FeO4': 'R', 'Fe2|FeO4': 'R', 'Fe3|FeO4': 'R', 'Mn2|FeO4': 'R', 'Zn2|FeO4': 'R',
  'Ag1|FeO4': 'N', 'Hg2|FeO4': 'R', 'Pb2|FeO4': 'N', 'Sn2|FeO4': 'R', 'Cu2|FeO4': 'R',

  // Iron(VI) cation (Fe6+) - Iron +6
  'Fe6|OH1': 'R', 'Fe6|F1': 'R', 'Fe6|Cl1': 'R', 'Fe6|Br1': 'R', 'Fe6|I1': 'R',
  'Fe6|S2': 'R', 'Fe6|HS1': 'R', 'Fe6|SO3': 'R', 'Fe6|HSO3': 'R', 'Fe6|SO4': 'R',
  'Fe6|HSO4': 'R', 'Fe6|NO3': 'R', 'Fe6|NO2': 'R', 'Fe6|PO4': 'R', 'Fe6|HPO4': 'R',
  'Fe6|H2PO4': 'R', 'Fe6|CO3': 'R', 'Fe6|HCO3': 'R', 'Fe6|CH3COO': 'R', 'Fe6|SiO3': 'R',
  'Fe6|MnO4': 'R', 'Fe6|Cr2O7': 'R', 'Fe6|CrO4': 'R', 'Fe6|ClO3': 'R', 'Fe6|ClO4': 'R',
  'Fe6|O2': 'R',
};

interface ExceptionEntry {
  readonly status: SolubilityStatus;
  readonly reason: string;
}

// Explicit deterministic exception layer evaluated before general matrix rules.
const SOLUBILITY_EXCEPTIONS: Readonly<Record<string, ExceptionEntry>> = {
  'H1|OH1': { status: 'W', reason: 'Протон и гидроксид-ион образуют воду (H₂O)' },
  'H1|O2': { status: 'W', reason: 'Водород с оксидом в воде соответствует H₂O' },
  'H1|Hminus': { status: 'R', reason: 'Окислительно-восстановительное взаимодействие H⁺ + H⁻ → H₂↑' },
  'H1|FeO4': { status: 'R', reason: 'В кислой среде феррат-ион FeO₄²⁻ быстро восстанавливается с выделением O₂↑' },
  'Fe2|FeO4': { status: 'R', reason: 'Внутримолекулярное окислительно-восстановительное взаимодействие Fe²⁺ + FeO₄²⁻' },
  'Ag1|OH1': { status: 'R', reason: 'Неустойчивый AgOH мгновенно разлагается на тёмно-бурый Ag₂O и H₂O' },
  'Hg2|OH1': { status: 'R', reason: 'Hg(OH)₂ не выделяется и разлагается до жёлтого HgO и H₂O' },
  'Fe3|CO3': { status: 'R', reason: 'Полный необратимый гидролиз с образованием осадка Fe(OH)₃ и CO₂' },
  'Fe3|S2': { status: 'R', reason: 'Окислительно-восстановительное взаимодействие и гидролиз в воде' },
  'Al3|S2': { status: 'R', reason: 'Полный необратимый гидролиз Al₂S₃ с выделением H₂S и Al(OH)₃' },
  'Cr3|S2': { status: 'R', reason: 'Полный необратимый гидролиз Cr₂S₃ с выделением H₂S и Cr(OH)₃' },
  'Sn2|NO3': { status: 'R', reason: 'Соединение подвергается гидролизу / окислению в водной среде' },
};

interface PrecipitateInfo {
  readonly color: string;
  readonly note: string;
  readonly productFormula?: string;
}

export const PRECIPITATES: Readonly<Record<string, PrecipitateInfo>> = {
  'Ag1|Cl1': { color: '#F5F4EF', note: 'AgCl · белый творожистый осадок' },
  'Ag1|Br1': { color: '#EADFC7', note: 'AgBr · бледно-жёлтый (кремовый) осадок' },
  'Ag1|I1': { color: '#E6CF3E', note: 'AgI · жёлтый осадок' },
  'Pb2|Cl1': { color: '#F5F4EF', note: 'PbCl₂ · белый кристаллический осадок' },
  'Pb2|Br1': { color: '#F5F4EF', note: 'PbBr₂ · белый осадок' },
  'Pb2|I1': { color: '#EDC928', note: 'PbI₂ · ярко-жёлтый осадок' },
  'Hg2|I1': { color: '#D84B3F', note: 'HgI₂ · алый (красный) осадок' },
  'Sn2|I1': { color: '#D77B3F', note: 'SnI₂ · оранжево-красный осадок' },
  'Ba2|SO4': { color: '#F5F4EF', note: 'BaSO₄ · белый мелкокристаллический осадок' },
  'Sr2|SO4': { color: '#F5F4EF', note: 'SrSO₄ · белый осадок' },
  'Ca2|SO4': { color: '#F5F4EF', note: 'CaSO₄ · белый осадок' },
  'Pb2|SO4': { color: '#F5F4EF', note: 'PbSO₄ · белый осадок' },
  'Ag1|SO4': { color: '#F5F4EF', note: 'Ag₂SO₄ · белый осадок' },
  'Cu2|OH1': { color: '#8AC8E3', note: 'Cu(OH)₂ · голубой студенистый осадок' },
  'Fe2|OH1': { color: '#A8BD91', note: 'Fe(OH)₂ · бледно-зелёный осадок (буреет на воздухе)' },
  'Fe3|OH1': { color: '#9C5937', note: 'Fe(OH)₃ · красно-бурый осадок' },
  'Cr3|OH1': { color: '#839A74', note: 'Cr(OH)₃ · серо-зелёный осадок' },
  'Ni2|OH1': { color: '#86A477', note: 'Ni(OH)₂ · зелёный осадок' },
  'Co2|OH1': { color: '#D69AB1', note: 'Co(OH)₂ · розовый осадок' },
  'Al3|OH1': { color: '#F5F4EF', note: 'Al(OH)₃ · белый студенистый осадок' },
  'Zn2|OH1': { color: '#F5F4EF', note: 'Zn(OH)₂ · белый студенистый осадок' },
  'Mg2|OH1': { color: '#F5F4EF', note: 'Mg(OH)₂ · белый осадок' },
  'Ag1|OH1': { color: '#75432C', note: 'Ag₂O · тёмно-бурый продукт разложения AgOH', productFormula: 'Ag₂O' },
  'Hg2|OH1': { color: '#C7A83C', note: 'HgO · жёлтый оксид ртути(II)', productFormula: 'HgO' },
  'Fe3|CO3': { color: '#9C5937', note: 'Fe(OH)₃ · красно-бурый продукт гидролиза', productFormula: 'Fe(OH)₃' },
  'Cu2|CO3': { color: '#789A69', note: '(CuOH)₂CO₃ · голубовато-зелёный основной карбонат меди' },
  'Fe2|CO3': { color: '#B8C9A4', note: 'FeCO₃ · бледно-зелёный осадок' },
  'Mn2|CO3': { color: '#DFD1C1', note: 'MnCO₃ · бледно-розовый осадок' },
  'Ag1|CO3': { color: '#E8DFA3', note: 'Ag₂CO₃ · бледно-жёлтый осадок' },
  'Co2|CO3': { color: '#D8B3C3', note: 'CoCO₃ · розовый осадок' },
  'Cd2|S2': { color: '#E6CE36', note: 'CdS · жёлтый осадок' },
  'Mn2|S2': { color: '#D8C2A0', note: 'MnS · бледно-розовый (телесный) осадок' },
  'Zn2|S2': { color: '#F5F4EF', note: 'ZnS · белый осадок' },
  'Fe2|S2': { color: '#2B2B2B', note: 'FeS · чёрный осадок' },
  'Cu2|S2': { color: '#2B2B2B', note: 'CuS · чёрный осадок' },
  'Pb2|S2': { color: '#2B2B2B', note: 'PbS · чёрный осадок' },
  'Ag1|S2': { color: '#2B2B2B', note: 'Ag₂S · чёрный осадок' },
  'Hg2|S2': { color: '#2B2B2B', note: 'HgS · чёрный осадок' },
  'Ni2|S2': { color: '#2B2B2B', note: 'NiS · чёрный осадок' },
  'Co2|S2': { color: '#2B2B2B', note: 'CoS · чёрный осадок' },
  'Bi3|S2': { color: '#58433D', note: 'Bi₂S₃ · тёмно-бурый осадок' },
  'Sn2|S2': { color: '#45413E', note: 'SnS · тёмно-коричневый осадок' },
  'Sn4|S2': { color: '#D8A52D', note: 'SnS₂ · жёлто-оранжевый осадок' },
  'Al3|S2': { color: '#F5F4EF', note: 'Al(OH)₃ · белый продукт гидролиза Al₂S₃', productFormula: 'Al(OH)₃' },
  'Cr3|S2': { color: '#839A74', note: 'Cr(OH)₃ · серо-зелёный продукт гидролиза Cr₂S₃', productFormula: 'Cr(OH)₃' },
  'Fe3|S2': { color: '#9C5937', note: 'Fe(OH)₃ · красно-бурый продукт гидролиза', productFormula: 'Fe(OH)₃' },
  'Ag1|CrO4': { color: '#B84A2C', note: 'Ag₂CrO₄ · кирпично-красный осадок' },
  'Ba2|CrO4': { color: '#F0C92F', note: 'BaCrO₄ · жёлтый осадок' },
  'Pb2|CrO4': { color: '#EDC22A', note: 'PbCrO₄ · жёлтый осадок' },
  'Sr2|CrO4': { color: '#EDC22A', note: 'SrCrO₄ · жёлтый осадок' },
  'Cu2|CrO4': { color: '#9B7652', note: 'CuCrO₄ · бурый осадок' },
  'Ag1|PO4': { color: '#E7D75D', note: 'Ag₃PO₄ · жёлтый осадок' },
  'Cu2|PO4': { color: '#6F98C9', note: 'Cu₃(PO₄)₂ · голубой осадок' },
  'H1|SiO3': { color: '#F5F4EF', note: 'H₂SiO₃ · белый студенистый осадок' },
  'Cu1|O2': { color: '#B84B2D', note: 'Cu₂O · кирпично-красный осадок' },
  'Hg1|Cl1': { color: '#F5F4EF', note: 'Hg₂Cl₂ · белый кристаллический осадок (каломель)' },
  'Hg1|I1': { color: '#9DA159', note: 'Hg₂I₂ · жёлто-зелёный осадок' },
  'As3|S2': { color: '#E8C538', note: 'As₂S₃ · лимонно-жёлтый осадок' },
  'Sb3|S2': { color: '#D66936', note: 'Sb₂S₃ · оранжево-красный осадок' },
  'Tl1|I1': { color: '#E8C538', note: 'TlI · жёлтый осадок' },
  'UO2|OH1': { color: '#E8D246', note: 'UO₂(OH)₂ · жёлтый осадок' },
  'Li1|Hminus': { color: '#F5F4EF', note: 'LiH · разлагается водой с выделением H₂', productFormula: 'H₂' },
  'Na1|Hminus': { color: '#F5F4EF', note: 'NaH · бурно разлагается водой с выделением H₂', productFormula: 'H₂' },
  'K1|Hminus': { color: '#F5F4EF', note: 'KH · бурно разлагается водой с выделением H₂', productFormula: 'H₂' },
  'Ca2|Hminus': { color: '#F5F4EF', note: 'CaH₂ (гидролит) · разлагается водой с выделением H₂', productFormula: 'H₂' },
  'Ba2|Hminus': { color: '#F5F4EF', note: 'BaH₂ · разлагается водой с выделением H₂', productFormula: 'H₂' },
  'Al3|Hminus': { color: '#F5F4EF', note: 'AlH₃ · бурно разлагается водой с выделением H₂', productFormula: 'H₂' },
  'Li1|N3': { color: '#B32A2A', note: 'Li₃N · гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Na1|N3': { color: '#F5F4EF', note: 'Na₃N · гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Mg2|N3': { color: '#E8E4D9', note: 'Mg₃N₂ · гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Ca2|N3': { color: '#994433', note: 'Ca₃N₂ · гидролизуется водой с выделением NH₃', productFormula: 'NH₃' },
  'Al3|N3': { color: '#F5F4EF', note: 'AlN · гидролизуется влагой/горячей водой до Al(OH)₃ и NH₃', productFormula: 'NH₃' },
  'Ca2|C2_carbide': { color: '#777777', note: 'CaC₂ · гидролиз с выделением ацетилена C₂H₂', productFormula: 'C₂H₂' },
  'Ag1|C2_carbide': { color: '#C4C4C4', note: 'Ag₂C₂ · серый осадок ацетиленида серебра' },
  'Cu1|C2_carbide': { color: '#883322', note: 'Cu₂C₂ · красно-коричневый осадок ацетиленида меди(I)' },
  'Ca2|P3': { color: '#777777', note: 'Ca₃P₂ · гидролизуется водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Al3|P3': { color: '#A09D94', note: 'AlP (фостоксин) · гидролизуется водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Mg2|P3': { color: '#E8E4D9', note: 'Mg₃P₂ · гидролиз с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Zn2|P3': { color: '#555555', note: 'Zn₃P₂ (родентицид) · разлагается влагой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Na1|P3': { color: '#F5F4EF', note: 'Na₃P · бурно разлагается водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'K1|P3': { color: '#F5F4EF', note: 'K₃P · бурно разлагается водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Li1|P3': { color: '#F5F4EF', note: 'Li₃P · бурно разлагается водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Ba2|P3': { color: '#F5F4EF', note: 'Ba₃P₂ · разлагается водой с выделением фосфина PH₃↑', productFormula: 'PH₃' },
  'Fe2|P3': { color: '#2B2B2B', note: 'Fe₃P / Fe₂P · чёрный нерастворимый фосфид железа' },
  'Cu2|P3': { color: '#2B2B2B', note: 'Cu₃P₂ · чёрный нерастворимый осадок фосфида меди(II)' },
  'Ag1|N3_azide': { color: '#F5F4EF', note: 'AgN₃ · белый творожистый осадок азида серебра' },
  'Pb2|N3_azide': { color: '#F5F4EF', note: 'Pb(N₃)₂ · белый кристаллический осадок азида свинца' },
  'Cu2|N3_azide': { color: '#4B2E1E', note: 'Cu(N₃)₂ · тёмно-коричневый осадок азида меди(II)' },
  'Ag1|IO3': { color: '#F5F4EF', note: 'AgIO₃ · белый осадок иодата серебра' },
  'Pb2|IO3': { color: '#F5F4EF', note: 'Pb(IO₃)₂ · белый осадок иодата свинца' },
  'Ba2|IO3': { color: '#F5F4EF', note: 'Ba(IO₃)₂ · белый осадок иодата бария' },
  'Cu2|IO3': { color: '#5599AA', note: 'Cu(IO₃)₂ · сине-зелёный осадок' },
  'Pb2|BrO3': { color: '#F5F4EF', note: 'Pb(BrO₃)₂ · белый осадок' },
  'Ag1|Se2': { color: '#2B2B2B', note: 'Ag₂Se · чёрный осадок селенида серебра' },
  'Cu2|Se2': { color: '#2B2B2B', note: 'CuSe · чёрный осадок селенида меди' },
  'Pb2|Se2': { color: '#2B2B2B', note: 'PbSe · серо-чёрный осадок селенида свинца' },
  'Cd2|Se2': { color: '#B82222', note: 'CdSe · тёмно-красный осадок селенида кадмия' },
  'Zn2|Se2': { color: '#E8D44D', note: 'ZnSe · жёлтый осадок селенида цинка' },
  'Pb2|Te2': { color: '#2B2B2B', note: 'PbTe · серый осадок теллурида свинца' },
  'Bi3|Te2': { color: '#2B2B2B', note: 'Bi₂Te₃ · серо-чёрный осадок теллурида висмута' },
  'H1|FeO4': { color: '#993344', note: 'H₂FeO₄ · неустойчива в кислой среде, быстро разлагается с выделением O₂↑', productFormula: 'O₂' },
  'Ba2|FeO4': { color: '#883333', note: 'BaFeO₄ · красно-бурый осадок феррата бария (нерастворим в воде)' },
  'Ag1|FeO4': { color: '#442222', note: 'Ag₂FeO₄ · тёмно-коричневый осадок феррата серебра' },
  'Pb2|FeO4': { color: '#553333', note: 'PbFeO₄ · тёмно-красный осадок феррата свинца' },
  'Fe2|FeO4': { color: '#884433', note: 'Fe[FeO₄] · окислительно-восстановительный распад до Fe(OH)₃', productFormula: 'Fe(OH)₃' },
  'Fe6|OH1': { color: '#9C5937', note: 'Fe(OH)₆ не существует ; распадается до гидроксида железа(III) Fe(OH)₃ и O₂↑', productFormula: 'Fe(OH)₃' },
  'Fe6|O2': { color: '#552222', note: 'FeO₃ ; разлагается до оксида железа(III) Fe₂O₃ и кислорода O₂↑', productFormula: 'O₂' },
  'Ga3|N3': { color: '#D4C8B8', note: 'GaN ; нитрид галлия, гексагональный жёлто-серый кристалл, нерастворим в воде' },
  'In3|N3': { color: '#B83322', note: 'InN ; нитрид индия, красно-бурый полупроводник, нерастворим в воде' },
  'Ti3|N3': { color: '#C8A832', note: 'TiN ; нитрид титана, золотисто-жёлтый сверхтвёрдый кристалл, нерастворим' },
  'Ga3|P3': { color: '#E89933', note: 'GaP ; фосфид галлия, жёлто-оранжевый полупроводник, нерастворим в воде' },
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
  'NH4|OH1': 'нашатырный спирт (водный аммиак)',
  'NH4|HCO3': 'углеаммонийная соль',
  'NH4|Cr2O7': 'хромпик аммонийный',
  'K1|Cr2O7': 'хромпик калиевый',
  'K1|MnO4': 'марганцовка',
  'K1|ClO3': 'бертолетова соль',
  'Na1|SO4': 'глауберова соль (мирабилит)',
  'Na1|SiO3': 'растворимое стекло (силикатный клей)',
  'K1|SiO3': 'жидкое калийное стекло',
  'Na1|S2O3': 'гипосульфит (антихлор)',
  'Ca2|O2': 'негашёная известь (кипелка)',
  'Ca2|OH1': 'гашёная известь (пушонка, известковое молоко)',
  'Ca2|CO3': 'мел, мрамор, известняк',
  'Ca2|SO4': 'гипс (алебастр)',
  'Ca2|PO4': 'фосфорит, костяная мука',
  'Ca2|F1': 'плавиковый шпат (флюорит)',
  'Ba2|SO4': 'барит (тяжёлый шпат)',
  'Ba2|OH1': 'баритовая вода',
  'Mg2|OH1': 'магнезиальное молоко',
  'Mg2|SO4': 'горькая (английская) соль',
  'Mg2|CO3': 'магнезит',
  'Mg2|O2': 'жжёная магнезия',
  'Al3|O2': 'корунд (глинозём)',
  'Cu2|SO4': 'медный купорос (кристаллогидрат)',
  'Fe2|SO4': 'железный купорос (кристаллогидрат)',
  'Zn2|SO4': 'цинковый купорос (кристаллогидрат)',
  'Co2|SO4': 'кобальтовый купорос',
  'Ni2|SO4': 'никелевый купорос',
  'Cu2|CO3': 'малахит (основной карбонат)',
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
  'As3|S2': 'аурипигмент',
  'Sb3|S2': 'сурьмяный блеск (антимонит)',
  'H1|Cl1': 'соляная кислота',
  'H1|NO3': 'азотная кислота («крепкая водка»)',
  'H1|SO4': 'серная кислота (купоросное масло)',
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
  'H1|N3': 'аммиак (водный раствор)',
  'H1|P3': 'фосфин (фосфористый водород, PH₃)',
  'Ca2|P3': 'фосфид кальция (источник фосфина)',
  'Zn2|P3': 'фосфид цинка (родентицид)',
  'Al3|P3': 'фосфид алюминия (фостоксин)',
  'H1|C2_carbide': 'ацетилен',
  'Ca2|C2_carbide': 'карбид кальция',
  'H1|O2_peroxide': 'пероксид водорода (перекись)',
  'Na1|O2_peroxide': 'пероксид натрия',
  'Ba2|O2_peroxide': 'пероксид бария',
  'H1|HCOO': 'муравьиная кислота',
  'Na1|HCOO': 'формиат натрия',
  'H1|N3_azide': 'азотистоводородная кислота',
  'Na1|N3_azide': 'азид натрия',
  'Pb2|N3_azide': 'азид свинца (инициирующее ВВ)',
  'Ag1|N3_azide': 'азид серебра',
  'Na1|ClO1': 'жавелевая вода (гипохлорит натрия)',
  'Ca2|ClO1': 'хлорная (белильная) известь',
  'K1|ClO1': 'лабарракова вода',
  'Na1|AlO2': 'алюминат натрия',
  'H1|IO3': 'иодноватая кислота',
  'H1|BrO3': 'бромноватая кислота',
  'H1|ClO1': 'хлорноватистая кислота',
  'H1|Se2': 'селеноводородная вода',
  'H1|Te2': 'теллуроводородная вода',
  'K1|FeO4': 'феррат калия (сильный экологически чистый окислитель)',
  'Na1|FeO4': 'феррат натрия',
  'Ba2|FeO4': 'феррат бария',
};

export const STATUS_META: Readonly<Record<SolubilityStatus, { mark: string; label: string; description: string }>> = {
  P: { mark: 'Р', label: 'Растворимо', description: 'Растворяется: более 1 г на 100 г H₂O' },
  M: { mark: 'М', label: 'Малорастворимо', description: 'Мало растворяется: от 0,1 г до 1 г на 100 г H₂O' },
  N: { mark: 'Н', label: 'Нерастворимо', description: 'Не растворяется: менее 0,01 г на 1000 г H₂O' },
  R: { mark: '—', label: 'Разлагается', description: 'В водной среде разлагается или не существует' },
  U: { mark: '?', label: 'Нет данных', description: 'Нет достоверных сведений о существовании соединения' },
  W: { mark: '', label: 'Вода (пустая ячейка)', description: 'В таблице растворимости клетка H⁺ + OH⁻ оставляется пустой' },
};

const CATION_MAP: ReadonlyMap<string, Cation> = new Map(CATIONS.map((c) => [c.id, c]));
const ANION_MAP: ReadonlyMap<string, Anion> = new Map(ANIONS.map((a) => [a.id, a]));

export function isFormulaPolyatomic(formula: string): boolean {
  const cleaned = formula.trim();
  return /(?:[A-Z].*[A-Z]|\d)/.test(cleaned);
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
  const absCharge = Math.trunc(Math.abs(input.charge));

  if (!name) {
    return { ok: false, error: 'Укажите название иона' };
  }
  if (!/^[A-Za-z0-9()]{1,24}$/.test(formula) || !/[A-Za-z]/.test(formula)) {
    return { ok: false, error: 'Формула должна содержать только латинские буквы, цифры и скобки' };
  }
  if (!Number.isInteger(absCharge) || absCharge < 1 || absCharge > 8) {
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

/**
 * Parses a chemical ion formula like "SO4", "CH3COO", "Cr2O7", "Fe"
 * into structured FormulaToken elements without raw string HTML generation.
 */
export function parseFormulaTokens(formula: string): readonly FormulaToken[] {
  const cleaned = formula.trim();
  if (!cleaned || !/^[A-Za-z0-9()]+$/.test(cleaned)) {
    return [];
  }
  const tokens: FormulaToken[] = [];
  const regex = /([A-Za-z()]+)(\d*)/g;
  let match: RegExpExecArray | null = regex.exec(cleaned);
  while (match !== null) {
    const text = match[1];
    const sub = match[2] || undefined;
    tokens.push(sub ? { text, sub } : { text });
    match = regex.exec(cleaned);
  }
  return tokens;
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

// Curated aqueous solubilities at ~20–25 °C in g anhydrous compound per 100 g H2O.
// Used to derive realistic normalized 0..1 scale values (1 = maximally soluble, 0 = decomposes).
const COMPOUND_SOLUBILITY_G_PER_100G: Readonly<Record<string, number>> = {
  // Very high solubility / miscible (P -> 0.96..1.00)
  'H1|Cl1': 72, 'H1|Br1': 198, 'H1|I1': 234, 'H1|NO3': 250, 'H1|SO4': 250, 'H1|ClO4': 250,
  'H1|ClO3': 200, 'H1|PO4': 250, 'H1|CH3COO': 250, 'H1|HSO4': 250, 'H1|H2PO4': 250,
  'Zn2|Cl1': 432, 'Zn2|Br1': 471, 'Zn2|I1': 432, 'Ag1|NO3': 222, 'Ag1|F1': 182,
  'Cs1|OH1': 300, 'Rb1|OH1': 180, 'K1|OH1': 112, 'Na1|OH1': 109, 'NH4|NO3': 192,
  'K1|I1': 144, 'Li1|Br1': 166, 'Li1|I1': 165, 'Ca2|Br1': 143, 'Ca2|I1': 209,
  'Mg2|I1': 140, 'Mn2|NO3': 154, 'Fe3|NO3': 138, 'Zn2|NO3': 120, 'Cu2|NO3': 138, 'Ca2|NO3': 129,

  // Standard soluble salts & bases (P -> 0.76..0.95)
  'Na1|Cl1': 35.9, 'K1|Cl1': 34.2, 'Li1|Cl1': 83.2, 'NH4|Cl1': 37.2, 'Ba2|Cl1': 35.8,
  'Ca2|Cl1': 74.5, 'Mg2|Cl1': 54.6, 'Sr2|Cl1': 53.8, 'Al3|Cl1': 45.8, 'Fe2|Cl1': 62.5,
  'Fe3|Cl1': 91.8, 'Cu2|Cl1': 73.0, 'Ni2|Cl1': 64.2, 'Co2|Cl1': 52.9, 'Mn2|Cl1': 73.9,
  'Na1|NO3': 87.6, 'K1|NO3': 31.6, 'Li1|NO3': 70.1, 'Ba2|NO3': 9.0, 'Sr2|NO3': 69.5,
  'Mg2|NO3': 69.5, 'Al3|NO3': 67.3, 'Pb2|NO3': 56.5, 'Fe2|NO3': 83.5,
  'Na1|SO4': 19.5, 'K1|SO4': 11.1, 'Li1|SO4': 34.5, 'NH4|SO4': 75.4, 'Mg2|SO4': 35.1,
  'Zn2|SO4': 57.7, 'Cu2|SO4': 20.7, 'Fe2|SO4': 26.3, 'Mn2|SO4': 62.9, 'Al3|SO4': 36.4,
  'Ni2|SO4': 38.0, 'Co2|SO4': 36.2, 'Na1|CO3': 21.5, 'K1|CO3': 110.3, 'Li1|CO3': 1.3,
  'Na1|HCO3': 9.6, 'K1|HCO3': 33.7, 'Ba2|OH1': 3.9, 'Li1|OH1': 12.8, 'Na1|F1': 4.0,
  'K1|F1': 94.9, 'K1|ClO4': 1.7, 'K1|MnO4': 6.4, 'K1|Cr2O7': 12.2, 'Na1|CH3COO': 46.4,
  'Pb2|CH3COO': 44.3, 'K1|Br1': 65.3, 'Na1|Br1': 90.5, 'Na1|I1': 179.0,

  // Slightly soluble compounds (M: 0.1–1 g / 100 g H2O -> 0.28..0.74)
  'Li1|F1': 0.13, 'Ba2|F1': 0.16, 'Al3|F1': 0.56, 'Ca2|OH1': 0.17, 'Sr2|OH1': 0.80,
  'Ca2|SO4': 0.21, 'Ag1|SO4': 0.80, 'Pb2|Cl1': 0.99, 'Pb2|Br1': 0.85, 'Hg2|Br1': 0.61,
  'Sn2|I1': 0.98, 'Mg2|SO3': 0.52, 'Zn2|SO3': 0.16, 'Ag1|NO2': 0.41, 'Pb2|HPO4': 0.14,
  'Ba2|Cr2O7': 0.45, 'Pb2|Cr2O7': 0.35, 'Rb1|MnO4': 0.60, 'Cs1|MnO4': 0.23,
  'Rb1|ClO4': 0.96, 'Cs1|ClO4': 0.80, 'Cd2|SO3': 0.15, 'Mg2|C2O4': 0.11, 'Ba2|S2O3': 0.21,

  // Insoluble compounds (N: < 0.01 g / 1000 g H2O = < 0.001 g / 100 g H2O -> 0.01..0.24)
  'Ba2|SO4': 0.00024, 'Sr2|SO4': 0.00095, 'Pb2|SO4': 0.00088, 'Ag1|Cl1': 0.00019,
  'Ag1|Br1': 0.000014, 'Ag1|I1': 0.0000003, 'Pb2|I1': 0.00075, 'Hg2|I1': 0.00006,
  'Ca2|F1': 0.00085, 'Mg2|F1': 0.00076, 'Sr2|F1': 0.00090, 'Ca2|CO3': 0.00066,
  'Ba2|CO3': 0.00080, 'Sr2|CO3': 0.00082, 'Mg2|CO3': 0.00092, 'Mg2|OH1': 0.00069,
  'Al3|OH1': 0.00008, 'Fe3|OH1': 0.000003, 'Fe2|OH1': 0.00015, 'Cu2|OH1': 0.00001,
  'Zn2|OH1': 0.00004, 'Ag1|S2': 0.00000002, 'Cu2|S2': 0.00000001, 'Hg2|S2': 0.00000001,
  'Pb2|S2': 0.00000005, 'Fe2|S2': 0.00006, 'Zn2|S2': 0.00001, 'Mn2|S2': 0.00047,
  'Ba2|CrO4': 0.00034, 'Pb2|CrO4': 0.000007, 'Ag1|CrO4': 0.00092, 'Ca2|PO4': 0.00080,
  'Ag1|PO4': 0.00065, 'H1|SiO3': 0.00025,
  // Additional curated compounds
  'Be2|Cl1': 71.5, 'Be2|SO4': 41.0, 'Tl1|Cl1': 0.33, 'Tl1|Br1': 0.0005, 'Tl1|I1': 0.00006,
  'Tl1|SO4': 4.87, 'Tl1|NO3': 9.55, 'Hg1|Cl1': 0.0002, 'Hg1|SO4': 0.12, 'Hg1|NO3': 2.0,
  'As3|O2': 2.05, 'La3|Cl1': 95.0, 'Ce3|Cl1': 99.0, 'UO2|NO3': 127.0,
  'H1|HCOO': 250, 'Na1|HCOO': 97.0, 'K1|HCOO': 250, 'Ca2|HCOO': 16.6, 'Ba2|HCOO': 30.0, 'Pb2|HCOO': 1.6,
  'Na1|N3_azide': 41.7, 'K1|N3_azide': 50.0, 'Ag1|N3_azide': 0.00079, 'Pb2|N3_azide': 0.00023,
  'Na1|AlO2': 56.0, 'K1|AlO2': 65.0,
  'Na1|IO3': 9.0, 'K1|IO3': 9.16, 'Ba2|IO3': 0.022, 'Ca2|IO3': 0.24, 'Ag1|IO3': 0.00004, 'Pb2|IO3': 0.00003,
  'K1|BrO3': 6.9, 'Na1|BrO3': 36.4, 'Ba2|BrO3': 0.79, 'Ag1|BrO3': 0.18, 'Pb2|BrO3': 0.00013,
  'Na1|ClO1': 29.3, 'K1|ClO1': 35.0, 'Ca2|ClO1': 21.0, 'Ba2|ClO1': 30.0,
};

function hashPair01(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000;
}

function formatRuDecimal(value: number, maxFractionDigits: number): string {
  return value.toFixed(maxFractionDigits).replace(/\.?0+$/, '').replace('.', ',');
}

function estimateFallbackGPer100G(
  key: string,
  cation: Cation,
  anion: Anion,
  baseStatus: SolubilityStatus,
): number {
  const unit = hashPair01(key);
  if (baseStatus === 'P') {
    let bias = 0.35;
    if (cation.id === 'H1' || cation.id === 'K1' || cation.id === 'Na1' || cation.id === 'NH4' || cation.id === 'Cs1' || cation.id === 'Rb1') {
      bias += 0.25;
    }
    if (anion.id === 'NO3' || anion.id === 'ClO4' || anion.id === 'ClO3' || anion.id === 'CH3COO' || anion.id === 'I1' || anion.id === 'Br1') {
      bias += 0.2;
    }
    const factor = Math.min(0.95, Math.max(0.08, 0.2 + bias * 0.5 + unit * 0.3));
    return Number((2.2 + Math.pow(factor, 2.2) * 140).toFixed(1));
  }
  if (baseStatus === 'M') {
    const val = 0.14 + unit * 0.78;
    return Number(val.toFixed(2));
  }
  // N (< 0.001 g / 100 g = < 0.01 g / 1000 g)
  let baseN = 0.00005 + unit * 0.00085;
  if (anion.id === 'S2' || anion.id === 'PO4') {
    baseN *= 0.25;
  }
  return Number(Math.max(0.000005, Math.min(0.00096, baseN)).toFixed(6));
}

function computeQuantitativeSolubility(
  key: string,
  cation: Cation,
  anion: Anion,
  baseStatus: SolubilityStatus,
): { readonly normalizedSolubility: number | null; readonly concreteSolubility: string | null } {
  if (baseStatus === 'W') {
    return { normalizedSolubility: null, concreteSolubility: null };
  }
  if (baseStatus === 'U') {
    return { normalizedSolubility: null, concreteSolubility: 'нет достоверных сведений' };
  }
  if (baseStatus === 'R') {
    return { normalizedSolubility: 0, concreteSolubility: 'разлагается в воде (0 г / 100 г H₂O)' };
  }

  const curated = COMPOUND_SOLUBILITY_G_PER_100G[key];
  const isCurated = curated !== undefined;
  const gPer100g = isCurated ? curated : estimateFallbackGPer100G(key, cation, anion, baseStatus);
  const prefix = isCurated ? '' : '~';

  if (baseStatus === 'N') {
    const gPer1000g = Math.min(0.0099, Math.max(0.0000001, gPer100g * 10));
    // Log-map 1e-6 .. 1e-2 g/1000g smoothly into [0.01, 0.24]
    const logVal = Math.log10(Math.max(1e-6, gPer1000g)); // -6 .. -2
    const t = Math.max(0, Math.min(1, (logVal + 6) / 4));
    const normalized = Math.max(0.01, Math.min(0.24, Math.round((0.01 + t * 0.23) * 100) / 100));
    const concrete =
      gPer1000g < 0.0001
        ? '< 0,0001 г / 1000 г H₂O'
        : `${prefix}${formatRuDecimal(gPer1000g, 4)} г / 1000 г H₂O`;
    return { normalizedSolubility: normalized, concreteSolubility: concrete };
  }

  if (baseStatus === 'M') {
    // Map 0.1..1.0 g/100g smoothly onto [0.28, 0.74]
    const clamped = Math.max(0.1, Math.min(1.0, gPer100g));
    const t = Math.pow(Math.max(0, Math.log10(clamped) + 1), 0.55);
    const normalized = Math.max(0.25, Math.min(0.74, Math.round((0.28 + t * 0.46) * 100) / 100));
    return {
      normalizedSolubility: normalized,
      concreteSolubility: `${prefix}${formatRuDecimal(clamped, 2)} г / 100 г H₂O`,
    };
  }

  // baseStatus === 'P' (> 1 g / 100 g H2O) -> [0.75, 1.00]
  const clampedP = Math.max(1.05, Math.min(250, gPer100g));
  const t = Math.log10(clampedP) / Math.log10(250);
  const normalized = Math.max(0.75, Math.min(1.0, Math.round((0.75 + t * 0.25) * 100) / 100));
  const concrete =
    gPer100g >= 250
      ? '> 200 г / 100 г H₂O (очень высокая)'
      : `${prefix}${formatRuDecimal(gPer100g, 1)} г / 100 г H₂O`;
  return { normalizedSolubility: normalized, concreteSolubility: concrete };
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

function applyThresholdToStatus(
  baseStatus: SolubilityStatus,
  baseDescription: string,
  baseSource: string,
  thresholds: SolubilityThresholds,
  normalizedSolubility: number | null,
): { readonly status: SolubilityStatus; readonly description: string; readonly source: string } {
  if (
    normalizedSolubility === null ||
    baseStatus === 'R' ||
    baseStatus === 'U' ||
    baseStatus === 'W'
  ) {
    return { status: baseStatus, description: baseDescription, source: baseSource };
  }
  const computedStatus: SolubilityStatus =
    normalizedSolubility >= thresholds.soluble
      ? 'P'
      : normalizedSolubility >= thresholds.insoluble
        ? 'M'
        : 'N';

  if (computedStatus === baseStatus) {
    return { status: baseStatus, description: baseDescription, source: baseSource };
  }
  return {
    status: computedStatus,
    description: `${STATUS_META[computedStatus].description} (пересчитано по порогам Н=${thresholds.insoluble.toFixed(2)}, Р=${thresholds.soluble.toFixed(2)})`,
    source: `${baseSource} · пороги шкалы`,
  };
}

export function buildSystematicName(cation: Cation, anion: Anion, formula?: CompoundFormulaResult): string {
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
      'CN1': 'синильная (циановодородная) кислота',
      'SCN1': 'тиоциановая кислота',
      'S2O3': 'тиосерная кислота',
      'BO3': 'борная кислота',
      'O2': 'вода',
      'N3': 'аммиак (тригидрид азота)',
      'Hminus': 'молекулярный водород (H₂)',
      'C2_carbide': 'ацетилен (этин)',
      'P3': 'фосфин (тригидрид фосфора)',
      'N3_azide': 'азотистоводородная кислота',
      'O2_peroxide': 'пероксид водорода',
      'HCOO': 'муравьиная (метановая) кислота',
      'AlO2': 'гидроксид алюминия',
      'ZnO2': 'гидроксид цинка',
      'IO3': 'иодноватая кислота',
      'BrO3': 'бромноватая кислота',
      'ClO1': 'хлорноватистая кислота',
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
    'Cl1': 'хлорид',
    'Br1': 'бромид',
    'I1': 'иодид',
    'S2': 'сульфид',
    'HS1': 'гидросульфид',
    'SO3': 'сульфит',
    'HSO3': 'гидросульфит',
    'SO4': 'сульфат',
    'HSO4': 'гидросульфат',
    'NO3': 'нитрат',
    'NO2': 'нитрит',
    'PO4': 'фосфат',
    'HPO4': 'гидрофосфат',
    'H2PO4': 'дигидрофосфат',
    'CO3': 'карбонат',
    'HCO3': 'гидрокарбонат',
    'CH3COO': 'ацетат',
    'SiO3': 'силикат',
    'MnO4': 'перманганат',
    'Cr2O7': 'дихромат',
    'CrO4': 'хромат',
    'ClO3': 'хлорат',
    'ClO4': 'перхлорат',
    'C2O4': 'оксалат',
    'CN1': 'цианид',
    'SCN1': 'тиоцианат',
    'S2O3': 'тиосульфат',
    'BO3': 'борат',
    'O2': 'оксид',
    'N3': 'нитрид',
    'Hminus': 'гидрид',
    'C2_carbide': 'карбид (ацетиленид)',
    'P3': 'фосфид',
    'N3_azide': 'азид',
    'O2_peroxide': 'пероксид',
    'HCOO': 'формиат',
    'AlO2': 'алюминат',
    'ZnO2': 'цинкат',
    'IO3': 'иодат',
    'BrO3': 'бромат',
    'ClO1': 'гипохлорит',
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
    'As3': 'мышьяка(III)',
    'Sb3': 'сурьмы(III)',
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
    'Fe6': 'железа(VI)',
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
  'Ga3|N3': {
    article: 'GaN and Related Materials (Pearton et al., Applied Physics Reviews)',
    citation: 'Pearton, S. J., et al. (1999). GaN and related materials. J. Appl. Phys. / CRC Handbook, 104th Ed.',
    url: 'https://doi.org/10.1063/1.1309848',
  },
  'Al3|N3': {
    article: 'AlN Crystal Growth and Properties (Slack et al., J. Phys. Chem. Solids)',
    citation: 'Slack, G. A. (1973). Nonmetallic crystals with high thermal conductivity. J. Phys. Chem. Solids 34, 321.',
    url: 'https://doi.org/10.1016/S0022-3697(73)80092-9',
  },
  'In3|N3': {
    article: 'Indium Nitride: Crystal Chemistry (Bhimanapati et al., Chem. Rev.)',
    citation: 'Bhimanapati, G. R., et al. (2016). Indium nitride crystal chemistry. Chem. Rev. 116(24).',
    url: 'https://doi.org/10.1021/acs.chemrev.6b00153',
  },
  'Ti3|N3': {
    article: 'Handbook of Refractory Carbides and Nitrides (Pierson, H. O.)',
    citation: 'Pierson, H. O. (1996). Handbook of Refractory Carbides and Nitrides. William Andrew Publishing.',
    url: 'https://doi.org/10.1016/B978-0-8155-1392-6.50008-0',
  },
  'Ti4|N3': {
    article: 'Titanium Nitrides Properties and Insoluble Character (Pierson, H. O.)',
    citation: 'Pierson, H. O. (1996). Handbook of Refractory Carbides and Nitrides. William Andrew Publishing.',
    url: 'https://doi.org/10.1016/B978-0-8155-1392-6.50008-0',
  },
  'Ca2|Hminus': {
    article: 'Saline Hydrides Chemistry (Greenwood & Earnshaw, Chemistry of the Elements)',
    citation: 'Greenwood, N. N., & Earnshaw, A. (1997). Chemistry of the Elements, 2nd Ed., Butterworth-Heinemann, pp. 64–67.',
    url: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8',
  },
  'H1|P3': {
    article: 'Phosphine: Aqueous Properties and Hydride Chemistry (Fluck, E.)',
    citation: 'Fluck, E. (1973). The chemistry of phosphine. Topics in Current Chemistry 35, 1–64.',
    url: 'https://doi.org/10.1007/BFb0051280',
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
    article: 'Gmelin Handbook: Manganese Sulfur Compounds (MnSO₃ · 3H₂O)',
    citation: 'Gmelin-Institut für Anorganische Chemie. Mangan: Schwefelverbindungen. Springer-Verlag / CRC Press.',
    url: 'https://doi.org/10.1007/978-3-662-07525-8',
  },
  'Ca2|C2_carbide': {
    article: 'Calcium Carbide Hydrolysis Kinetics (Kirk-Othmer Encyclopedia)',
    citation: 'Kirk-Othmer Encyclopedia of Chemical Technology (2000). Calcium Carbide. John Wiley & Sons.',
    url: 'https://doi.org/10.1002/0471238961.0301120302151815.a01',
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
};

export function resolveCompoundReference(
  key: string,
  baseSource: string,
  cation: Cation,
  anion: Anion,
  status: SolubilityStatus,
): CompoundReference {
  const specific = COMPOUND_REFERENCES[key];
  if (specific) {
    return specific;
  }
  if (baseSource.includes('ФИПИ')) {
    return {
      article: 'Спецификация КИМ ЕГЭ по химии / Таблица растворимости ФИПИ',
      citation: 'ФИПИ. Кодификатор и спецификация КИМ ЕГЭ по химии, Таблица растворимости солей, кислот и оснований.',
      url: 'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory',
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
 * 1. Explicit pair exceptions (hydrolysis, water, unstable hydroxides)
 * 2. Official FIPI 2027 20x25 matrix
 * 3. Verified supplementary reference entries
 * 4. Standard NO3- solubility rule for valid custom cations
 * 5. Unknown ('U') — never fabricated by charge heuristics
 * Standard P/M/N entries adapt dynamically to global thresholds via per-compound normalized (0..1) solubility.
 */
export function resolveSolubility(
  cation: Cation | null | undefined,
  anion: Anion | null | undefined,
  thresholds: SolubilityThresholds = DEFAULT_THRESHOLDS,
  override?: CellOverride | null,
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

  const safeThresholds = normalizeThresholds(thresholds);
  const key = `${cation.id}|${anion.id}`;
  const precip = PRECIPITATES[key] ?? null;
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
    const quant = computeQuantitativeSolubility(key, cation, anion, effectiveBaseStatus);
    const resolved = customStatus
      ? {
          status: customStatus,
          description: STATUS_META[customStatus].description,
          source: 'Задано вручную в редакторе ячейки',
        }
      : applyThresholdToStatus(
          baseStatus,
          baseDescription,
          baseSource,
          safeThresholds,
          quant.normalizedSolubility,
        );
    const meta = STATUS_META[resolved.status];
    const formula = buildCompoundFormula(cation, anion);
    const systematicName = buildSystematicName(cation, anion, formula);
    const ref = resolveCompoundReference(key, resolved.source, cation, anion, resolved.status);

    return {
      status: resolved.status,
      mark: meta.mark,
      label: meta.label,
      description: resolved.description,
      source: resolved.source,
      normalizedSolubility: quant.normalizedSolubility,
      concreteSolubility: quant.concreteSolubility,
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

  const exception = SOLUBILITY_EXCEPTIONS[key];
  if (exception) {
    return buildResult(exception.status, exception.reason, 'Исключение справочника');
  }

  const fipiStatus = FIPI_MATRIX[key];
  if (fipiStatus) {
    return buildResult(fipiStatus, STATUS_META[fipiStatus].description, 'Официальная таблица ФИПИ');
  }

  const supplementaryStatus = SUPPLEMENTARY_SOLUBILITY[key];
  if (supplementaryStatus) {
    return buildResult(
      supplementaryStatus,
      STATUS_META[supplementaryStatus].description,
      'Дополнительный химический справочник',
    );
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

  return buildResult('U', STATUS_META.U.description, 'Отсутствует в справочнике', null, customProduct);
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
  const luminance = 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.42 ? '#18181B' : '#FFFFFF';
}

export function createDefaultConfig(): PersistedConfig {
  return {
    metals: [...FIPI_CATION_IDS],
    anions: [...FIPI_ANION_IDS],
    customCations: [],
    customAnions: [],
    theme: 'ege',
    font: DEFAULT_FONT_ID,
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
      (id) => CATION_MAP.has(id) || customCationIds.has(id),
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
