/**
 * School-level appearance references. Each record names the physical form and
 * medium explicitly: a solution colour must never be shown as a precipitate
 * colour, and a hydrate colour must not be assigned to its anhydrous salt.
 * Swatches are illustrative screen colours, not measured colorimetry.
 */
export type AppearanceKind = 'solid' | 'aqueous-solution' | 'precipitate';

export interface AppearanceReference {
  readonly id: string;
  readonly formula: string;
  readonly name: string;
  readonly kind: AppearanceKind;
  readonly form: string;
  readonly appearance: string;
  readonly swatchHex: string;
  readonly note: string;
  readonly sourceTitle: string;
  readonly sourceUrl: string;
}

const EREMIN_TEXTBOOK = 'Химия. Углублённый уровень. 11 класс, В. В. Еремин и др., 2018';
const EREMIN_URL = 'https://djvu.online/file/mDsfXHC6nnM40';
const FIPI_MATERIAL = 'ФИПИ. 60 заданий по химии, задание ХИ-1-9-05, образец ответа';
const FIPI_URL = 'https://doc.fipi.ru/metodicheskaya-kopilka/zadaniya-dlya-5-9-klassov/himiya-60-zadanii.pdf#page=86';
const EGE_COLOR_REFERENCE = 'Степенин. Цвета осадков и нерастворимых веществ (учебный справочник, не официальная таблица ФИПИ)';
const EGE_COLOR_URL = 'https://stepenin.ru/storage/content/file_07d68a41.pdf#page=98';

