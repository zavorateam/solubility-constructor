import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_RULES,
  ACTIVITY_SERIES,
  ANIONS,
  buildActivityIntervalLanes,
  buildCompoundFormula,
  CATIONS,
  COMPOUND_REFERENCES,
  contrastInkForHex,
  createDefaultConfig,
  FORMAL_OXIDATION_STATES,
  FIPI_ANION_IDS,
  FIPI_CATION_IDS,
  FIPI_2027_MATRIX_PROVENANCE,
  getCationCatalog,
  gcd,
  getAnionById,
  getCationById,
  getTrivialNameReferences,
  getMaxRuleLevel,
  PERSISTED_ANION_IDS,
  PRECIPITATES,
  getNeutralCompoundSpecies,
  getSolidCompoundSpecies,
  getSolidPhaseReferences,
  parseFormulaTokens,
  resolveCompoundReference,
  resolveSolubility,
  SOLUTION_APPEARANCES,
  sanitizePersistedConfig,
  NEUTRAL_COMPOUND_SPECIES,
  SPECIAL_CATION_SPECIES,
  SOLID_COMPOUND_SPECIES,
  SOLID_PHASE_REFERENCES,
  TRIVIAL_NAMES,
  validateCustomIon,
  type Anion,
  type Cation,
} from './chemistry';
import { APPEARANCE_REFERENCES } from './chemistry-domain/appearance-catalog';

describe('Chemistry Engine — Formula Generation & Stoichiometry', () => {
  it('computes GCD accurately including boundary values', () => {
    expect(gcd(3, 2)).toBe(1);
    expect(gcd(2, 2)).toBe(2);
    expect(gcd(4, 2)).toBe(2);
    expect(gcd(-2, 3)).toBe(1);
    expect(gcd(0, 0)).toBe(0);
  });

  it('generates all five mandatory reference formulas accurately', () => {
    const fe3 = getCationById('Fe3');
    const so4 = getAnionById('SO4');
    expect(buildCompoundFormula(fe3, so4).plainText).toBe('Fe₂(SO₄)₃');

    const ca2 = getCationById('Ca2');
    const cl1 = getAnionById('Cl1');
    expect(buildCompoundFormula(ca2, cl1).plainText).toBe('CaCl₂');

    const al3 = getCationById('Al3');
    const oh1 = getAnionById('OH1');
    expect(buildCompoundFormula(al3, oh1).plainText).toBe('Al(OH)₃');

    const na1 = getCationById('Na1');
    expect(buildCompoundFormula(na1, so4).plainText).toBe('Na₂SO₄');

    const mg2 = getCationById('Mg2');
    const co3 = getAnionById('CO3');
    expect(buildCompoundFormula(mg2, co3).plainText).toBe('MgCO₃');
  });

  it('handles polyatomic cations, preserved internal subscripts, and simplified ratios', () => {
    const nh4 = getCationById('NH4');
    const so4 = getAnionById('SO4');
    const po4 = getAnionById('PO4');
    const no3 = getAnionById('NO3');
    const pb4 = getCationById('Pb4');
    const cr2o7 = getAnionById('Cr2O7');

    expect(buildCompoundFormula(nh4, so4).plainText).toBe('(NH₄)₂SO₄');
    expect(buildCompoundFormula(nh4, po4).plainText).toBe('(NH₄)₃PO₄');
    expect(buildCompoundFormula(nh4, no3).plainText).toBe('NH₄NO₃');
    expect(buildCompoundFormula(pb4, so4).plainText).toBe('Pb(SO₄)₂');
    expect(buildCompoundFormula(getCationById('Fe3'), cr2o7).plainText).toBe('Fe₂(Cr₂O₇)₃');
  });

  it('produces structured tokens suitable for HTML <sub> rendering without HTML strings', () => {
    const fe3 = getCationById('Fe3');
    const so4 = getAnionById('SO4');
    const res = buildCompoundFormula(fe3, so4);

    expect(res.isValid).toBe(true);
    expect(res.gcdValue).toBe(1);
    expect(res.cationCount).toBe(2);
    expect(res.anionCount).toBe(3);
    expect(res.tokens).toEqual([
      { text: 'Fe', sub: '2' },
      { text: '(' },
      { text: 'SO', sub: '4' },
      { text: ')', sub: '3' },
    ]);
  });

  it('formats acids and water properly when cation is H+', () => {
    const h1 = getCationById('H1');
    expect(buildCompoundFormula(h1, getAnionById('OH1')).plainText).toBe('H₂O');
    expect(buildCompoundFormula(h1, getAnionById('SO4')).plainText).toBe('H₂SO₄');
    expect(buildCompoundFormula(h1, getAnionById('HSO4')).plainText).toBe('H₂SO₄');
    expect(buildCompoundFormula(h1, getAnionById('HPO4')).plainText).toBe('H₃PO₄');
    expect(buildCompoundFormula(h1, getAnionById('H2PO4')).plainText).toBe('H₃PO₄');
    expect(buildCompoundFormula(h1, getAnionById('CH3COO')).plainText).toBe('CH₃COOH');
  });

  it('safely handles invalid or missing inputs without throwing', () => {
    expect(buildCompoundFormula(null, getAnionById('Cl1')).isValid).toBe(false);
    expect(buildCompoundFormula(getCationById('Na1'), null).isValid).toBe(false);

    const badCation: Cation = {
      id: 'Bad1',
      symbol: 'X',
      name: 'Invalid',
      charge: 0,
      oxidationState: '0',
      category: 'Другие металлы',
      isPolyatomic: false,
    };
    const badAnion: Anion = {
      id: 'Bad2',
      formula: '<script>',
      name: 'Unsafe',
      charge: 1,
      category: 'Галогениды',
      isPolyatomic: false,
    };
    expect(buildCompoundFormula(badCation, getAnionById('Cl1')).isValid).toBe(false);
    expect(buildCompoundFormula(getCationById('Na1'), badAnion).isValid).toBe(false);
    expect(parseFormulaTokens('<img onerror=alert(1)>')).toEqual([]);
  });
});

