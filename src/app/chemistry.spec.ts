import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_RULES,
  ACTIVITY_SERIES,
  ANIONS,
  buildActivityIntervalLanes,
  buildCompoundFormula,
  CATIONS,
  createDefaultConfig,
  FIPI_ANION_IDS,
  FIPI_CATION_IDS,
  gcd,
  getAnionById,
  getCationById,
  getMaxRuleLevel,
  parseFormulaTokens,
  resolveSolubility,
  sanitizePersistedConfig,
  validateCustomIon,
  type Anion,
  type Cation,
} from './chemistry';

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
    expect(resolveSolubility(getCationById('Cr3'), getAnionById('I1')).status).toBe('U');

    const water = resolveSolubility(getCationById('H1'), getAnionById('OH1'));
    expect(water.status).toBe('W');
    expect(water.mark).toBe('');
  });

  it('preserves FIPI 2027 verified corrections (Sn2+ + NO3- = R, Cu2+ + CO3 2- = N)', () => {
    expect(resolveSolubility(getCationById('Sn2'), getAnionById('NO3')).status).toBe('R');
    expect(resolveSolubility(getCationById('Cu2'), getAnionById('CO3')).status).toBe('N');
  });

  it('gives priority to explicit exceptions over general rules and distinguishes U from N', () => {
    const ag1 = getCationById('Ag1');
    const oh1 = getAnionById('OH1');
    const agOh = resolveSolubility(ag1, oh1);
    expect(agOh.status).toBe('R');
    expect(agOh.source).toBe('Исключение справочника');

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
  it('recalculates P/M/N solubility using global thresholds without altering R/U/W', () => {
    const ca2 = getCationById('Ca2');
    const so4 = getAnionById('SO4'); // Base M (~0.53)
    const na1 = getCationById('Na1');
    const cl1 = getAnionById('Cl1'); // Base P (~0.91)
    const al3 = getCationById('Al3');
    const s2 = getAnionById('S2'); // Base R (0)
    const h1 = getCationById('H1');
    const oh1 = getAnionById('OH1'); // Base W (null)

    expect(resolveSolubility(ca2, so4, { insoluble: 0.15, soluble: 0.45 }).status).toBe('P');
    expect(resolveSolubility(ca2, so4, { insoluble: 0.6, soluble: 0.85 }).status).toBe('N');
    expect(resolveSolubility(na1, cl1, { insoluble: 0.25, soluble: 0.95 }).status).toBe('M');
    expect(resolveSolubility(al3, s2, { insoluble: 0.05, soluble: 0.1 }).status).toBe('R');
    expect(resolveSolubility(h1, oh1, { insoluble: 0.05, soluble: 0.1 }).status).toBe('W');
  });

  it('provides normalized 0..1 and concrete solubility values for every compound', () => {
    const hno3 = resolveSolubility(getCationById('H1'), getAnionById('NO3'));
    const nacl = resolveSolubility(getCationById('Na1'), getAnionById('Cl1'));
    const kclo4 = resolveSolubility(getCationById('K1'), getAnionById('ClO4'));
    const caso4 = resolveSolubility(getCationById('Ca2'), getAnionById('SO4'));
    const baso4 = resolveSolubility(getCationById('Ba2'), getAnionById('SO4'));
    const al2s3 = resolveSolubility(getCationById('Al3'), getAnionById('S2'));
    const cri3 = resolveSolubility(getCationById('Cr3'), getAnionById('I1'));
    const water = resolveSolubility(getCationById('H1'), getAnionById('OH1'));

    expect(hno3.normalizedSolubility).toBe(1);
    expect(nacl.normalizedSolubility).toBeGreaterThan(kclo4.normalizedSolubility!);
    expect(kclo4.normalizedSolubility).toBeGreaterThanOrEqual(0.75);
    expect(caso4.normalizedSolubility).toBeGreaterThanOrEqual(0.25);
    expect(caso4.normalizedSolubility).toBeLessThan(0.75);
    expect(baso4.normalizedSolubility).toBeGreaterThan(0);
    expect(baso4.normalizedSolubility).toBeLessThan(0.25);
    expect(al2s3.normalizedSolubility).toBe(0);
    expect(cri3.normalizedSolubility).toBeNull();
    expect(water.normalizedSolubility).toBeNull();

    expect(nacl.concreteSolubility).toContain('г / 100 г H₂O');
    expect(baso4.concreteSolubility).toContain('г / 1000 г H₂O');
    expect(al2s3.concreteSolubility).toContain('разлагается');

    // Individual compound differentiation at threshold 0.85: KClO4 becomes M while NaCl stays P
    expect(resolveSolubility(getCationById('K1'), getAnionById('ClO4'), { insoluble: 0.25, soluble: 0.85 }).status).toBe('M');
    expect(resolveSolubility(getCationById('Na1'), getAnionById('Cl1'), { insoluble: 0.25, soluble: 0.85 }).status).toBe('P');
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

  it('includes all extended sulfur, halogen, and phosphorus oxoanions, Fe6+, PH3, and scientific references', () => {
    const requiredAnionIds = [
      'S2', 'HS1', 'SO3', 'HSO3', 'SO4', 'HSO4', 'S2O3',
      'S2O5', 'S2O7', 'S2O4', 'S2O6', 'S4O6', 'SO5', 'S2O8',
      'F1', 'HF2', 'Cl1', 'ClO1', 'ClO2', 'ClO3', 'ClO4',
      'Br1', 'BrO1', 'BrO2', 'BrO3', 'BrO4',
      'I1', 'IO1', 'IO3', 'IO4', 'IO6',
      'H2PO2', 'HPO3', 'H2PO3', 'PO4', 'HPO4', 'H2PO4',
      'PO3_meta', 'P2O7', 'P3O10', 'P2O6',
    ];
    for (const id of requiredAnionIds) {
      expect(getAnionById(id), `Missing anion ${id}`).not.toBeNull();
    }

    const fe6 = getCationById('Fe6')!;
    expect(fe6).not.toBeNull();
    expect(fe6.charge).toBe(6);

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
    expect(gan.status).toBe('N');
    expect(gan.systematicName).toBe('нитрид галлия');
    expect(gan.referenceArticle).toContain('GaN');
    expect(gan.referenceUrl).toContain('doi.org');

    const inp = resolveSolubility(in3, getAnionById('P3')!);
    expect(inp.status).toBe('N');
    expect(inp.referenceArticle).toContain('Indium Phosphide');
    expect(inp.referenceUrl).toContain('doi.org');

    const ph3 = resolveSolubility(h1, getAnionById('P3')!);
    expect(ph3.status).toBe('M');
    expect(ph3.systematicName).toContain('фосфин');
    expect(ph3.referenceArticle).toContain('Phosphine');

    const kbro4 = resolveSolubility(k1, getAnionById('BrO4')!);
    expect(kbro4.status).toBe('P');
    expect(kbro4.referenceArticle).toContain('Appelman');

    const kio4 = resolveSolubility(k1, getAnionById('IO4')!);
    expect(kio4.status).toBe('M');
    expect(kio4.referenceArticle).toContain('Metaperiodate');

    const mnso3 = resolveSolubility(mn2, getAnionById('SO3')!);
    expect(mnso3.status).toBe('U');
    expect(mnso3.systematicName).toBe('сульфит марганца(II)');
    expect(mnso3.referenceArticle).toContain('MnSO₃');

    const fe6oh = resolveSolubility(fe6, getAnionById('OH1')!);
    expect(fe6oh.status).toBe('R');
    expect(fe6oh.referenceArticle).toContain('Ferrates');

    const kfeo4 = resolveSolubility(k1, getAnionById('FeO4')!);
    expect(kfeo4.status).toBe('P');
    expect(kfeo4.systematicName).toBe('феррат(VI) калия');
  });

  it('dramatically reduces excessive unknown (?) entries across non-FIPI ions and normalizes tableFontSize', () => {
    let nonFipiTotal = 0;
    let nonFipiUnknown = 0;
    for (const c of CATIONS) {
      for (const a of ANIONS) {
        const res = resolveSolubility(c, a);
        if (res.source !== 'Официальная таблица ФИПИ') {
          nonFipiTotal += 1;
          if (res.status === 'U') {
            nonFipiUnknown += 1;
          }
        }
      }
    }
    expect(nonFipiUnknown / nonFipiTotal).toBeLessThan(0.06);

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
