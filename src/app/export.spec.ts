import { describe, expect, it } from 'vitest';
import {
  ACTIVITY_RULES,
  ACTIVITY_SERIES,
  buildActivityIntervalLanes,
  buildCompoundFormula,
  getAnionById,
  getCationById,
  resolveSolubility,
} from './chemistry';
import {
  buildCsvBytes,
  buildCsvContent,
  buildDocxBytes,
  collectTrivialReferenceEntries,
  pdfFromJpegBytes,
  pdfFromPages,
  zipStore,
  type ExportSheetInput,
} from './export';

function buildSampleExportInput(): ExportSheetInput {
  const h1 = getCationById('H1')!;
  const na1 = getCationById('Na1')!;
  const ag1 = getCationById('Ag1')!;
  const oh1 = getAnionById('OH1')!;
  const cl1 = getAnionById('Cl1')!;

  const cations = [h1, na1, ag1];
  const anions = [oh1, cl1];
  const rows = anions.map((anion) => ({
    anion,
    cells: cations.map((cation) => ({
      cation,
      anion,
      formula: buildCompoundFormula(cation, anion),
      solubility: resolveSolubility(cation, anion),
      bgColor: '#FFFFFF',
      textColor: '#18181B',
    })),
  }));

  return {
    cations,
    rows,
    showFormulas: true,
    showSolubilityColors: true,
    showActivitySeries: true,
    showActivityIntervals: true,
    activitySeries: ACTIVITY_SERIES,
    activityLanes: buildActivityIntervalLanes(ACTIVITY_SERIES, ACTIVITY_RULES),
    statusBgMap: { P: '#FFFFFF', M: '#FEF6DF', N: '#FBEAE7', R: '#EFECE7', U: '#F0F1F4', W: '#FFFFFF' },
  };
}