export const APPEARANCE_REFERENCES: readonly AppearanceReference[] = [
  {
    id: 'copper-sulfate-pentahydrate',
    formula: 'CuSO4·5H2O',
    name: 'Медный купорос',
    kind: 'solid',
    form: 'Кристаллогидрат',
    appearance: 'Ярко-синие кристаллы',
    swatchHex: '#238BD0',
    note: 'Окраска связана с гидратированными ионами меди(II) в кристаллической структуре. Именно пентагидрат, а не безводный CuSO4, является обычным медным купоросом.',
    sourceTitle: EREMIN_TEXTBOOK,
    sourceUrl: EREMIN_URL,
  },
  {
    id: 'copper-sulfate-anhydrous',
    formula: 'CuSO4',
    name: 'Сульфат меди(II)',
    kind: 'solid',
    form: 'Безводный порошок',
    appearance: 'Серый порошок (в школьном описании после удаления кристаллизационной воды)',
    swatchHex: '#A8A69F',
    note: 'Не переносить на безводную соль цвет медного купороса. При поглощении воды безводный CuSO4 гидратируется и становится синим.',
    sourceTitle: EREMIN_TEXTBOOK,
    sourceUrl: EREMIN_URL,
  },
  {
    id: 'copper-ii-aqueous',
    formula: 'CuSO4(aq) / Cu2+(aq)',
    name: 'Растворы солей меди(II)',
    kind: 'aqueous-solution',
    form: 'Водный раствор',
    appearance: 'Голубой раствор',
    swatchHex: '#55A3D2',
    note: 'В методическом материале ФИПИ прямо указано: растворы, образующиеся при реакции оксида меди(II) с кислотами, имеют голубой цвет; его придают катионы Cu2+. Насыщенность оттенка зависит от концентрации и состава среды.',
    sourceTitle: FIPI_MATERIAL,
    sourceUrl: FIPI_URL,
  },
  {
    id: 'copper-hydroxide',
    formula: 'Cu(OH)2',
    name: 'Гидроксид меди(II)',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Голубой студенистый осадок',
    swatchHex: '#83C8E7',
    note: 'Это цвет твёрдой фазы Cu(OH)2, а не растворённого Cu2+ и не кристаллов CuSO4·5H2O.',
    sourceTitle: 'Фоксфорд. Учебник: «Строение и свойства соединений меди и серебра»',
    sourceUrl: 'https://foxford.ru/wiki/himiya/stroenie-i-svoystva-soedineniy-medi-i-serebra',
  },
  {
    id: 'copper-basic-carbonate',
    formula: 'Cu2(OH)2CO3',
    name: 'Основной карбонат меди(II) (малахитовая фаза)',
    kind: 'precipitate',
    form: 'Свежий осадок → состарившийся осадок',
    appearance: 'Сначала бледно-голубой, со временем зелёный',
    swatchHex: '#A9CCE0',
    note: 'Формула основного карбоната — Cu2(OH)2CO3, не CuCO3. Поэтому формула, полученная простым сочетанием Cu2+ и CO3²− в матрице, не должна подписываться как формула малахита.',
    sourceTitle: 'Фоксфорд. Учебник: «Строение и свойства соединений меди и серебра»',
    sourceUrl: 'https://foxford.ru/wiki/himiya/stroenie-i-svoystva-soedineniy-medi-i-serebra',
  },
  {
    id: 'iron-iii-hydroxide',
    formula: 'Fe(OH)3',
    name: 'Гидроксид железа(III)',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Бурый / красно-бурый осадок',
    swatchHex: '#98583D',
    note: 'Характерная школьная окраска; реальный оттенок зависит от степени гидратации и условий образования осадка.',
    sourceTitle: 'Фоксфорд. Учебник: «Строение и свойства соединений меди и серебра»',
    sourceUrl: 'https://foxford.ru/wiki/himiya/stroenie-i-svoystva-soedineniy-medi-i-serebra',
  },
  {
    id: 'iron-ii-hydroxide',
    formula: 'Fe(OH)2',
    name: 'Гидроксид железа(II)',
    kind: 'precipitate',
    form: 'Свежий осадок → продукт окисления на воздухе',
    appearance: 'Сначала белый, быстро зеленеет, затем постепенно буреет',
    swatchHex: '#F3F2EC',
    note: 'Учебник 11 класса описывает именно последовательность: свежий белый осадок быстро зеленеет (образуется зелёная ржавчина — смешанный гидроксид Fe(II)/Fe(III)), затем постепенно буреет. Цвет зависит от времени контакта с воздухом.',
    sourceTitle: EREMIN_TEXTBOOK,
    sourceUrl: EREMIN_URL,
  },
  {
    id: 'cobalt-ii-hydroxide',
    formula: 'Co(OH)2',
    name: 'Гидроксид кобальта(II)',
    kind: 'precipitate',
    form: 'Осадок; цвет зависит от температуры получения и формы',
    appearance: 'Синий при низкой температуре; розовая форма при осаждении при 55–70 °C',
    swatchHex: '#6D9FC8',
    note: 'Не обозначать его безусловно розовым: при осаждении при 55–70 °C часть Co(II) окисляется до Co(III), что связано с образованием розовой формы.',
    sourceTitle: 'WHO / IARC. Cobalt and Cobalt Compounds, Environmental Health Criteria 69',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK506968/',
  },
  {
    id: 'silver-chloride',
    formula: 'AgCl',
    name: 'Хлорид серебра',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Белый творожистый осадок',
    swatchHex: '#F3F2EC',
    note: 'Образуется при смешении растворов, содержащих Ag+ и Cl−.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'silver-bromide',
    formula: 'AgBr',
    name: 'Бромид серебра',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Светло-жёлтый (кремовый) осадок',
    swatchHex: '#E4D9B7',
    note: 'Не путать с белым AgCl и более насыщенно-жёлтым AgI.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'silver-iodide',
    formula: 'AgI',
    name: 'Иодид серебра',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Жёлтый осадок',
    swatchHex: '#E6CD43',
    note: 'Характерная качественная реакция на иодид-ионы с раствором соли серебра.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'lead-ii-iodide',
    formula: 'PbI2',
    name: 'Иодид свинца(II)',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Ярко-жёлтый осадок',
    swatchHex: '#F0CB2C',
    note: 'Окраска относится к твёрдому PbI2, выпадающему из раствора.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'copper-sulfide',
    formula: 'CuS',
    name: 'Сульфид меди(II)',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Чёрный осадок',
    swatchHex: '#292929',
    note: 'Характерная окраска сульфидов ряда тяжёлых металлов.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'silver-sulfide',
    formula: 'Ag2S',
    name: 'Сульфид серебра',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Чёрный осадок',
    swatchHex: '#292929',
    note: 'Та же чёрная окраска характерна для Ag2S в школьной качественной химии.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
  {
    id: 'lead-sulfide',
    formula: 'PbS',
    name: 'Сульфид свинца(II)',
    kind: 'precipitate',
    form: 'Осадок',
    appearance: 'Чёрный осадок',
    swatchHex: '#292929',
    note: 'Не путать с жёлтым PbI2: цвет определяется составом осадка.',
    sourceTitle: EGE_COLOR_REFERENCE,
    sourceUrl: EGE_COLOR_URL,
  },
];

export function getAppearanceReferences(): readonly AppearanceReference[] {
  return APPEARANCE_REFERENCES;
}
