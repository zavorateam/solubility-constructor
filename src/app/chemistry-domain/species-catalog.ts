export type IonCategory =
  | 'Кислоты'
  | 'Щелочные металлы'
  | 'Щелочноземельные металлы'
  | 'Аммоний'
  | 'Другие неметаллы'
  | 'Другие металлы'
  | 'Переходные металлы'
  | 'Гидроксиды'
  | 'Галогениды'
  | 'Бескислородные остатки'
  | 'Кислородсодержащие остатки'
  | 'Органические остатки'
  | 'Пользовательские';

/** Distinguishes aqueous ions from solid-state ionic units and formal oxidation-state records. */
export type IonSpeciesKind = 'aqueous-ion' | 'solid-state-ion' | 'formal-ion';
export type AqueousBehavior = 'stable' | 'hydrolyzes' | 'decomposes' | 'condition-dependent' | 'unknown';

export interface SpeciesContext {
  readonly phase: 'aqueous' | 'solid' | 'gas' | 'liquid';
  readonly medium: string;
  readonly conditions: string;
  readonly sourceUrl: string;
}

export interface Cation {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly charge: number;
  readonly oxidationState: string;
  readonly category: IonCategory;
  readonly isPolyatomic: boolean;
  readonly speciesKind?: IonSpeciesKind;
  readonly aqueousBehavior?: AqueousBehavior;
  readonly speciesContext?: SpeciesContext;
  /** When present, only these anion pairings represent supported compounds. */
  readonly allowedAnionIds?: readonly string[];
  readonly isCustom?: boolean;
}

export interface FormalOxidationState {
  readonly id: string;
  readonly symbol: string;
  readonly name: string;
  readonly oxidationState: string;
  readonly aqueousSpeciation: string;
  readonly sourceUrl: string;
}

export interface SpecialCationSpecies {
  readonly id: string;
  /** Elemental composition with charge; this is not passed to the simple-ion formula parser. */
  readonly formula: string;
  readonly displayFormula: string;
  readonly name: string;
  readonly centralElement: string;
  readonly charge: number;
  readonly centralAtomOxidationState: string;
  readonly ligandArchitecture: string;
  readonly phase: string;
  readonly medium: string;
  readonly conditions: string;
  readonly matrixEligible: false;
  readonly sourceUrl: string;
  readonly supportingSourceUrl?: string;
}

export interface SolidCompoundSpecies {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly phase: 'solid';
  readonly classification: string;
  readonly aqueousBehavior: string;
  readonly matrixEligible: false;
  readonly sourceUrl: string;
}

export interface NeutralCompoundSpecies {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly phase: 'gas' | 'liquid';
  readonly classification: 'molecular-covalent';
  readonly medium: 'water';
  readonly aqueousBehavior: string;
  readonly aqueousProducts?: string;
  readonly matrixEligible: false;
  readonly sourceUrl: string;
  readonly supportingSourceUrl?: string;
}

/** Crystalline hydration phases are reference records, never matrix ion pairs. */
export interface SolidPhaseReference {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly parentAnhydrousFormula: string;
  readonly waterOfCrystallization: number;
  readonly isAnhydrousMatrixForm: boolean;
  readonly stability: string;
  readonly sourceUrl: string;
  readonly supportingSourceUrl?: string;
}

/** Formal oxidation states are retained for reference, not as selectable aqueous cations. */
export const FORMAL_OXIDATION_STATES: readonly FormalOxidationState[] = [
  { id: 'As3', symbol: 'As', name: 'Мышьяк(III)', oxidationState: '+3', aqueousSpeciation: 'H3AsO3 is dominant below pH about 9.5; H2AsO3− becomes important above this range. No free As3+ aqua ion is represented.', sourceUrl: 'https://www.atsdr.cdc.gov/toxprofiles/tp2.pdf' },
  { id: 'Sb3', symbol: 'Sb', name: 'Сурьма(III)', oxidationState: '+3', aqueousSpeciation: 'Sb(OH)3 is the dominant neutral species over a broad pH range; Sb(OH)2+ occurs in strongly acidic solution. No generic free Sb3+ aqua ion is represented.', sourceUrl: 'https://jopss.jaea.go.jp/pdfdata/JNC-TN8400-99-011.pdf' },
  { id: 'Fe6', symbol: 'Fe', name: 'Железо(VI)', oxidationState: '+6', aqueousSpeciation: 'Fe(VI) is represented in aqueous chemistry by ferrate(VI), FeO4²−; a free Fe6+ cation is not a valid matrix species.', sourceUrl: 'https://doi.org/10.1016/S0043-1354(01)00358-X' },
];