describe('Export Builders — Word (.docx), PDF (.pdf) & CSV (.csv)', () => {
  it('creates valid stored ZIP archive bytes with PK headers', () => {
    const zip = zipStore([['hello.txt', 'Привет']]);
    expect(zip[0]).toBe(0x50); // 'P'
    expect(zip[1]).toBe(0x4b); // 'K'
    expect(zip[2]).toBe(0x03);
    expect(zip[3]).toBe(0x04);
    const decoded = new TextDecoder().decode(zip);
    expect(decoded).toContain('hello.txt');
    expect(decoded).toContain('Привет');
  });

  it('builds a valid Word OOXML (.docx) package containing table, legend without water, and intervals', () => {
    const docx = buildDocxBytes(buildSampleExportInput());
    expect(docx[0]).toBe(0x50);
    expect(docx[1]).toBe(0x4b);

    const decoded = new TextDecoder().decode(docx);
    const plainXmlText = decoded.replace(/<[^>]+>/g, '');
    expect(decoded).toContain('[Content_Types].xml');
    expect(decoded).toContain('word/document.xml');
    expect(plainXmlText).toContain('РАСТВОРИМОСТЬ КИСЛОТ, СОЛЕЙ И ОСНОВАНИЙ В ВОДЕ');
    expect(plainXmlText).toContain('AgCl');
    expect(plainXmlText).toContain('РЯД АКТИВНОСТИ МЕТАЛЛОВ / ЭЛЕКТРОХИМИЧЕСКИЙ РЯД НАПРЯЖЕНИЙ');
    expect(plainXmlText).toContain('(H₂)');
    expect(plainXmlText).toContain('активность металлов уменьшается');
    expect(plainXmlText).not.toContain('активность металлов уменьшается →');
    expect(decoded).toContain('w:pBdr');
    expect(plainXmlText).toContain('Вытесняют H₂');
    expect(plainXmlText).not.toContain('вода (H⁺ + OH⁻)');
  });

  it('builds a valid PDF 1.4 byte stream wrapping JPEG image bytes', () => {
    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const pdf = pdfFromJpegBytes(fakeJpeg, 800, 600, 841.89, 595.28);
    const text = new TextDecoder().decode(pdf);

    expect(text.startsWith('%PDF-1.4')).toBe(true);
    expect(text).toContain('/Filter /DCTDecode');
    expect(text).toContain('/Width 800');
    expect(text).toContain('/Height 600');
    expect(text.trimEnd().endsWith('%%EOF')).toBe(true);
  });

  it('builds UTF-8 BOM CSV output with blank water cell, legend, activity series, and formula-injection protection', () => {
    const base = buildSampleExportInput();
    const csv = buildCsvContent(base);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('РАСТВОРИМОСТЬ КИСЛОТ, СОЛЕЙ И ОСНОВАНИЙ В ВОДЕ');
    expect(csv).toContain('OH⁻,,Р (NaOH),— (AgOH) [продукт: Ag₂O]');
    expect(csv).toContain('Cl⁻,Р (HCl),Р (NaCl),Н (AgCl)');
    expect(csv).toContain('—,в водной среде разлагается');
    expect(csv).toContain('Ряд активности металлов / Электрохимический ряд напряжений');
    expect(csv).toContain('(H₂)');

    const bytes = buildCsvBytes(base);
    expect(bytes[0]).toBe(0xef);
    expect(bytes[1]).toBe(0xbb);
    expect(bytes[2]).toBe(0xbf);

    const dangerousInput: ExportSheetInput = {
      ...base,
      cations: [{ ...base.cations[0], symbol: '=CMD()' }],
    };
    const safeCsv = buildCsvContent(dangerousInput);
    expect(safeCsv).toContain("'=CMD()⁺");
  });

  it('applies custom paper size, portrait orientation, font, and dark theme in Word (.docx)', async () => {
    const { getThemeDefinition } = await import('./chemistry');
    const base = buildSampleExportInput();
    const docx = buildDocxBytes({
      ...base,
      paperSize: 'A3',
      orientation: 'portrait',
      wordFont: 'Georgia',
      theme: getThemeDefinition('dark'),
    });
    const decoded = new TextDecoder().decode(docx);
    expect(decoded).toContain('w:orient="portrait"');
    expect(decoded).toContain('w:w="16838" w:h="23811"');
    expect(decoded).toContain('w:ascii="Georgia"');
    expect(decoded).toContain('202321');
  });

  it('omits axis label clutter in Word (.docx), uses clean boxed legend, and scales interval label font size', () => {
    const base = buildSampleExportInput();
    const scaledRules = ACTIVITY_RULES.map((rule, idx) =>
      idx === 0 ? { ...rule, fontSize: 16 } : rule,
    );
    const docx = buildDocxBytes({
      ...base,
      activityLanes: buildActivityIntervalLanes(ACTIVITY_SERIES, scaledRules),
    });
    const decoded = new TextDecoder().decode(docx);

    expect(decoded).not.toContain('АНИОНЫ ↓');
    expect(decoded).not.toContain('КАТИОНЫ →');
    expect(decoded).toContain('«Р» – растворяется (&gt; 1 г на 100 г H₂O);');
    // Rule 0 (16 px / 9.5 px * 11 half-pt -> 19 half-pt)
    expect(decoded).toContain('w:sz w:val="19"');
  });

  it('exports Trivial Names Reference directory separately in Word, CSV, and multi-page PDF', () => {
    const base = buildSampleExportInput();
    const entries = collectTrivialReferenceEntries(base);
    expect(entries.some((e) => e.trivialName === 'поваренная соль (галит)')).toBe(true);
    expect(entries.some((e) => e.formulaText === 'H₂O')).toBe(false);

    const docx = buildDocxBytes(base);
    const docxPlain = new TextDecoder().decode(docx).replace(/<[^>]+>/g, '');
    expect(docxPlain).toContain('СПРАВОЧНИК ТРИВИАЛЬНЫХ НАЗВАНИЙ ВЕЩЕСТВ');
    expect(docxPlain).toContain('поваренная соль (галит)');
    expect(docxPlain).toContain('роговое серебро (хлораргирит)');

    const csv = buildCsvContent(base);
    expect(csv).toContain('Справочник тривиальных названий веществ');
    expect(csv).toContain('поваренная соль (галит)');

    const fakeJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0xff, 0xd9]);
    const multiPdf = pdfFromPages([
      { jpegBytes: fakeJpeg, pixelWidth: 800, pixelHeight: 600, pageWidthPt: 841.89, pageHeightPt: 595.28 },
      { jpegBytes: fakeJpeg, pixelWidth: 800, pixelHeight: 600, pageWidthPt: 841.89, pageHeightPt: 595.28 },
    ]);
    const pdfText = new TextDecoder().decode(multiPdf);
    expect(pdfText).toContain('/Count 2');
  });

  it('renders contrast theme in Word (.docx) with zero header/cell shading and scales font sizes with tableFontSize', async () => {
    const { getThemeDefinition } = await import('./chemistry');
    const base = buildSampleExportInput();
    const contrastInput: ExportSheetInput = {
      ...base,
      theme: getThemeDefinition('contrast'),
      rows: base.rows.map((row) => ({
        ...row,
        cells: row.cells.map((cell) => ({ ...cell, bgColor: '#FBEAE7', textColor: '#123456' })),
      })),
    };
    const contrastDocx = new TextDecoder().decode(buildDocxBytes(contrastInput));
    expect(contrastDocx).not.toContain('E6E6E6');
    expect(contrastDocx).not.toContain('FBEAE7');
    expect(contrastDocx).toContain('w:fill="FFFFFF"');

    const defaultDocx = new TextDecoder().decode(buildDocxBytes({ ...base, tableFontSize: 13 }));
    const largeDocx = new TextDecoder().decode(buildDocxBytes({ ...base, tableFontSize: 18 }));
    const compactDocx = new TextDecoder().decode(
      buildDocxBytes({ ...base, tableFontSize: 13, densityMode: 'compact', showFormulas: false }),
    );
    expect(defaultDocx).toContain('w:sz w:val="20"');
    expect(largeDocx).toContain('w:sz w:val="28"');
    expect(compactDocx).toContain('w:trHeight w:val="180"');
    expect(contrastDocx).toContain('<w:b/>');
  });
});

  it('omits the unknown (?) legend line from Word, PDF and CSV when no cell is unknown', () => {
    const base = buildSampleExportInput();
    // Sample cells (H+, Na+, Ag+ × OH-, Cl-) are all known statuses, so no '?' entry.
    const docxPlain = new TextDecoder().decode(buildDocxBytes(base)).replace(/<[^>]+>/g, '');
    expect(docxPlain).not.toContain('«?» – нет достоверных сведений');
    expect(docxPlain).toContain('«Р» – растворяется');
    const csv = buildCsvContent(base);
    expect(csv).not.toContain('?,нет достоверных сведений');
    expect(csv).toContain('—,в водной среде разлагается');

    // With an unknown pair present (Cu(I) sulfate is unrecorded), the '?' entry is back.
    const cu1 = getCationById('Cu1');
    const so4 = getAnionById('SO4');
    const withUnknown: ExportSheetInput = {
      ...base,
      rows: [
        ...base.rows,
        {
          anion: so4!,
          cells: [
            {
              cation: cu1!,
              anion: so4!,
              formula: buildCompoundFormula(cu1!, so4!),
              solubility: resolveSolubility(cu1, so4),
              bgColor: '#FFFFFF',
              textColor: '#18181B',
            },
          ],
        },
      ],
    };
    expect(withUnknown.rows.flatMap((r) => r.cells).some((c) => c.solubility.status === 'U')).toBe(true);
    const docxWithUnknown = new TextDecoder().decode(buildDocxBytes(withUnknown)).replace(/<[^>]+>/g, '');
    expect(docxWithUnknown).toContain('«?» – нет достоверных сведений');
    expect(buildCsvContent(withUnknown)).toContain('?,нет достоверных сведений');
  });