describe('Accessibility — WCAG text contrast selection', () => {
  it('chooses the darker or lighter ink with the higher WCAG contrast ratio', () => {
    const linearize = (value: number): number => {
      const normalized = value / 255;
      return normalized <= 0.04045
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (hex: string): number => {
      const channels = [1, 3, 5].map((index) =>
        linearize(Number.parseInt(hex.slice(index, index + 2), 16)),
      );
      return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
    };
    const ratio = (first: number, second: number): number =>
      (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);

    for (const background of [
      '#999999',
      '#8888FF',
      '#00AACC',
      '#777777',
      '#F5F4EF',
      '#E6CF3E',
      '#2B2B2B',
      '#FFFFFF',
      '#000000',
    ]) {
      const ink = contrastInkForHex(background);
      expect(['#18181B', '#000000', '#FFFFFF']).toContain(ink);
      expect(ratio(luminance(background), luminance(ink))).toBeGreaterThanOrEqual(4.5);
    }

    expect(contrastInkForHex('#999999')).toBe('#18181B');
    expect(contrastInkForHex('#8888FF')).toBe('#18181B');
    expect(contrastInkForHex('#00AACC')).toBe('#18181B');
    expect(contrastInkForHex('#777777')).toBe('#000000');
    expect(contrastInkForHex('#2B2B2B')).toBe('#FFFFFF');
  });
});

describe('Chemistry Engine — Oxidation States & Catalog Integrity', () => {
  it('maintains distinct IDs and properties for multiple oxidation states of the same element', () => {
    const fe2 = getCationById('Fe2');
    const fe3 = getCationById('Fe3');
    expect(fe2).not.toBeNull();
    expect(fe3).not.toBeNull();
    expect(fe2?.id).not.toBe(fe3?.id);
    expect(fe2?.symbol).toBe('Fe');
    expect(fe3?.symbol).toBe('Fe');
    expect(fe2?.charge).toBe(2);
    expect(fe3?.charge).toBe(3);

    const cl1 = getAnionById('Cl1');
    const so4 = getAnionById('SO4');
    expect(buildCompoundFormula(fe2, cl1).plainText).toBe('FeCl₂');
    expect(buildCompoundFormula(fe3, cl1).plainText).toBe('FeCl₃');
    expect(buildCompoundFormula(fe2, so4).plainText).toBe('FeSO₄');
    expect(buildCompoundFormula(fe3, so4).plainText).toBe('Fe₂(SO₄)₃');
  });

  it('has strictly unique IDs across all cations and anions', () => {
    const cationIds = new Set(CATIONS.map((c) => c.id));
    const anionIds = new Set(ANIONS.map((a) => a.id));
    expect(cationIds.size).toBe(CATIONS.length);
    expect(anionIds.size).toBe(ANIONS.length);
  });
});

describe('Chemistry Engine — Solubility Resolution & Activity Intervals', () => {
  it('resolves all solubility categories accurately and leaves water cell mark empty', () => {
    expect(resolveSolubility(getCationById('Na1'), getAnionById('Cl1')).status).toBe('P');
    expect(resolveSolubility(getCationById('Ca2'), getAnionById('SO4')).status).toBe('M');
    expect(resolveSolubility(getCationById('Ba2'), getAnionById('SO4')).status).toBe('N');
    expect(resolveSolubility(getCationById('Al3'), getAnionById('S2')).status).toBe('R');
    expect(resolveSolubility(getCationById('Cr3'), getAnionById('I1')).status).toBe('P');

    const water = resolveSolubility(getCationById('H1'), getAnionById('OH1'));
    expect(water.status).toBe('W');
    expect(water.mark).toBe('');
  });

  it('uses the official FIPI 2027 values ahead of overlapping local exceptions', () => {
    const tinNitrate = resolveSolubility(getCationById('Sn2'), getAnionById('NO3'));
    expect(tinNitrate.status).toBe('P');
    expect(tinNitrate.source).toBe('Официальная таблица ФИПИ');
    expect(resolveSolubility(getCationById('Cu2'), getAnionById('CO3')).status).toBe('R');
  });

  it('describes an official FIPI dash without assuming hydrolysis or decomposition', () => {
    const aluminiumSulfide = resolveSolubility(getCationById('Al3'), getAnionById('S2'));

    expect(aluminiumSulfide.status).toBe('R');
    expect(aluminiumSulfide.source).toBe('Официальная таблица ФИПИ');
    expect(aluminiumSulfide.referenceArticle).toContain('Демонстрационный вариант ЕГЭ по химии 2027 — таблица растворимости');
    expect(aluminiumSulfide.referenceArticle).toContain('прочерк: не выделяется из водного раствора / не существует');
    expect(aluminiumSulfide.referenceArticle).not.toMatch(/гидролиз|разложение/i);
    expect(aluminiumSulfide.referenceCitation).toBe(
      'ФИПИ. Химия. Демонстрационный вариант ЕГЭ 2027. Таблица растворимости, с. 3.',
    );
  });

  it('uses FIPI for grid pairs and explicit exceptions outside the grid; distinguishes U from N', () => {
    const ag1 = getCationById('Ag1');
    const oh1 = getAnionById('OH1');
    const agOh = resolveSolubility(ag1, oh1);
    expect(agOh.status).toBe('R');
    expect(agOh.source).toBe('Официальная таблица ФИПИ');

    const fe2 = getCationById('Fe2');
    const fe3 = getCationById('Fe3');
    const co3 = getAnionById('CO3');
    expect(resolveSolubility(fe2, co3).status).toBe('N');
    expect(resolveSolubility(fe3, co3).status).toBe('R');

    const au3 = getCationById('Au3');
    const unknownPair = resolveSolubility(au3, getAnionById('SiO3'));
    expect(unknownPair.status).toBe('U');
    expect(unknownPair.mark).toBe('?');
    expect(unknownPair.status).not.toBe('N');
  });

  it('covers complete default FIPI dimensions (20x25)', () => {
    expect(FIPI_CATION_IDS.length).toBe(20);
    expect(FIPI_ANION_IDS.length).toBe(25);
  });

  it('matches all 500 cells of the official FIPI 2027 demonstration matrix', () => {
    // Source: https://doc.fipi.ru/ege/demoversii-specifikacii-kodifikatory/2027/hi_11_2027.zip
    // ZIP SHA-256: 654ab244dbd5476955187d00d0cffc3ef4786e21ffc156282ae06050cbb0b2f0
    // Archive Last-Modified: 2026-12-10. Official FIPI demo PDF, p. 3, 25 x 20 table.
    // Official marks: Р/P -> P; М/M -> M; Н/H -> N; dash -> R; the sole blank H+ x OH- cell -> W.
    const officialRows: readonly (readonly [string, string])[] = [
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

    expect(officialRows.map(([anionId]) => anionId)).toEqual(FIPI_ANION_IDS);
    for (const [anionId, row] of officialRows) {
      expect(row).toHaveLength(FIPI_CATION_IDS.length);
      FIPI_CATION_IDS.forEach((cationId, index) => {
        const result = resolveSolubility(getCationById(cationId), getAnionById(anionId));
        expect(result.status, `${cationId}|${anionId}`).toBe(row[index]);
        expect(result.source, `${cationId}|${anionId} source`).toBe('Официальная таблица ФИПИ');
      });
    }
    expect(officialRows.reduce((count, [, row]) => count + row.length, 0)).toBe(500);
    expect(officialRows[0][1][0]).toBe('W');
    expect(officialRows.flatMap(([, row]) => [...row]).filter((status) => status === 'W')).toHaveLength(1);
  });

  it('exposes the FIPI 2027 matrix provenance for all 500 cells', () => {
    expect(FIPI_2027_MATRIX_PROVENANCE.cells).toBe(500);
    expect(FIPI_2027_MATRIX_PROVENANCE.source).toContain('2027');
    expect(FIPI_2027_MATRIX_PROVENANCE.archiveUrl).toContain('hi_11_2027.zip');
    expect(FIPI_2027_MATRIX_PROVENANCE.crossCheck).toContain('Alice AI');

    const cells = FIPI_CATION_IDS.flatMap((cationId) =>
      FIPI_ANION_IDS.map((anionId) => `${cationId}|${anionId}`),
    );
    expect(cells).toHaveLength(500);
    for (const cationId of FIPI_CATION_IDS) {
      for (const anionId of FIPI_ANION_IDS) {
        const result = resolveSolubility(getCationById(cationId), getAnionById(anionId));
        expect(result.source, `${cationId}|${anionId}`).toBe('Официальная таблица ФИПИ');
      }
    }

    expect(resolveSolubility(getCationById('Cu2'), getAnionById('CO3')).status).toBe('R');
    expect(resolveSolubility(getCationById('Sn2'), getAnionById('NO3')).status).toBe('P');
    expect(resolveSolubility(getCationById('Pb2'), getAnionById('HPO4')).status).toBe('N');
    expect(resolveSolubility(getCationById('Fe3'), getAnionById('CrO4')).status).toBe('P');
  });

  it('computes contiguous non-overlapping interval lanes across the electrochemical series', () => {
    const lanes = buildActivityIntervalLanes(ACTIVITY_SERIES, ACTIVITY_RULES);
    expect(lanes.length).toBe(3);

    const acidLane = lanes.find((l) => l.group === 'acid');
    expect(acidLane?.spans.length).toBe(1);
    // Li (col 1) through Pb (col 19 -> end 20), ending right before H₂ (col 20)
    expect(acidLane?.spans[0].startCol).toBe(1);
    expect(acidLane?.spans[0].endCol).toBe(20);

    const electrolysisLane = lanes.find((l) => l.group === 'electrolysis');
    expect(electrolysisLane?.spans.length).toBe(3);
  });
});

describe('Security — Untrusted Storage Sanitization', () => {
  it('sanitizes full configuration including custom ions, thresholds, theme, font, paper, and rules', () => {
    const clean = sanitizePersistedConfig({
      metals: ['Fe2', 'Fe2', 'Fe3', 'xc_vo2', 'INVALID_ID', '__proto__'],
      anions: ['SO4', 'SO4', 'Cl1', 123],
      customCations: [
        { id: 'xc_vo2', symbol: 'VO', name: 'Ванадил', charge: 2 },
        { id: 'bad_id', symbol: 'X', name: 'Bad', charge: 1 },
      ],
      theme: 'dark',
      font: 'Georgia',
      paperSize: 'A3',
      orientation: 'portrait',
      densityMode: 'compact',
      threshold: { insoluble: 0.9, soluble: 0.1 },
      statusBackgrounds: { P: '#112233', M: 'bad-color' },
      showFormulas: false,
      showSolubilityColors: false,
      showPrecipitateColors: 'yes',
      showActivityIntervals: false,
      activity: ['Li', 'Na', 'BAD', 'Li'],
      activityRules: [
        {
          id: 'r1',
          group: 'custom',
          label: 'Тест',
          shortLabel: 'Т',
          members: ['Li', 'NOPE'],
          color: '#123456',
          note: 'Примечание',
        },
      ],
      cellOverrides: {
        'Fe3|OH1': { color: '#abcdef', product: 'Fe2O3', conditions: 'при прокаливании' },
        'bad_key': { color: '#111111' },
        'Na1|Cl1': { color: 'not-hex', product: '   ', conditions: '' },
      },
    });

    expect(clean.metals).toEqual(['Fe2', 'Fe3', 'xc_vo2']);
    expect(clean.anions).toEqual(['SO4', 'Cl1']);
    expect(clean.customCations.length).toBe(1);
    expect(clean.theme).toBe('dark');
    expect(clean.font).toBe('Georgia');
    expect(clean.paperSize).toBe('A3');
    expect(clean.orientation).toBe('portrait');
    expect(clean.densityMode).toBe('compact');
    expect(clean.threshold.soluble - clean.threshold.insoluble).toBeGreaterThanOrEqual(0.02);
    expect(clean.statusBackgrounds.P).toBe('#112233');
    expect(clean.statusBackgrounds.M).toBe('#FEF6DF');
    expect(clean.showFormulas).toBe(false);
    expect(clean.showSolubilityColors).toBe(false);
    expect(clean.showPrecipitateColors).toBe(true);
    expect(clean.showActivityIntervals).toBe(false);
    expect(clean.activity).toEqual(['Li', 'Na']);
    expect(clean.activityRules[0]?.members).toEqual(['Li']);
    expect(clean.cellOverrides).toEqual({
      'Fe3|OH1': { color: '#ABCDEF', product: 'Fe2O3', conditions: 'при прокаливании' },
    });

    const fallback = sanitizePersistedConfig('corrupted');
    expect(fallback).toEqual(createDefaultConfig());
  });
});

describe('Thresholds, Custom Ions & Dynamic Activity Lanes', () => {
  it('keeps chemistry statuses independent from display thresholds', () => {
    const ca2 = getCationById('Ca2');
    const so4 = getAnionById('SO4'); // Base M (~0.53)
    const na1 = getCationById('Na1');
    const cl1 = getAnionById('Cl1'); // Base P (~0.91)
    const al3 = getCationById('Al3');
    const s2 = getAnionById('S2'); // Base R (0)
    const h1 = getCationById('H1');
    const oh1 = getAnionById('OH1'); // Base W (null)

    expect(resolveSolubility(ca2, so4, { insoluble: 0.15, soluble: 0.45 }).status).toBe('M');
    expect(resolveSolubility(ca2, so4, { insoluble: 0.6, soluble: 0.85 }).status).toBe('M');
    expect(resolveSolubility(na1, cl1, { insoluble: 0.25, soluble: 0.95 }).status).toBe('P');
    expect(resolveSolubility(al3, s2, { insoluble: 0.05, soluble: 0.1 }).status).toBe('R');
    expect(resolveSolubility(h1, oh1, { insoluble: 0.05, soluble: 0.1 }).status).toBe('W');
  });

  it('returns quantitative solubility only for sourced measurements and keeps status semantics honest', () => {
    const measured = resolveSolubility(getCationById('Ba2'), getAnionById('IO3'));
    const unknown = resolveSolubility(getCationById('Au3'), getAnionById('SiO3'));
    const secondUnknown = resolveSolubility(getCationById('Cr3'), getAnionById('O2'));
    const decomposes = resolveSolubility(getCationById('Al3'), getAnionById('S2'));
    const water = resolveSolubility(getCationById('H1'), getAnionById('OH1'));

    expect(measured.status).toBe('N');
    expect(measured.normalizedSolubility).toEqual(expect.any(Number));
    expect(Number.isFinite(measured.normalizedSolubility)).toBe(true);
    expect(measured.normalizedSolubility).toBeGreaterThanOrEqual(0);
    expect(measured.normalizedSolubility).toBeLessThanOrEqual(1);
    expect(measured.concreteSolubility).toMatch(/0,0342 г \/ 100 г H₂O при 20 °C/);
    expect(measured.concreteSolubility).toContain('моногидрат Ba(IO₃)₂·H₂O');

    expect(unknown.status).toBe('U');
    expect(unknown.normalizedSolubility).toBeNull();
    expect(unknown.concreteSolubility).toContain('нет подтверждённых количественных данных');
    expect(unknown.concreteSolubility).not.toMatch(/miscible|>\s*\d/i);
    expect(secondUnknown.status).toBe('U');
    expect(secondUnknown.normalizedSolubility).toBeNull();
    expect(secondUnknown.concreteSolubility).toBe(unknown.concreteSolubility);
    expect(decomposes.status).toBe('R');
    expect(decomposes.normalizedSolubility).toBeNull();
    expect(decomposes.concreteSolubility).toBeNull();
    expect(water.status).toBe('W');
    expect(water.normalizedSolubility).toBeNull();
    expect(water.concreteSolubility).toBeNull();
  });

  it('validates custom ions, builds stoichiometric formulas, and resolves custom nitrates as P', () => {
    const invalid = validateCustomIon({ kind: 'cation', name: 'Bad', formula: '<script>', charge: 2 });
    expect(invalid.ok).toBe(false);

    const valid = validateCustomIon({ kind: 'cation', name: 'Ванадил', formula: 'VO', charge: 2 });
    expect(valid.ok).toBe(true);
    expect(valid.cation?.isPolyatomic).toBe(true);

    const po4 = getAnionById('PO4');
    expect(buildCompoundFormula(valid.cation, po4).plainText).toBe('(VO)₃(PO₄)₂');
    expect(resolveSolubility(valid.cation, getAnionById('NO3')).status).toBe('P');
  });

  it('formats hydrogen in parentheses (H₂) and packs rules by numeric level (1 .. n_levels + 1)', () => {
    const hydrogen = ACTIVITY_SERIES.find((m) => m.id === 'H');
    expect(hydrogen?.symbol).toBe('(H₂)');
    expect(getMaxRuleLevel([])).toBe(1);
    expect(getMaxRuleLevel(ACTIVITY_RULES)).toBe(4);

    const customSeries = [
      ACTIVITY_SERIES[0], // Li
      ACTIVITY_SERIES[3], // K
      ACTIVITY_SERIES[22], // Cu
    ];
    const lanes = buildActivityIntervalLanes(customSeries, [
      {
        id: 'user_2',
        group: 'custom',
        level: 2,
        label: 'Медь',
        shortLabel: 'Нижний',
        members: ['Cu'],
        color: '#8f5f87',
        note: 'Уровень 2',
      },
      {
        id: 'user_1',
        group: 'custom',
        level: 1,
        label: 'Щелочные',
        shortLabel: 'Вода',
        members: ['Li', 'K'],
        color: '#0f766e',
        note: 'Уровень 1',
      },
      {
        id: 'user_overlap',
        group: 'custom',
        level: 1,
        label: 'Литий отдельно',
        shortLabel: 'Li',
        members: ['Li'],
        color: '#b07f38',
        note: 'Пересечение на уровне 1',
      },
    ]);
    expect(lanes.length).toBe(3);
    expect(lanes[0].level).toBe(1);
    expect(lanes[1].level).toBe(1);
    expect(lanes[2].level).toBe(2);
    expect(lanes[0].spans[0].startCol).toBe(1);
    expect(lanes[0].spans[0].endCol).toBe(3);
  });

  it('applies cell override color, product, conditions, and custom trivialName without altering status', () => {
    const resolved = resolveSolubility(
      getCationById('Ag1'),
      getAnionById('OH1'),
      undefined,
      {
        color: '#654321',
        trivialName: 'Оксид серебра (в воде)',
        product: 'Ag₂O + H₂O',
        conditions: 'в водном растворе',
      },
    );
    expect(resolved.status).toBe('R');
    expect(resolved.precipitateColor).toBe('#654321');
    expect(resolved.trivialName).toBe('Оксид серебра (в воде)');
    expect(resolved.trivialNameIsCustom).toBe(true);
    expect(resolved.productFormula).toBe('Ag₂O + H₂O');
    expect(resolved.decompositionConditions).toBe('в водном растворе');
  });

  it('includes expanded cations catalog with valid Hg2^2+ stoichiometry and built-in trivial names', () => {
    expect(CATIONS.length).toBeGreaterThanOrEqual(55);
    const hg1 = getCationById('Hg1');
    const cl1 = getAnionById('Cl1');
    const no3 = getAnionById('NO3');
    expect(hg1).not.toBeNull();
    expect(buildCompoundFormula(hg1, cl1).plainText).toBe('Hg₂Cl₂');
    expect(buildCompoundFormula(hg1, no3).plainText).toBe('Hg₂(NO₃)₂');

    const calomel = resolveSolubility(hg1, cl1);
    expect(calomel.status).toBe('N');
    expect(calomel.trivialName).toBe('каломель');
    expect(calomel.trivialNameIsCustom).toBe(false);

    const vitriol = resolveSolubility(getCationById('Cu2'), getAnionById('SO4'));
    expect(vitriol.trivialName).toContain('медный купорос');

    const clean = sanitizePersistedConfig({
      cellOverrides: {
        'Cu2|SO4': { trivialName: '  Голубой купорос \n ' },
      },
      cations: ['H1', 'Cu2', 'Ag1'],
      anions: ['OH1', 'Cl1', 'SO4'],
    });
    expect(clean.cellOverrides['Cu2|SO4']?.trivialName).toBe('Голубой купорос');
    expect(clean.metals).toEqual(['H1', 'Cu2', 'Ag1']);
    expect(clean.anions).toEqual(['OH1', 'Cl1', 'SO4']);
  });

  it('builds a searchable familiar-name index without conflating hydrate and matrix formula', () => {
    const entries = getTrivialNameReferences();
    const copperSulfate = entries.find((entry) => entry.id === 'Cu2|SO4');
    const malachitePair = entries.find((entry) => entry.id === 'Cu2|CO3');

    expect(entries.length).toBeGreaterThan(40);
    expect(entries).toHaveLength(Object.keys(TRIVIAL_NAMES).length);
    expect(entries.map((entry) => entry.id).sort()).toEqual(Object.keys(TRIVIAL_NAMES).sort());
    expect(copperSulfate).toMatchObject({
      formula: 'CuSO₄',
      trivialName: expect.stringContaining('CuSO₄·5H₂O'),
    });
    expect(malachitePair?.formula).toBe('CuCO₃');
    expect(malachitePair?.trivialName).toContain('не малахит');
  });

  it('keeps colour references specific to hydrate, aqueous solution and precipitate forms', () => {
    const pentahydrate = APPEARANCE_REFERENCES.find((entry) => entry.id === 'copper-sulfate-pentahydrate');
    const anhydrous = APPEARANCE_REFERENCES.find((entry) => entry.id === 'copper-sulfate-anhydrous');
    const aqueousCopper = APPEARANCE_REFERENCES.find((entry) => entry.id === 'copper-ii-aqueous');
    const ironHydroxide = APPEARANCE_REFERENCES.find((entry) => entry.id === 'iron-ii-hydroxide');
    const cobaltHydroxide = APPEARANCE_REFERENCES.find((entry) => entry.id === 'cobalt-ii-hydroxide');

    expect(pentahydrate?.appearance).toContain('Ярко-синие');
    expect(pentahydrate?.kind).toBe('solid');
    expect(anhydrous?.appearance).toContain('Серый');
    expect(anhydrous?.kind).toBe('solid');
    expect(aqueousCopper?.appearance).toContain('Голубой раствор');
    expect(aqueousCopper?.kind).toBe('aqueous-solution');
    const copperSulfateSolution = resolveSolubility(getCationById('Cu2'), getAnionById('SO4'));
    expect(copperSulfateSolution.status).toBe('P');
    expect(copperSulfateSolution.solutionColor).toBe(SOLUTION_APPEARANCES['Cu2|SO4'].color);
    expect(copperSulfateSolution.solutionAppearanceNote).toContain('Cu²⁺');
    expect(ironHydroxide?.appearance).toContain('белый');
    expect(ironHydroxide?.note).toContain('зеленеет');
    expect(cobaltHydroxide?.appearance).toContain('Синий');
    expect(cobaltHydroxide?.note).toContain('55–70 °C');
  });

  it('does not paint hydrolysis/decomposition reactants as aqueous precipitates', () => {
    expect(PRECIPITATES['Na1|Hminus']?.color).toBeUndefined();
    expect(PRECIPITATES['Li1|N3']?.color).toBeUndefined();
    expect(PRECIPITATES['Ca2|C2_carbide']?.color).toBeUndefined();
    expect(PRECIPITATES['Ca2|P3']?.color).toBeUndefined();
    expect(PRECIPITATES['H1|S2O7']?.color).toBeUndefined();
    expect(resolveSolubility(getCationById('Na1'), getAnionById('Hminus')).precipitateColor).toBeNull();
  });

  it('does not apply the blanket nitrate-solubility rule to unstable unligated Cu(I) nitrate', () => {
    const cu1 = getCationById('Cu1')!;
    const nitrate = getAnionById('NO3')!;
    const potassiumNitrate = resolveSolubility(getCationById('K1')!, nitrate);
    const copperINitrate = resolveSolubility(cu1, nitrate);

    expect(buildCompoundFormula(cu1, nitrate).plainText).toBe('CuNO₃');
    expect(copperINitrate.status).toBe('R');
    expect(copperINitrate.description).toMatch(/CuNO₃ нестабильна/i);
    expect(copperINitrate.description).toMatch(/донорными лигандами/i);
    expect(copperINitrate.source).toBe('Исключение справочника');
    expect(copperINitrate.referenceArticle).toContain('Comparative Cyclotrimerisation of Enantiopure');
    expect(copperINitrate.referenceCitation).toContain('European Journal of Organic Chemistry, 2004, 3313–3322');
    expect(copperINitrate.referenceCitation).toContain('DOI: 10.1002/ejoc.200400120');
    expect(copperINitrate.referenceCitation).toContain('p. 3316');
    expect(copperINitrate.referenceUrl).toBe('https://onlinelibrary.wiley.com/doi/pdfdirect/10.1002/ejoc.200400120');
    expect(copperINitrate.normalizedSolubility).toBeNull();
    expect(copperINitrate.concreteSolubility).toBeNull();
    expect(resolveSolubility(cu1, getAnionById('Cl1')!).status).toBe('N');
    expect(potassiumNitrate.status).toBe('P');
  });

  it('keeps every Cu(I) pair without an exact record unknown across the complete anion catalog', () => {
    const cu1 = getCationById('Cu1')!;
    const exactStatuses: Readonly<Record<string, 'R' | 'N'>> = {
      OH1: 'R',
      Cl1: 'N',
      Br1: 'N',
      I1: 'N',
      S2: 'N',
      CN1: 'N',
      SCN1: 'N',
      NO3: 'R',
    };

    expect(ANIONS).toHaveLength(72);
    expect(Object.keys(exactStatuses).sort()).toEqual(
      ['Br1', 'Cl1', 'CN1', 'I1', 'NO3', 'OH1', 'S2', 'SCN1'].sort(),
    );

    for (const anion of ANIONS) {
      const resolution = resolveSolubility(cu1, anion);
      const exactStatus = exactStatuses[anion.id];

      if (exactStatus) {
        expect(resolution.status, `Cu1|${anion.id} is an exact pair record`).toBe(exactStatus);
        expect(resolution.normalizedSolubility).toBeNull();
        expect([null, 'нет подтверждённых количественных данных']).toContain(resolution.concreteSolubility);
        continue;
      }

      expect(resolution.status, `Cu1|${anion.id} has no exact pair record`).toBe('U');
      expect(resolution.description).toMatch(/нет подтверждённых (?:данных именно для этой пары|попарных данных о фазе и растворимости)/);
      expect(resolution.normalizedSolubility).toBeNull();
      expect([null, 'нет подтверждённых количественных данных']).toContain(resolution.concreteSolubility);
    }
  });

  it('includes nitride, hydride, and non-trivial anions with correct stoichiometry, hydrolysis, and trivial names', () => {
    const na = getCationById('Na1')!;
    const ca = getCationById('Ca2')!;
    const al = getCationById('Al3')!;
    const h1 = getCationById('H1')!;
    const pb = getCationById('Pb2')!;

    const nitride = getAnionById('N3')!;
    const hydride = getAnionById('Hminus')!;
    const carbide = getAnionById('C2_carbide')!;
    const phosphide = getAnionById('P3')!;
    const azide = getAnionById('N3_azide')!;
    const peroxide = getAnionById('O2_peroxide')!;
    const formate = getAnionById('HCOO')!;
    const aluminate = getAnionById('AlO2')!;

    expect(nitride).not.toBeNull();
    expect(hydride).not.toBeNull();
    expect(carbide).not.toBeNull();
    expect(phosphide).not.toBeNull();
    expect(azide).not.toBeNull();
    expect(peroxide).not.toBeNull();
    expect(formate).not.toBeNull();
    expect(aluminate).not.toBeNull();

    // Stoichiometry
    expect(buildCompoundFormula(na, nitride).plainText).toBe('Na₃N');
    expect(buildCompoundFormula(ca, nitride).plainText).toBe('Ca₃N₂');
    expect(buildCompoundFormula(al, nitride).plainText).toBe('AlN');
    expect(buildCompoundFormula(h1, nitride).plainText).toBe('NH₃');

    expect(buildCompoundFormula(na, hydride).plainText).toBe('NaH');
    expect(buildCompoundFormula(ca, hydride).plainText).toBe('CaH₂');
    expect(buildCompoundFormula(h1, hydride).plainText).toBe('H₂');

    expect(buildCompoundFormula(ca, carbide).plainText).toBe('CaC₂');
    expect(buildCompoundFormula(h1, carbide).plainText).toBe('C₂H₂');
    expect(buildCompoundFormula(h1, phosphide).plainText).toBe('PH₃');
    expect(buildCompoundFormula(pb, azide).plainText).toBe('Pb(N₃)₂');
    expect(buildCompoundFormula(na, peroxide).plainText).toBe('Na₂O₂');
    expect(buildCompoundFormula(h1, peroxide).plainText).toBe('H₂O₂');
    expect(buildCompoundFormula(h1, formate).plainText).toBe('HCOOH');
    expect(buildCompoundFormula(na, formate).plainText).toBe('NaHCOO');
    expect(buildCompoundFormula(na, aluminate).plainText).toBe('NaAlO₂');

    // Reactivity and status
    const naNitride = resolveSolubility(na, nitride);
    expect(naNitride.status).toBe('R');
    expect(naNitride.productFormula).toBe('NH₃');

    const caHydride = resolveSolubility(ca, hydride);
    expect(caHydride.status).toBe('R');
    expect(caHydride.productFormula).toBe('H₂');
    expect(caHydride.trivialName).toContain('гидролит');

    const hhHydride = resolveSolubility(h1, hydride);
    expect(hhHydride.status).toBe('R');

    const hydrogenNitride = resolveSolubility(h1, nitride);
    expect(hydrogenNitride.status).toBe('R');
    expect(hydrogenNitride.productFormula).toBe('NH₃');
    expect(hydrogenNitride.description).toMatch(/NH₃/);

    const caCarbide = resolveSolubility(ca, carbide);
    expect(caCarbide.status).toBe('R');
    expect(caCarbide.productFormula).toBe('C₂H₂');
    expect(caCarbide.trivialName).toBe('карбид кальция');

    const pbAzide = resolveSolubility(pb, azide);
    expect(pbAzide.status).toBe('N');
    expect(pbAzide.trivialName).toContain('азид свинца');

    const hFormate = resolveSolubility(h1, formate);
    expect(hFormate.status).toBe('P');
    expect(hFormate.trivialName).toBe('муравьиная кислота');
  });

  it('keeps the extended sulfur, halogen, and phosphorus oxoanion catalog', () => {
    const requiredAnionIds = [
      'S2', 'HS1', 'SO3', 'HSO3', 'SO4', 'HSO4', 'S2O3',
      'S2O5', 'S2O7', 'S2O4', 'S2O6', 'S4O6', 'SO5', 'S2O8',
      'F1', 'HF2', 'Cl1', 'ClO1', 'ClO2', 'ClO3', 'ClO4',
      'Br1', 'BrO1', 'BrO2', 'BrO3', 'BrO4',
      'I1', 'IO1', 'IO2', 'IO3', 'IO4', 'IO6',
      'HC2O4', 'NCO',
      'H2PO2', 'HPO3', 'H2PO3', 'PO4', 'HPO4', 'H2PO4',
      'PO3_meta', 'P2O7', 'P3O10', 'P2O6',
    ];
    for (const id of requiredAnionIds) {
      expect(getAnionById(id), `Missing anion ${id}`).not.toBeNull();
    }
    expect(PERSISTED_ANION_IDS).toHaveLength(72);
    expect(PERSISTED_ANION_IDS.at(-3)).toBe('IO2');
    expect(PERSISTED_ANION_IDS.at(-2)).toBe('HC2O4');
    expect(PERSISTED_ANION_IDS.at(-1)).toBe('NCO');
    expect(FIPI_ANION_IDS).not.toContain('IO2');
    expect(createDefaultConfig().anions).not.toContain('IO2');
    expect(FIPI_ANION_IDS).not.toContain('HC2O4');
    expect(FIPI_ANION_IDS).not.toContain('NCO');
    expect(createDefaultConfig().anions).not.toContain('HC2O4');
    expect(createDefaultConfig().anions).not.toContain('NCO');

    const k1 = getCationById('K1')!;
    const na1 = getCationById('Na1')!;
    const h1 = getCationById('H1')!;
    const ga3 = getCationById('Ga3')!;
    const in3 = getCationById('In3')!;
    const mn2 = getCationById('Mn2')!;

    expect(buildCompoundFormula(na1, getAnionById('S2O5')!).plainText).toBe('Na₂S₂O₅');
    expect(buildCompoundFormula(k1, getAnionById('HF2')!).plainText).toBe('KHF₂');
    expect(buildCompoundFormula(k1, getAnionById('BrO4')!).plainText).toBe('KBrO₄');
    expect(buildCompoundFormula(k1, getAnionById('IO4')!).plainText).toBe('KIO₄');
    expect(buildCompoundFormula(h1, getAnionById('IO6')!).plainText).toBe('H₅IO₆');
    expect(buildCompoundFormula(na1, getAnionById('P2O7')!).plainText).toBe('Na₄P₂O₇');
    expect(buildCompoundFormula(na1, getAnionById('P3O10')!).plainText).toBe('Na₅P₃O₁₀');
    expect(buildCompoundFormula(na1, getAnionById('P2O6')!).plainText).toBe('Na₄P₂O₆');
    expect(buildCompoundFormula(h1, getAnionById('H2PO2')!).plainText).toBe('H₃PO₂');
    expect(buildCompoundFormula(h1, getAnionById('HPO3')!).plainText).toBe('H₃PO₃');

    const gan = resolveSolubility(ga3, getAnionById('N3')!);
    expect(gan.status).toBe('U');
    expect(gan.systematicName).toBe('нитрид галлия');
    expect(getSolidCompoundSpecies('GaN')?.sourceUrl).toBe('https://doi.org/10.1063/1.120818');
    expect(resolveSolubility(in3, getAnionById('N3')!).status).toBe('U');
    expect(resolveSolubility(getCationById('Ti3'), getAnionById('N3')).status).toBe('U');
    expect(getSolidCompoundSpecies('TiN')?.sourceUrl).toBe('https://doi.org/10.1016/B978-0-8155-1392-6.50008-0');

    const inp = resolveSolubility(in3, getAnionById('P3')!);
    expect(inp.status).toBe('U');
    expect(resolveSolubility(ga3, getAnionById('P3')!).status).toBe('U');
    expect(getSolidCompoundSpecies('InP')?.sourceUrl).toBe('https://doi.org/10.1016/0022-0248(83)90240-3');
    expect(getSolidCompoundSpecies('GaP')?.sourceUrl).toBe('https://doi.org/10.1149/1.2428133');

    const ph3 = resolveSolubility(h1, getAnionById('P3')!);
    expect(ph3.status).toBe('R');
    expect(ph3.productFormula).toBe('PH₃');
    expect(ph3.systematicName).toContain('фосфин');
    expect(ph3.referenceArticle).toContain('Phosphine');

    const kbro4 = resolveSolubility(k1, getAnionById('BrO4')!);
    expect(kbro4.status).toBe('P');
    expect(kbro4.referenceArticle).toContain('Appelman');

    const kio4 = resolveSolubility(k1, getAnionById('IO4')!);
    expect(kio4.status).toBe('M');
    expect(kio4.referenceArticle).toContain('Metaperiodate');

    const iodite = getAnionById('IO2')!;
    expect(iodite.charge).toBe(-1);
    expect(iodite.speciesKind).toBe('aqueous-ion');
    expect(iodite.aqueousBehavior).toBe('condition-dependent');
    expect(buildCompoundFormula(h1, iodite).plainText).toBe('HIO₂');
    const iodousAcid = resolveSolubility(h1, iodite);
    expect(iodousAcid.status).toBe('U');
    expect(iodousAcid.systematicName).toBe('иодистая кислота');
    expect(iodousAcid.description).toMatch(/pH|концентрации/i);
    expect(iodite.speciesContext?.conditions).toContain('pKa 4,49');
    expect(iodite.speciesContext?.conditions).toContain('10.3389/fmars.2023.1085618');
    expect(iodousAcid.referenceUrl).toBe('https://doi.org/10.1016/j.pnucene.2024.105062');
    expect(iodousAcid.referenceCitation).toContain('Frontiers in Marine Science, 10, 1085618');
    expect(iodousAcid.normalizedSolubility).toBeNull();
    expect(iodousAcid.concreteSolubility).toBe('нет подтверждённых количественных данных');

    const sodiumIodite = resolveSolubility(na1, iodite);
    expect(buildCompoundFormula(na1, iodite).plainText).toBe('NaIO₂');
    expect(sodiumIodite.status).toBe('U');
    expect(sodiumIodite.description).toContain('фазовые и растворимые свойства пары');
    expect(sodiumIodite.normalizedSolubility).toBeNull();
    expect(sodiumIodite.concreteSolubility).toBe('нет подтверждённых количественных данных');

    const hydrogenOxalate = getAnionById('HC2O4')!;
    expect(hydrogenOxalate.charge).toBe(-1);
    expect(hydrogenOxalate.speciesKind).toBe('aqueous-ion');
    expect(hydrogenOxalate.aqueousBehavior).toBe('condition-dependent');
    expect(hydrogenOxalate.speciesContext?.conditions).toContain('pKa1 = 1,46');
    expect(hydrogenOxalate.speciesContext?.conditions).toContain('pKa2 = 4,40');
    expect(buildCompoundFormula(h1, hydrogenOxalate).plainText).toBe('H₂C₂O₄');
    expect(buildCompoundFormula(na1, hydrogenOxalate).plainText).toBe('NaHC₂O₄');
    expect(resolveSolubility(h1, hydrogenOxalate).systematicName).toBe('щавелевая кислота');
    expect(resolveSolubility(h1, hydrogenOxalate).referenceUrl).toBe('https://pubchem.ncbi.nlm.nih.gov/compound/3716971');

    const cyanate = getAnionById('NCO')!;
    expect(cyanate.charge).toBe(-1);
    expect(cyanate.speciesKind).toBe('aqueous-ion');
    expect(cyanate.aqueousBehavior).toBe('condition-dependent');
    expect(cyanate.speciesContext?.conditions).toContain('циановой и изоциановой кислот');
    expect(buildCompoundFormula(h1, cyanate).plainText).toBe('HNCO');
    expect(buildCompoundFormula(k1, cyanate).plainText).toBe('KNCO');
    expect(resolveSolubility(h1, cyanate).systematicName).toBe('изоциановая (циановая) кислота');
    expect(resolveSolubility(h1, cyanate).referenceUrl).toBe('https://pubchem.ncbi.nlm.nih.gov/compound/CYANATE');

    // Species identity/speciation is not pair-solubility evidence: every built-in
    // cation/anion pair remains unknown until phase-specific evidence is curated.
    for (const candidate of [hydrogenOxalate, cyanate]) {
      for (const cation of CATIONS) {
        const result = resolveSolubility(cation, candidate);
        expect(result.status, `${cation.id}|${candidate.id}`).toBe('U');
        expect(result.normalizedSolubility).toBeNull();
        expect(result.concreteSolubility, `${cation.id}|${candidate.id}`).toBe(
          result.source === 'Ограничение области применимости вида'
            ? null
            : 'нет подтверждённых количественных данных',
        );
      }
    }

    const mnso3 = resolveSolubility(mn2, getAnionById('SO3')!);
    expect(mnso3.status).toBe('N');
    expect(mnso3.systematicName).toBe('сульфит марганца(II)');
    expect(mnso3.referenceArticle).toContain('MnSO₃');

    const kfeo4 = resolveSolubility(k1, getAnionById('FeO4')!);
    expect(kfeo4.status).toBe('P');
    expect(kfeo4.systematicName).toBe('феррат(VI) калия');
  });

  it('preserves selected supplementary rules without imposing a target unknown-rate', () => {
    expect(resolveSolubility(getCationById('Ti4')!, getAnionById('Cl1')!).status).toBe('R');
    expect(resolveSolubility(getCationById('Bi3')!, getAnionById('NO3')!).status).toBe('R');
    expect(resolveSolubility(getCationById('Co3')!, getAnionById('OH1')!).status).toBe('N');
    expect(resolveSolubility(getCationById('Ag2')!, getAnionById('NO3')!).status).toBe('R');
    expect(resolveSolubility(getCationById('Ca2')!, getAnionById('P2O7')!).status).toBe('N');
    expect(resolveSolubility(getCationById('Na1')!, getAnionById('H2PO2')!).status).toBe('P');
    expect(resolveSolubility(getCationById('Ba2')!, getAnionById('BrO3')!).status).toBe('M');
    expect(resolveSolubility(getCationById('Ag1')!, getAnionById('IO3')!).status).toBe('N');
    expect(resolveSolubility(getCationById('K1')!, getAnionById('ClO2')!).status).toBe('P');
    expect(resolveSolubility(getCationById('Ba2')!, getAnionById('S2O6')!).status).toBe('P');

    expect(sanitizePersistedConfig({ tableFontSize: 17.5 }).tableFontSize).toBe(17.5);
    expect(sanitizePersistedConfig({ tableFontSize: 99 }).tableFontSize).toBe(20);
    expect(sanitizePersistedConfig({ tableFontSize: 2 }).tableFontSize).toBe(9);
  });
});

describe('Chemistry domain invariants — species, phases and reactions', () => {
  it('distinguishes phosphide, neutral phosphine and condition-dependent phosphonium salts', () => {
    const phosphide = getAnionById('P3')!;
    const hydrogen = getCationById('H1')!;
    const phosphonium = getCationById('PH4');
    const chloride = getAnionById('Cl1')!;

    expect(phosphide.name).toContain('Фосфид');
    expect(phosphide.charge).toBe(-3);
    expect(phosphide.speciesKind).toBe('solid-state-ion');
    expect(buildCompoundFormula(hydrogen, phosphide).plainText).toBe('PH₃');

    const phosphineProduct = resolveSolubility(hydrogen, phosphide);
    expect(phosphineProduct.status).toBe('R');
    expect(phosphineProduct.productFormula).toBe('PH₃');
    expect(phosphineProduct.description).toMatch(/реакц|газообразн/i);
    expect(phosphineProduct.systematicName).toMatch(/фосфин|фосфан/i);

    expect(phosphonium).not.toBeNull();
    expect(phosphonium?.charge).toBe(1);
    expect(phosphonium?.speciesKind).toBe('aqueous-ion');
    expect(phosphonium?.aqueousBehavior).toBe('condition-dependent');
    expect(phosphonium?.allowedAnionIds).toEqual(['Cl1', 'I1']);
    expect(phosphonium?.speciesContext?.phase).toBe('aqueous');
    expect(phosphonium?.speciesContext?.medium).toMatch(/acidic aqueous/);
    expect(phosphonium?.speciesContext?.sourceUrl).toContain('inchem.org');
    expect(FIPI_CATION_IDS).not.toContain('PH4');
    expect(createDefaultConfig().metals).not.toContain('PH4');
    expect(buildCompoundFormula(phosphonium, chloride).plainText).toBe('PH₄Cl');

    const phosphoniumChloride = resolveSolubility(phosphonium, chloride);
    expect(phosphoniumChloride.status).toBe('R');
    expect(phosphoniumChloride.productFormula).toBe('PH₃');
    expect(resolveSolubility(phosphonium, getAnionById('NO3')).status).toBe('U');

    const isolatedPhosphoniumSalt = getSolidCompoundSpecies('PH4Cl');
    expect(isolatedPhosphoniumSalt?.formula).toBe('PH4Cl');
    expect(isolatedPhosphoniumSalt?.phase).toBe('solid');
    expect(isolatedPhosphoniumSalt?.aqueousBehavior).toContain('Разлагается в воде');
    expect(isolatedPhosphoniumSalt?.matrixEligible).toBe(false);
    expect(getSolidCompoundSpecies('PH4I')?.formula).toBe('PH4I');

    const neutralPhosphine = getNeutralCompoundSpecies('PH3');
    expect(neutralPhosphine?.formula).toBe('PH3');
    expect(neutralPhosphine?.phase).toBe('gas');
    expect(neutralPhosphine?.classification).toBe('molecular-covalent');
    expect(neutralPhosphine?.matrixEligible).toBe(false);
  });

  it('keeps acetylide, methanide and refractory network/interstitial carbides distinct', () => {
    const acetylide = getAnionById('C2_carbide')!;
    const methanide = getAnionById('C4_methanide')!;
    const calcium = getCationById('Ca2')!;
    const aluminium = getCationById('Al3')!;

    expect(acetylide.formula).toBe('C2');
    expect(acetylide.charge).toBe(-2);
    expect(acetylide.speciesKind).toBe('solid-state-ion');
    expect(acetylide.allowedCationIds).toContain('Ca2');
    expect(acetylide.speciesContext?.conditions).toMatch(/SiC.*TiC.*WC/);
    expect(buildCompoundFormula(calcium, acetylide).plainText).toBe('CaC₂');
    expect(buildCompoundFormula(aluminium, acetylide).isValid).toBe(false);
    expect(buildCompoundFormula(getCationById('Ag1'), acetylide).isValid).toBe(false);
    expect(buildCompoundFormula(getCationById('Cu1'), acetylide).isValid).toBe(false);
    expect(resolveSolubility(aluminium, acetylide).status).toBe('U');

    const calciumCarbide = resolveSolubility(calcium, acetylide);
    expect(calciumCarbide.status).toBe('R');
    expect(calciumCarbide.productFormula).toBe('C₂H₂');
    expect(calciumCarbide.normalizedSolubility).toBeNull();

    expect(methanide.formula).toBe('C');
    expect(methanide.charge).toBe(-4);
    expect(methanide.allowedCationIds).toEqual(['Al3']);
    expect(buildCompoundFormula(calcium, methanide).isValid).toBe(false);
    expect(resolveSolubility(calcium, methanide).status).toBe('U');
    expect(buildCompoundFormula(aluminium, methanide).plainText).toBe('Al₄C₃');
    const aluminiumCarbide = resolveSolubility(aluminium, methanide);
    expect(aluminiumCarbide.status).toBe('R');
    expect(aluminiumCarbide.productFormula).toBe('CH₄');
    expect(aluminiumCarbide.normalizedSolubility).toBeNull();

    expect(ANIONS.filter((anion) => anion.formula === 'C2' || anion.formula === 'C').map((anion) => anion.id))
      .toEqual(['C2_carbide', 'C4_methanide']);
    expect(acetylide.speciesContext?.conditions).toContain('B4C');
    expect(acetylide.speciesContext?.conditions).toContain('SiC');
    expect(acetylide.speciesContext?.conditions).toContain('TiC');
    expect(acetylide.speciesContext?.conditions).toContain('WC');
    expect(ANIONS.some((anion) => ['SiC', 'TiC', 'WC'].includes(anion.formula))).toBe(false);
    for (const [id, classification] of [
      ['SiC', 'Ковалентный сетчатый карбид'],
      ['B4C', 'Ковалентный сетчатый карбид'],
      ['TiC', 'Металлический/интерстициальный карбид'],
      ['WC', 'Металлический/интерстициальный карбид'],
    ]) {
      const solid = getSolidCompoundSpecies(id);
      expect(solid?.formula).toBe(id);
      expect(solid?.classification).toBe(classification);
      expect(solid?.phase).toBe('solid');
      expect(solid?.matrixEligible).toBe(false);
    }
    expect(getSolidCompoundSpecies('CaC2')?.aqueousBehavior).toMatch(/ацетилена/);
    expect(getSolidCompoundSpecies('Al4C3')?.aqueousBehavior).toMatch(/CH4/);
    expect(resolveSolubility(getCationById('Si4'), acetylide).status).toBe('U');
  });

  it('keeps simple B3+/Si4+ and formal As3+/Sb3+/Fe6+ out of the aqueous cation matrix', () => {
    for (const id of ['B3', 'Si4', 'As3', 'Sb3', 'Fe6']) {
      expect(getCationById(id), `${id} must not be a selectable aqueous cation`).toBeNull();
      expect(CATIONS.some((cation) => cation.id === id)).toBe(false);
    }

    const formalIds = FORMAL_OXIDATION_STATES.map((item) => item.id);
    expect(formalIds).toEqual(expect.arrayContaining(['As3', 'Sb3', 'Fe6']));
    expect(FORMAL_OXIDATION_STATES.find((item) => item.id === 'Fe6')?.aqueousSpeciation).toContain('FeO4²−');

    const catalog = getCationCatalog();
    expect(catalog.matrixCations).toBe(CATIONS);
    expect(catalog.formalOxidationStates).toBe(FORMAL_OXIDATION_STATES);
    expect(catalog.specialCations).toBe(SPECIAL_CATION_SPECIES);
    expect(catalog.solidCompounds).toBe(SOLID_COMPOUND_SPECIES);
    expect(catalog.neutralCompounds).toBe(NEUTRAL_COMPOUND_SPECIES);
    expect(catalog.solidPhaseReferences).toBe(SOLID_PHASE_REFERENCES);

    const boronium = SPECIAL_CATION_SPECIES.find((item) => item.centralElement === 'B');
    expect(boronium).toBeDefined();
    expect(boronium?.formula).toBe('C28H40BN8^3+');
    expect(boronium?.phase).toContain('Твёрдая соль');
    expect(boronium?.medium).toBe('Вода');
    expect(boronium?.conditions).toMatch(/pH 1–13/);
    expect(boronium?.ligandArchitecture).toContain('DMAP');
    expect(boronium?.matrixEligible).toBe(false);
    expect(boronium?.sourceUrl).toBe('https://pubs.rsc.org/en/content/articlehtml/2025/ra/d5ra02301g');

    const silanium = SPECIAL_CATION_SPECIES.find((item) => item.centralElement === 'Si');
    expect(silanium).toBeDefined();
    expect(silanium?.displayFormula).toBe('[Mes3Si]+');
    expect(silanium?.formula).toBe('C27H33Si+');
    expect(silanium?.phase).toContain('твёрдая соль');
    expect(silanium?.medium).toMatch(/Неводн/);
    expect(silanium?.conditions).toMatch(/Устойчивость этого вида в воде.*не установлена/);
    expect(silanium?.matrixEligible).toBe(false);
    expect(silanium?.sourceUrl).toBe('https://doi.org/10.1126/science.1073540');

    for (const molecular of ['BCl3', 'SiCl4']) {
      const compound = getNeutralCompoundSpecies(molecular);
      expect(compound?.classification).toBe('molecular-covalent');
      expect(compound?.medium).toBe('water');
      expect(compound?.matrixEligible).toBe(false);
      expect(compound?.aqueousProducts).toBeDefined();
      expect(compound?.aqueousBehavior).toMatch(/Реагирует с водой/);
    }
  });

  it('represents iron(VI) as ferrate oxoanion, not a bare Fe6+ cation', () => {
    const ferrate = getAnionById('FeO4')!;
    expect(getCationById('Fe6')).toBeNull();
    expect(ferrate.formula).toBe('FeO4');
    expect(ferrate.charge).toBe(-2);
    expect(ferrate.name).toContain('Феррат(VI)');
    expect(resolveSolubility(getCationById('K1'), ferrate).systematicName).toContain('феррат(VI)');
    expect(FORMAL_OXIDATION_STATES.find((item) => item.id === 'Fe6')).toBeDefined();
    expect(resolveSolubility(getCationById('K1'), ferrate).status).toBe('P');
    expect(resolveSolubility(getCationById('Fe2'), ferrate).status).toBe('R');
    const uncharacterizedPair = resolveSolubility(getCationById('Zn2'), ferrate);
    expect(uncharacterizedPair.status).toBe('U');
    expect(uncharacterizedPair.normalizedSolubility).toBeNull();
    expect(uncharacterizedPair.concreteSolubility).toContain('нет подтверждённых количественных данных');
  });

  it('rejects invalid custom charges, non-periodic symbols, malformed formulas and unsafe content', () => {
    const validBase = { kind: 'cation' as const, name: 'Test ion', formula: 'NH4' };
    for (const charge of [0, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, 9, -9]) {
      expect(validateCustomIon({ ...validBase, charge, id: 'xc_bad_charge' }).ok, `charge ${charge}`).toBe(false);
    }

    for (const formula of [
      'Xx', 'D', 'Na(OH', 'NaOH)', 'Na()', 'Na(OH))', 'Na(OH)0',
      'Na01', '2Na', 'Na<script>', 'Na;alert(1)', 'Na OH', 'Na[OH]',
    ]) {
      expect(validateCustomIon({ ...validBase, formula, charge: 1, id: 'xc_bad_formula' }).ok, formula).toBe(false);
      expect(parseFormulaTokens(formula)).toEqual([]);
    }

    expect(validateCustomIon({ ...validBase, formula: 'NH4', charge: 1, id: 'xc_valid' }).ok).toBe(true);
    expect(validateCustomIon({ kind: 'anion', name: 'Unsafe', formula: '<script>alert(1)</script>', charge: -1 }).ok).toBe(false);
  });

  it('keeps hydrate-specific mineral names aligned with the anhydrous formulas exposed by the matrix', () => {
    const thenardite = resolveSolubility(getCationById('Na1'), getAnionById('SO4'));
    const anhydrite = resolveSolubility(getCationById('Ca2'), getAnionById('SO4'));
    const potassiumBifluoride = resolveSolubility(getCationById('K1'), getAnionById('HF2'));

    expect(thenardite.trivialName).toContain('тенардит');
    expect(thenardite.trivialName).not.toMatch(/мирабилит|глауберова соль/i);
    expect(anhydrite.trivialName).toContain('ангидрит');
    expect(anhydrite.trivialName).not.toMatch(/гипс|полугидрат/i);
    expect(potassiumBifluoride.trivialName).toContain('бифторид калия');
    expect(potassiumBifluoride.trivialName).not.toMatch(/Фреми/i);
    expect(SOLID_COMPOUND_SPECIES.every((species) => species.phase === 'solid' && species.matrixEligible === false)).toBe(true);

    const phaseById = Object.fromEntries(SOLID_PHASE_REFERENCES.map((phase) => [phase.id, phase]));
    expect(phaseById['thenardite']).toMatchObject({
      formula: 'Na2SO4',
      parentAnhydrousFormula: 'Na2SO4',
      waterOfCrystallization: 0,
      isAnhydrousMatrixForm: true,
    });
    expect(phaseById['mirabilite']).toMatchObject({
      formula: 'Na2SO4·10H2O',
      parentAnhydrousFormula: 'Na2SO4',
      waterOfCrystallization: 10,
      isAnhydrousMatrixForm: false,
    });
    expect(phaseById['anhydrite']).toMatchObject({
      formula: 'CaSO4',
      parentAnhydrousFormula: 'CaSO4',
      waterOfCrystallization: 0,
      isAnhydrousMatrixForm: true,
    });
    expect(phaseById['bassanite']).toMatchObject({
      formula: 'CaSO4·0.5H2O',
      parentAnhydrousFormula: 'CaSO4',
      waterOfCrystallization: 0.5,
      isAnhydrousMatrixForm: false,
    });
    expect(phaseById['gypsum']).toMatchObject({
      formula: 'CaSO4·2H2O',
      parentAnhydrousFormula: 'CaSO4',
      waterOfCrystallization: 2,
      isAnhydrousMatrixForm: false,
    });
    expect(getSolidPhaseReferences('mirabilite')).toBe(phaseById['mirabilite']);
    expect(SOLID_PHASE_REFERENCES.every((phase) => phase.sourceUrl.startsWith('https://'))).toBe(true);
  });

  it('maps supported chemistry references to stable DOI URLs', () => {
    const keys = ['H1|P3', 'Ca2|C2_carbide', 'K1|FeO4'];
    for (const key of keys) {
      const reference = COMPOUND_REFERENCES[key];
      expect(reference, `missing reference for ${key}`).toBeDefined();
      expect(reference?.article.length).toBeGreaterThan(0);
      expect(reference?.citation.length).toBeGreaterThan(0);
      expect(reference?.url, `missing DOI URL for ${key}`).toMatch(/^https:\/\/doi\.org\/10\.\d{4,9}\//);
    }
    for (const key of ['PH4|Cl1', 'PH4|I1']) {
      expect(COMPOUND_REFERENCES[key]?.article).toContain('Occurrence, Preparation, and Compounds of Hydrogen');
      expect(COMPOUND_REFERENCES[key]?.citation).toContain('OpenStax. Chemistry 2e, §18.5');
      expect(COMPOUND_REFERENCES[key]?.url).toBe(
        'https://openstax.org/books/chemistry/pages/18-5-occurrence-preparation-and-compounds-of-hydrogen',
      );
    }

    const potassiumPeriodate = resolveSolubility(getCationById('K1'), getAnionById('IO4'));
    expect(potassiumPeriodate.referenceUrl).toBe('https://doi.org/10.1021/ja01397a013');
    expect(potassiumPeriodate.referenceCitation).toContain('Table II');
    expect(potassiumPeriodate.concreteSolubility).toContain('0,51 г / 100 г насыщенного раствора при 25 °C');

    const ferrateFallback = resolveCompoundReference(
      'Na1|FeO4',
      'test',
      getCationById('Na1')!,
      getAnionById('FeO4')!,
      'P',
    );
    expect(ferrateFallback.url).toBe('https://doi.org/10.1016/S0043-1354(01)00358-X');
    expect(ferrateFallback.citation).toContain('Jiang, J.-Q., & Lloyd, B. (2002)');
    expect(ferrateFallback.citation).toContain('Water Research 36(6), 1397–1408');

    const perbromate = resolveCompoundReference(
      'K1|BrO4',
      'test',
      getCationById('K1')!,
      getAnionById('BrO4')!,
      'U',
    );
    expect(perbromate.article).toContain('Synthesis of perbromates');
    expect(perbromate.citation).toContain('Appelman, E. H. (1968)');

    expect(resolveSolubility(getCationById('Ag1'), getAnionById('C2_carbide')).status).toBe('U');
    expect(resolveSolubility(getCationById('Cu1'), getAnionById('C2_carbide')).status).toBe('U');
    expect(getSolidCompoundSpecies('Ag2C2_AgClO4_hydrate')?.sourceUrl).toBe('https://doi.org/10.1039/A708439K');
    expect(getSolidCompoundSpecies('Cu2C2')?.sourceUrl).toBe('https://doi.org/10.1002/chem.202101932');

    const aluminiumCarbideReference = resolveCompoundReference(
      'Al3|C4_methanide',
      'test',
      getCationById('Al3')!,
      getAnionById('C4_methanide')!,
      'R',
    );
    expect(aluminiumCarbideReference.url).toBe('https://doi.org/10.1177/0021998317752504');
  });

  it('rejects phosphide ion pairs excluded by the explicit solid-state whitelist', () => {
    const phosphide = getAnionById('P3')!;
    for (const cationId of ['Be2', 'Zr4', 'V3', 'Mn2', 'Cr3', 'Fe2', 'Fe3', 'Cu2', 'Ni2', 'Co2', 'Ti3', 'Ti4']) {
      const cation = getCationById(cationId);
      expect(cation, `${cationId} is a real catalog cation`).not.toBeNull();
      expect(buildCompoundFormula(cation, phosphide).isValid, `${cationId}|P3 must not be generated`).toBe(false);
      expect(resolveSolubility(cation, phosphide).status, `${cationId}|P3 must remain unknown`).toBe('U');
    }

    expect(buildCompoundFormula(getCationById('Ga3'), phosphide).plainText).toBe('GaP');
    expect(buildCompoundFormula(getCationById('In3'), phosphide).plainText).toBe('InP');
  });

  it('enforces every declared ion-pair whitelist in both formula generation and resolution', () => {
    const restrictedCations = CATIONS.filter((cation) => cation.allowedAnionIds !== undefined);
    const restrictedAnions = ANIONS.filter((anion) => anion.allowedCationIds !== undefined);
    expect(restrictedCations.map((cation) => cation.id)).toEqual(['PH4']);
    expect(restrictedAnions.map((anion) => anion.id)).toEqual([
      'C2_carbide',
      'C4_methanide',
      'P3',
    ]);

    let restrictedPairCount = 0;
    for (const cation of CATIONS) {
      for (const anion of ANIONS) {
        if (!cation.allowedAnionIds && !anion.allowedCationIds) continue;
        restrictedPairCount += 1;

        const allowed =
          (!cation.allowedAnionIds || cation.allowedAnionIds.includes(anion.id)) &&
          (!anion.allowedCationIds || anion.allowedCationIds.includes(cation.id));
        const formula = buildCompoundFormula(cation, anion);
        const resolution = resolveSolubility(cation, anion);

        if (allowed) {
          expect(formula.isValid, `${cation.id}|${anion.id} is explicitly allowed`).toBe(true);
          expect(resolution.source, `${cation.id}|${anion.id} is explicitly allowed`).not.toBe(
            'Ограничение области применимости вида',
          );
        } else {
          expect(formula.isValid, `${cation.id}|${anion.id} is not whitelisted`).toBe(false);
          expect(formula.error).toContain('подтверждены только пары');
          expect(resolution.status, `${cation.id}|${anion.id} is not whitelisted`).toBe('U');
          expect(resolution.source).toBe('Ограничение области применимости вида');
          expect(resolution.description).toContain('подтверждены только пары');
          expect(resolution.normalizedSolubility).toBeNull();
          expect(resolution.concreteSolubility).toBeNull();
        }
      }
    }
    expect(restrictedPairCount).toBeGreaterThan(100);
  });

  it('does not infer aqueous statuses for unverified formal solid-state anion pairs', () => {
    for (const id of ['O2', 'N3', 'Hminus', 'O2_peroxide', 'BO3']) {
      expect(getAnionById(id)?.speciesKind, `${id} is a formal solid-state unit`).toBe('solid-state-ion');
    }

    const unknownPairs = [
      ['N2H5', 'O2'],
      ['Be2', 'O2'],
      ['Ga3', 'O2'],
      ['Ti4', 'O2'],
      ['La3', 'O2'],
      ['Cr2', 'O2'],
      ['Be2', 'N3'],
      ['V3', 'N3'],
      ['La3', 'N3'],
      ['Pd2', 'N3'],
      ['Zn2', 'Hminus'],
      ['Zn2', 'O2_peroxide'],
      ['Mg2', 'BO3'],
      ['Rb1', 'BO3'],
      ['Cs1', 'BO3'],
      ['Rb1', 'C2_carbide'],
      ['Cs1', 'C2_carbide'],
    ] as const;
    for (const [cationId, anionId] of unknownPairs) {
      const resolution = resolveSolubility(getCationById(cationId), getAnionById(anionId));
      expect(resolution.status, `${cationId}|${anionId}`).toBe('U');
      expect(resolution.normalizedSolubility).toBeNull();
    }

    const retainedReactionPairs = [
      ['Li1', 'N3'], ['Na1', 'N3'], ['Ca2', 'N3'], ['Mg2', 'N3'], ['Al3', 'N3'],
      ['Li1', 'Hminus'], ['Na1', 'Hminus'], ['K1', 'Hminus'], ['Ba2', 'Hminus'], ['Ca2', 'Hminus'], ['Al3', 'Hminus'],
      ['Ca2', 'C2_carbide'],
      ['Li1', 'P3'], ['Na1', 'P3'], ['K1', 'P3'], ['Ba2', 'P3'], ['Ca2', 'P3'], ['Mg2', 'P3'], ['Al3', 'P3'], ['Zn2', 'P3'],
    ] as const;
    for (const [cationId, anionId] of retainedReactionPairs) {
      expect(resolveSolubility(getCationById(cationId), getAnionById(anionId)).status, `${cationId}|${anionId}`).toBe('R');
    }
    expect(resolveSolubility(getCationById('K1'), getAnionById('O2_peroxide')).status).toBe('U');
    expect(resolveSolubility(getCationById('Na1'), getAnionById('BO3')).status).toBe('U');
    expect(resolveSolubility(getCationById('H1'), getAnionById('O2_peroxide')).status).toBe('P');
    expect(resolveSolubility(getCationById('H1'), getAnionById('O2')).status).toBe('W');
    expect(resolveSolubility(getCationById('H1'), getAnionById('N3')).productFormula).toBe('NH₃');
    expect(getSolidCompoundSpecies('Ca3N2')?.phase).toBe('solid');
    expect(getSolidCompoundSpecies('CaH2')?.phase).toBe('solid');
    expect(getSolidCompoundSpecies('Ca3P2')?.phase).toBe('solid');

    const borate = getAnionById('BO3')!;
    expect(borate.speciesKind).toBe('solid-state-ion');
    expect(borate.speciesContext?.phase).toBe('solid');
    expect(borate.speciesContext?.conditions).toContain('не является универсальным водным ионом');
    expect(borate.speciesContext?.sourceUrl).toContain('pubs.rsc.org');
  });
});