/** Exact ligand-stabilized B/Si cations; neither is a generic simple-ion matrix row. */
export const SPECIAL_CATION_SPECIES: readonly SpecialCationSpecies[] = [
  {
    id: 'Boronium_DMAP4_3',
    formula: 'C28H40BN8^3+',
    displayFormula: '[B(DMAP)4]3+',
    name: 'Тетракис(4-диметиламинопиридин)бороний(3+)',
    centralElement: 'B',
    charge: 3,
    centralAtomOxidationState: '+3',
    ligandArchitecture: 'Четыре нейтральных лиганда 4-диметиламинопиридина (DMAP), координированных через пиридиновый атом азота',
    phase: 'Твёрдая соль, например [B(DMAP)4]Br3; катион сохраняется в растворе',
    medium: 'Вода',
    conditions: 'Для катиона 1 в статье показана устойчивость в воде при pH 1–13 в течение четырёх месяцев; данные относятся к указанной DMAP-лигандной архитектуре',
    matrixEligible: false,
    sourceUrl: 'https://pubs.rsc.org/en/content/articlehtml/2025/ra/d5ra02301g',
  },
  {
    id: 'Silylium_Mes3_1',
    formula: 'C27H33Si+',
    displayFormula: '[Mes3Si]+',
    name: 'Тримезитилсилилий',
    centralElement: 'Si',
    charge: 1,
    centralAtomOxidationState: '+4',
    ligandArchitecture: 'Три 2,4,6-триметилфенильные группы при трёхкоординированном кремнии; стабилизация слабокоординирующим карборанат-анионом',
    phase: 'Выделенная твёрдая соль [Mes3Si][HCB11Me5Br6]·C6H6',
    medium: 'Неводная среда со слабокоординирующим анионом и бензольным сольватом',
    conditions: 'Стерически экранированный трикоординированный электрофильный катион; источник подтверждает выделение карборанатной соли с бензольным сольватом. Устойчивость этого вида в воде в цитируемой работе не установлена, поэтому он не включается в водную матрицу.',
    matrixEligible: false,
    sourceUrl: 'https://doi.org/10.1126/science.1073540',
  },
  {
    id: 'Oxonium_H3O_1',
    formula: 'H3O+',
    displayFormula: 'H3O+',
    name: 'Оксоний (гидроксоний)',
    centralElement: 'O',
    charge: 1,
    centralAtomOxidationState: '-2',
    ligandArchitecture: 'Протонированная молекула воды с тремя связями O–H; в жидкой воде протон динамически гидратирован и может образовывать более крупные кластеры',
    phase: 'Водный раствор',
    medium: 'Вода и водные растворы кислот',
    conditions: 'Обычная водная кислотно-основная химия; H3O+ — удобная молекулярная запись гидратированного протона, тогда как H1 в матрице остаётся стехиометрической условностью',
    matrixEligible: false,
    sourceUrl: 'https://webbook.nist.gov/cgi/cbook.cgi?ID=C13968086&Mask=8',
    supportingSourceUrl: 'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen',
  },
];

/** Solid phases are retained independently from the aqueous ion-pair matrix. */
export const SOLID_COMPOUND_SPECIES: readonly SolidCompoundSpecies[] = [
  { id: 'CaC2', formula: 'CaC2', name: 'Карбид кальция', phase: 'solid', classification: 'Солевой ацетиленид, содержащий C2²−', aqueousBehavior: 'Гидролизуется с выделением ацетилена; это реакция, а не растворение', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/S0010-8545(03)00102-4' },
  { id: 'Ag2C2_AgClO4_hydrate', formula: 'Ag2C2·2AgClO4·2H2O', name: 'Кристаллическая ацетиленидная фаза серебра с перхлоратом', phase: 'solid', classification: 'Твёрдая структура с ацетиленидными анионами; источник не устанавливает водную растворимость Ag2C2', aqueousBehavior: 'Структурная запись твёрдой фазы; водная растворимость этим источником не подтверждена', matrixEligible: false, sourceUrl: 'https://doi.org/10.1039/A708439K' },
  { id: 'Cu2C2', formula: 'Cu2C2', name: 'Ацетиленид меди(I)', phase: 'solid', classification: 'Твёрдый ацетиленид меди(I)', aqueousBehavior: 'Кристаллическая идентификация; источник не устанавливает водную растворимость', matrixEligible: false, sourceUrl: 'https://doi.org/10.1002/chem.202101932' },
  { id: 'GaP', formula: 'GaP', name: 'Фосфид галлия', phase: 'solid', classification: 'Полупроводниковое твёрдое соединение III–V', aqueousBehavior: 'Твёрдая полупроводниковая фаза; данные о синтезе и структуре не являются данными о водной растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1149/1.2428133' },
  { id: 'InP', formula: 'InP', name: 'Фосфид индия', phase: 'solid', classification: 'Полупроводниковое твёрдое соединение III–V', aqueousBehavior: 'Твёрдая полупроводниковая фаза; данные о синтезе и структуре не являются данными о водной растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/0022-0248(83)90240-3' },
  { id: 'GaN', formula: 'GaN', name: 'Нитрид галлия', phase: 'solid', classification: 'Полупроводниковое твёрдое соединение III–V', aqueousBehavior: 'Кристаллическая твёрдая фаза; структурный источник не устанавливает водную растворимость', matrixEligible: false, sourceUrl: 'https://doi.org/10.1063/1.120818' },
  { id: 'AlN', formula: 'AlN', name: 'Нитрид алюминия', phase: 'solid', classification: 'Твёрдый нитрид с кристаллической структурой', aqueousBehavior: 'Твёрдая фаза; гидролизные сведения относятся к отдельному поведению вещества в воде', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/0022-3697(73)90092-9' },
  { id: 'TiN', formula: 'TiN', name: 'Нитрид титана', phase: 'solid', classification: 'Тугоплавкий нитрид переходного металла', aqueousBehavior: 'Твёрдая тугоплавкая фаза; структурный справочник не является измерением водной растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-8155-1392-6.50008-0' },
  { id: 'Li3N', formula: 'Li3N', name: 'Нитрид лития', phase: 'solid', classification: 'Ионный нитрид щелочного металла', aqueousBehavior: 'Гидролизуется с образованием аммиака; классификация относится к реакции твёрдой фазы с водой', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50017-0' },
  { id: 'Na3N', formula: 'Na3N', name: 'Нитрид натрия', phase: 'solid', classification: 'Ионный нитрид щелочного металла', aqueousBehavior: 'Гидролизуется с образованием аммиака; классификация относится к реакции твёрдой фазы с водой', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50017-0' },
  { id: 'Mg3N2', formula: 'Mg3N2', name: 'Нитрид магния', phase: 'solid', classification: 'Ионный нитрид щёлочноземельного металла', aqueousBehavior: 'Гидролизуется с образованием аммиака; классификация относится к реакции твёрдой фазы с водой', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50017-0' },
  { id: 'Ca3N2', formula: 'Ca3N2', name: 'Нитрид кальция', phase: 'solid', classification: 'Ионный нитрид щёлочноземельного металла', aqueousBehavior: 'Гидролизуется с образованием аммиака; классификация относится к реакции твёрдой фазы с водой', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50017-0' },
  { id: 'LiH', formula: 'LiH', name: 'Гидрид лития', phase: 'solid', classification: 'Солевой гидрид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием H₂; это реакция твёрдой фазы, а не растворение свободного H⁻', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'NaH', formula: 'NaH', name: 'Гидрид натрия', phase: 'solid', classification: 'Солевой гидрид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием H₂; это реакция твёрдой фазы, а не растворение свободного H⁻', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'KH', formula: 'KH', name: 'Гидрид калия', phase: 'solid', classification: 'Солевой гидрид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием H₂; это реакция твёрдой фазы, а не растворение свободного H⁻', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'CaH2', formula: 'CaH2', name: 'Гидрид кальция', phase: 'solid', classification: 'Солевой гидрид щёлочноземельного металла', aqueousBehavior: 'Реагирует с водой с образованием H₂; это реакция твёрдой фазы, а не растворение свободного H⁻', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'BaH2', formula: 'BaH2', name: 'Гидрид бария', phase: 'solid', classification: 'Солевой гидрид щёлочноземельного металла', aqueousBehavior: 'Реагирует с водой с образованием H₂; это реакция твёрдой фазы, а не растворение свободного H⁻', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'AlH3', formula: 'AlH3', name: 'Алан', phase: 'solid', classification: 'Ковалентный/полимерный гидрид алюминия', aqueousBehavior: 'Реагирует с водой; поведение зависит от формы и условий', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/B978-0-7506-3365-9.50010-8' },
  { id: 'Li3P', formula: 'Li3P', name: 'Фосфид лития', phase: 'solid', classification: 'Фосфид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Na3P', formula: 'Na3P', name: 'Фосфид натрия', phase: 'solid', classification: 'Фосфид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'K3P', formula: 'K3P', name: 'Фосфид калия', phase: 'solid', classification: 'Фосфид щелочного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Ba3P2', formula: 'Ba3P2', name: 'Фосфид бария', phase: 'solid', classification: 'Фосфид щёлочноземельного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Ca3P2', formula: 'Ca3P2', name: 'Фосфид кальция', phase: 'solid', classification: 'Фосфид щёлочноземельного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Mg3P2', formula: 'Mg3P2', name: 'Фосфид магния', phase: 'solid', classification: 'Фосфид щёлочноземельного металла', aqueousBehavior: 'Реагирует с водой с образованием PH3; реакция твёрдой фазы не является измерением растворимости', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'AlP', formula: 'AlP', name: 'Фосфид алюминия', phase: 'solid', classification: 'Полупроводниковое твёрдое соединение III–V', aqueousBehavior: 'Гидролизуется влагой с образованием PH3; поведение зависит от условий', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Zn3P2', formula: 'Zn3P2', name: 'Фосфид цинка', phase: 'solid', classification: 'Фосфид переходного металла', aqueousBehavior: 'Реагирует с влагой с образованием PH3; это реакция твёрдой фазы', matrixEligible: false, sourceUrl: 'https://doi.org/10.1201/b12961' },
  { id: 'Al4C3', formula: 'Al4C3', name: 'Карбид алюминия', phase: 'solid', classification: 'Солевой метанид, содержащий формальный C4−', aqueousBehavior: 'Гидролизуется с образованием CH4 и Al(OH)3', matrixEligible: false, sourceUrl: 'https://doi.org/10.1177/0021998317752504' },
  { id: 'SiC', formula: 'SiC', name: 'Карбид кремния', phase: 'solid', classification: 'Ковалентный сетчатый карбид', aqueousBehavior: 'Не является парой Si4+ + C2²−; в матрице простых водных ионов не моделируется', matrixEligible: false, sourceUrl: 'https://journals.iucr.org/j/issues/2013/01/00/kk5117/index.html' },
  { id: 'B4C', formula: 'B4C', name: 'Карбид бора', phase: 'solid', classification: 'Ковалентный сетчатый карбид', aqueousBehavior: 'Не является парой B3+ + C2²−; в матрице простых водных ионов не моделируется', matrixEligible: false, sourceUrl: 'https://doi.org/10.1016/j.jeurceramsoc.2024.117075' },
  { id: 'TiC', formula: 'TiC', name: 'Карбид титана', phase: 'solid', classification: 'Металлический/интерстициальный карбид', aqueousBehavior: 'Не описывается как соль с C2²−; в матрице простых водных ионов не моделируется', matrixEligible: false, sourceUrl: 'https://doi.org/10.1070/RC2002v071n06ABEH000721' },
  { id: 'WC', formula: 'WC', name: 'Карбид вольфрама', phase: 'solid', classification: 'Металлический/интерстициальный карбид', aqueousBehavior: 'Не описывается как соль с C2²−; в матрице простых водных ионов не моделируется', matrixEligible: false, sourceUrl: 'https://doi.org/10.1070/RC2006v075n07ABEH003606' },
  { id: 'PH4Cl', formula: 'PH4Cl', name: 'Хлорид фосфония', phase: 'solid', classification: 'Фосфониевая соль', aqueousBehavior: 'Разлагается в воде с выделением PH3', matrixEligible: false, sourceUrl: 'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen' },
  { id: 'PH4I', formula: 'PH4I', name: 'Иодид фосфония', phase: 'solid', classification: 'Фосфониевая соль', aqueousBehavior: 'Разлагается в воде с выделением PH3', matrixEligible: false, sourceUrl: 'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen' },
  { id: 'As2S3', formula: 'As2S3', name: 'Аурипигмент', phase: 'solid', classification: 'Минеральный сульфид мышьяка(III); не модель свободного As3+ в воде', aqueousBehavior: 'Существует как самостоятельная твёрдая минеральная фаза', matrixEligible: false, sourceUrl: 'https://handbookofmineralogy.org/pdfs/orpiment.pdf' },
  { id: 'Sb2S3', formula: 'Sb2S3', name: 'Стибнит (антимонит)', phase: 'solid', classification: 'Минеральный сульфид сурьмы(III); не модель свободного Sb3+ в воде', aqueousBehavior: 'Существует как самостоятельная твёрдая минеральная фаза', matrixEligible: false, sourceUrl: 'https://handbookofmineralogy.org/pdfs/stibnite.pdf' },
];

/** Neutral covalent molecules must not be synthesized by pairing fictional B3+/Si4+ ions. */
export const NEUTRAL_COMPOUND_SPECIES: readonly NeutralCompoundSpecies[] = [
  { id: 'PH3', formula: 'PH3', name: 'Фосфин (фосфан)', phase: 'gas', classification: 'molecular-covalent', medium: 'water', aqueousBehavior: 'Слабо растворим в воде; нейтральная молекула, продукт протонирования фосфида', matrixEligible: false, sourceUrl: 'https://inchem.org/documents/ehc/ehc/ehc73.htm', supportingSourceUrl: 'https://doi.org/10.1007/BFb0051357' },
  { id: 'BCl3', formula: 'BCl3', name: 'Трихлорид бора', phase: 'gas', classification: 'molecular-covalent', medium: 'water', aqueousBehavior: 'Реагирует с водой; гидролизуется с образованием борной кислоты и HCl', aqueousProducts: 'B(OH)3 + HCl', matrixEligible: false, sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/Boron-trichloride' },
  { id: 'SiCl4', formula: 'SiCl4', name: 'Тетрахлорид кремния', phase: 'liquid', classification: 'molecular-covalent', medium: 'water', aqueousBehavior: 'Реагирует с водой с выделением тепла; образуются кремниевая кислота/гидратированный SiO2 и HCl', aqueousProducts: 'Si(OH)4 / SiO2·nH2O + HCl', matrixEligible: false, sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/Silicon-tetrachloride' },
];

/** Explicit hydrate/anhydrous phase distinctions; no phase is synthesized from the matrix formula. */
export const SOLID_PHASE_REFERENCES: readonly SolidPhaseReference[] = [
  {
    id: 'thenardite',
    formula: 'Na2SO4',
    name: 'Тенардит (безводный сульфат натрия)',
    parentAnhydrousFormula: 'Na2SO4',
    waterOfCrystallization: 0,
    isAnhydrousMatrixForm: true,
    stability: 'Безводная минеральная фаза. Это не декагидрат мирабилит; образование твёрдых фаз в системе Na2SO4–H2O зависит от температуры и относительной влажности.',
    sourceUrl: 'https://pubs.usgs.gov/wri/1990/4070/report.pdf#page=39',
    supportingSourceUrl: 'https://doi.org/10.1016/S0008-8846(00)00381-1',
  },
  {
    id: 'mirabilite',
    formula: 'Na2SO4·10H2O',
    name: 'Мирабилит (декагидрат сульфата натрия)',
    parentAnhydrousFormula: 'Na2SO4',
    waterOfCrystallization: 10,
    isAnhydrousMatrixForm: false,
    stability: 'Отдельная кристаллическая гидратная фаза; не является формулой безводной соли Na2SO4. Дегидратация и кристаллизация зависят от температуры и влажности.',
    sourceUrl: 'https://pubs.usgs.gov/wri/1990/4070/report.pdf#page=39',
    supportingSourceUrl: 'https://doi.org/10.1016/S0008-8846(00)00381-1',
  },
  {
    id: 'anhydrite',
    formula: 'CaSO4',
    name: 'Ангидрит (безводный сульфат кальция)',
    parentAnhydrousFormula: 'CaSO4',
    waterOfCrystallization: 0,
    isAnhydrousMatrixForm: true,
    stability: 'Отдельная безводная кристаллическая фаза; область устойчивости зависит от температуры и активности воды. Не смешивать с гипсом или полугидратом.',
    sourceUrl: 'https://pubs.usgs.gov/bul/1794/report.pdf#page=120',
  },
  {
    id: 'bassanite',
    formula: 'CaSO4·0.5H2O',
    name: 'Бассанит (полугидрат сульфата кальция)',
    parentAnhydrousFormula: 'CaSO4',
    waterOfCrystallization: 0.5,
    isAnhydrousMatrixForm: false,
    stability: 'Полугидрат; метастабильная фаза в водной системе. Не является ни безводным ангидритом, ни дигидратом гипсом.',
    sourceUrl: 'https://pubs.usgs.gov/bul/1794/report.pdf#page=120',
  },
  {
    id: 'gypsum',
    formula: 'CaSO4·2H2O',
    name: 'Гипс (дигидрат сульфата кальция)',
    parentAnhydrousFormula: 'CaSO4',
    waterOfCrystallization: 2,
    isAnhydrousMatrixForm: false,
    stability: 'Дигидрат; стабильная фаза в системе CaSO4–H2O при условиях, рассмотренных в справочнике USGS.',
    sourceUrl: 'https://pubs.usgs.gov/bul/1794/report.pdf#page=120',
  },
];

export interface CationCatalog {
  readonly matrixCations: readonly Cation[];
  readonly specialCations: readonly SpecialCationSpecies[];
  readonly formalOxidationStates: readonly FormalOxidationState[];
  readonly solidCompounds: readonly SolidCompoundSpecies[];
  readonly neutralCompounds: readonly NeutralCompoundSpecies[];
  readonly solidPhaseReferences: readonly SolidPhaseReference[];
}

export type ChemistryCatalog = CationCatalog;

export function getSpecialCationSpecies(): readonly SpecialCationSpecies[];
export function getSpecialCationSpecies(id: string): SpecialCationSpecies | undefined;
export function getSpecialCationSpecies(id?: string): readonly SpecialCationSpecies[] | SpecialCationSpecies | undefined {
  return id === undefined ? SPECIAL_CATION_SPECIES : SPECIAL_CATION_SPECIES.find((species) => species.id === id);
}

export function getSolidCompoundSpecies(): readonly SolidCompoundSpecies[];
export function getSolidCompoundSpecies(id: string): SolidCompoundSpecies | undefined;
export function getSolidCompoundSpecies(id?: string): readonly SolidCompoundSpecies[] | SolidCompoundSpecies | undefined {
  return id === undefined ? SOLID_COMPOUND_SPECIES : SOLID_COMPOUND_SPECIES.find((species) => species.id === id);
}

export function getNeutralCompoundSpecies(): readonly NeutralCompoundSpecies[];
export function getNeutralCompoundSpecies(id: string): NeutralCompoundSpecies | undefined;
export function getNeutralCompoundSpecies(id?: string): readonly NeutralCompoundSpecies[] | NeutralCompoundSpecies | undefined {
  return id === undefined ? NEUTRAL_COMPOUND_SPECIES : NEUTRAL_COMPOUND_SPECIES.find((species) => species.id === id);
}

export function getSolidPhaseReferences(): readonly SolidPhaseReference[];
export function getSolidPhaseReferences(id: string): SolidPhaseReference | undefined;
export function getSolidPhaseReferences(id?: string): readonly SolidPhaseReference[] | SolidPhaseReference | undefined {
  return id === undefined ? SOLID_PHASE_REFERENCES : SOLID_PHASE_REFERENCES.find((phase) => phase.id === id);
}
