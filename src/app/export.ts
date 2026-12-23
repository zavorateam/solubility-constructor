import {
  DEFAULT_ACTIVITY_LABEL_FONT_SIZE,
  DEFAULT_TABLE_FONT_SIZE,
  formatChargeSuperscript,
  getAnionDisplayTokens,
  getCationDisplayTokens,
  getFontOption,
  getThemeDefinition,
  normalizeTableFontSize,
  PAPER_SIZES_MM,
  PAPER_SIZES_TWIPS,
  type ActivityIntervalLane,
  type ActivityMetal,
  type Anion,
  type Cation,
  type CompoundFormulaResult,
  type DensityMode,
  type FormulaToken,
  type PaperOrientation,
  type PaperSize,
  type SolubilityResolution,
  type ThemeDefinition,
} from './chemistry';

export interface ExportCellData {
  readonly cation: Cation;
  readonly anion: Anion;
  readonly formula: CompoundFormulaResult;
  readonly solubility: SolubilityResolution;
  readonly bgColor: string;
  readonly textColor: string;
}

export interface ExportRowData {
  readonly anion: Anion;
  readonly cells: readonly ExportCellData[];
}

export interface ExportSheetInput {
  readonly cations: readonly Cation[];
  readonly rows: readonly ExportRowData[];
  readonly showFormulas: boolean;
  readonly showSolubilityColors: boolean;
  readonly showActivitySeries: boolean;
  readonly showActivityIntervals: boolean;
  readonly activitySeries: readonly ActivityMetal[];
  readonly activityLanes: readonly ActivityIntervalLane[];
  readonly statusBgMap: Readonly<Record<string, string>>;
  readonly paperSize?: PaperSize;
  readonly orientation?: PaperOrientation;
  readonly densityMode?: DensityMode;
  readonly fontCss?: string;
  readonly wordFont?: string;
  readonly tableFontSize?: number;
  readonly theme?: ThemeDefinition;
}

export interface TrivialReferenceEntry {
  readonly key: string;
  readonly formulaText: string;
  readonly formulaTokens: readonly FormulaToken[];
  readonly cationLabel: string;
  readonly anionLabel: string;
  readonly trivialName: string;
  readonly statusMark: string;
  readonly isCustom: boolean;
}

/** True when any exported cell has the unknown ('U') status. */
export function hasUnknownCells(input: ExportSheetInput): boolean {
  return input.rows.some((row) => row.cells.some((cell) => cell.solubility.status === 'U'));
}

export function collectTrivialReferenceEntries(input: ExportSheetInput): readonly TrivialReferenceEntry[] {
  const seen = new Set<string>();
  const entries: TrivialReferenceEntry[] = [];
  for (const row of input.rows) {
    for (const cell of row.cells) {
      if (cell.solubility.status === 'W') {
        continue;
      }
      const trivial = cell.solubility.trivialName?.trim();
      if (!trivial) {
        continue;
      }
      const dedupeKey = `${cell.cation.id}|${cell.anion.id}`;
      if (seen.has(dedupeKey)) {
        continue;
      }
      seen.add(dedupeKey);
      entries.push({
        key: dedupeKey,
        formulaText: cell.formula.isValid
          ? cell.formula.plainText
          : `${formatCationText(cell.cation)} + ${formatAnionText(cell.anion)}`,
        formulaTokens: cell.formula.isValid ? cell.formula.tokens : [],
        cationLabel: `${cell.cation.name} (${formatCationText(cell.cation)})`,
        anionLabel: `${cell.anion.name} (${formatAnionText(cell.anion)})`,
        trivialName: trivial,
        statusMark: cell.solubility.mark || '—',
        isCustom: Boolean(cell.solubility.trivialNameIsCustom),
      });
    }
  }
  entries.sort((a, b) => a.trivialName.localeCompare(b.trivialName, 'ru'));
  return entries;
}

const SUBSCRIPT_DIGITS: Readonly<Record<string, string>> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
};

const SUPERSCRIPT_CHARS: Readonly<Record<string, string>> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '−': '⁻',
  '-': '⁻',
};

function toSubscriptText(input: string): string {
  return input
    .split('')
    .map((ch) => SUBSCRIPT_DIGITS[ch] ?? ch)
    .join('');
}

function toSuperscriptText(input: string): string {
  return input
    .split('')
    .map((ch) => SUPERSCRIPT_CHARS[ch] ?? ch)
    .join('');
}

export function formatCationText(cation: Cation): string {
  const charge = toSuperscriptText(formatChargeSuperscript(cation.charge));
  return `${toSubscriptText(cation.symbol)}${charge}`;
}

export function formatAnionText(anion: Anion): string {
  const charge = toSuperscriptText(formatChargeSuperscript(anion.charge));
  return `${toSubscriptText(anion.formula)}${charge}`;
}

function xmlEscape(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function wordHex(value: string, fallback = 'FFFFFF'): string {
  let hex = value.trim().replace(/^#/, '').toUpperCase();
  if (hex.length === 3) {
    hex = hex
      .split('')
      .map((ch) => `${ch}${ch}`)
      .join('');
  }
  return /^[0-9A-F]{6}$/.test(hex) ? hex : fallback;
}

function wordRun(
  text: string,
  opts: {
    readonly bold?: boolean;
    readonly size?: number;
    readonly color?: string;
    readonly font?: string;
    readonly italic?: boolean;
    readonly vertAlign?: 'superscript' | 'subscript';
  } = {},
): string {
  const bold = opts.bold ?? false;
  const italic = opts.italic ?? false;
  const size = opts.size ?? 18;
  const color = wordHex(opts.color ?? '18181B', '18181B');
  const font = opts.font ?? 'Times New Roman';
  const vertAlignXml = opts.vertAlign ? `<w:vertAlign w:val="${opts.vertAlign}"/>` : '';
  const rpr = `<w:rPr>${bold ? '<w:b/>' : ''}${italic ? '<w:i/>' : ''}<w:color w:val="${color}"/><w:sz w:val="${size}"/><w:szCs w:val="${size}"/><w:rFonts w:ascii="${xmlEscape(font)}" w:hAnsi="${xmlEscape(font)}" w:eastAsia="${xmlEscape(font)}"/>${vertAlignXml}</w:rPr>`;
  return text
    .split('\n')
    .map((part, index) => `${index > 0 ? '<w:br/>' : ''}<w:r>${rpr}<w:t xml:space="preserve">${xmlEscape(part)}</w:t></w:r>`)
    .join('');
}

function wordTokensRuns(
  tokens: readonly FormulaToken[],
  chargeSup: string | null,
  opts: {
    readonly bold?: boolean;
    readonly size?: number;
    readonly color?: string;
    readonly font?: string;
  } = {},
): string {
  const runs: string[] = [];
  for (const token of tokens) {
    if (token.text) {
      runs.push(wordRun(token.text, opts));
    }
    if (token.sub) {
      runs.push(wordRun(token.sub, { ...opts, vertAlign: 'subscript' }));
    }
  }
  if (chargeSup) {
    runs.push(wordRun(chargeSup, { ...opts, vertAlign: 'superscript' }));
  }
  return runs.join('');
}

interface WordCellMargins {
  readonly top?: number;
  readonly right?: number;
  readonly bottom?: number;
  readonly left?: number;
}

function wordCell(
  text: string,
  opts: {
    readonly fill?: string;
    readonly bold?: boolean;
    readonly width?: number;
    readonly align?: 'left' | 'center' | 'right';
    readonly font?: string;
    readonly size?: number;
    readonly color?: string;
    readonly span?: number;
    readonly border?: string;
    readonly borderMode?: 'box' | 'none' | 'bottom' | 'outer-top' | 'outer-bottom';
    readonly lineRule?: number;
    readonly margins?: WordCellMargins;
    readonly customRuns?: string;
    readonly customParagraphs?: string;
  } = {},
): string {
  const width = opts.width ?? 900;
  const span = opts.span ?? 1;
  const border = wordHex(opts.border ?? '18181B', '18181B');
  const fill = opts.fill ? wordHex(opts.fill, 'FFFFFF') : '';
  const shade = fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : '';
  const gridSpan = span > 1 ? `<w:gridSpan w:val="${span}"/>` : '';
  const borderMode = opts.borderMode ?? 'box';
  const bordersXml =
    borderMode === 'none'
      ? '<w:tcBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/></w:tcBorders>'
      : borderMode === 'bottom'
        ? `<w:tcBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="single" w:sz="8" w:color="${border}"/><w:right w:val="none"/></w:tcBorders>`
        : borderMode === 'outer-top'
          ? `<w:tcBorders><w:top w:val="single" w:sz="12" w:color="${border}"/><w:left w:val="single" w:sz="12" w:color="${border}"/><w:bottom w:val="single" w:sz="10" w:color="${border}"/><w:right w:val="single" w:sz="12" w:color="${border}"/></w:tcBorders>`
          : borderMode === 'outer-bottom'
            ? `<w:tcBorders><w:top w:val="single" w:sz="10" w:color="${border}"/><w:left w:val="single" w:sz="12" w:color="${border}"/><w:bottom w:val="single" w:sz="12" w:color="${border}"/><w:right w:val="single" w:sz="12" w:color="${border}"/></w:tcBorders>`
            : `<w:tcBorders><w:top w:val="single" w:sz="4" w:color="${border}"/><w:left w:val="single" w:sz="4" w:color="${border}"/><w:bottom w:val="single" w:sz="4" w:color="${border}"/><w:right w:val="single" w:sz="4" w:color="${border}"/></w:tcBorders>`;
  const mar = opts.margins;
  const marXml = mar
    ? `<w:tcMar>${mar.top !== undefined ? `<w:top w:w="${mar.top}" w:type="dxa"/>` : ''}${mar.left !== undefined ? `<w:left w:w="${mar.left}" w:type="dxa"/>` : ''}${mar.bottom !== undefined ? `<w:bottom w:w="${mar.bottom}" w:type="dxa"/>` : ''}${mar.right !== undefined ? `<w:right w:w="${mar.right}" w:type="dxa"/>` : ''}</w:tcMar>`
    : '';
  const lineSpacing = opts.lineRule ?? 205;
  const paragraphsXml =
    opts.customParagraphs ??
    `<w:p><w:pPr><w:jc w:val="${opts.align ?? 'center'}"/><w:spacing w:before="0" w:after="0" w:line="${lineSpacing}" w:lineRule="auto"/></w:pPr>${
      opts.customRuns ??
      wordRun(text, {
        bold: opts.bold,
        size: opts.size,
        font: opts.font,
        color: opts.color,
      })
    }</w:p>`;
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${gridSpan}${shade}<w:vAlign w:val="center"/>${bordersXml}${marXml}</w:tcPr>${paragraphsXml}</w:tc>`;
}

function docxRow(cells: readonly string[], height = 240): string {
  return `<w:tr><w:trPr><w:trHeight w:val="${height}" w:hRule="atLeast"/></w:trPr>${cells.join('')}</w:tr>`;
}

const CRC32_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const byte of bytes) {
    c = CRC32_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function u16(n: number): Uint8Array {
  return new Uint8Array([n & 0xff, (n >>> 8) & 0xff]);
}

function u32(n: number): Uint8Array {
  return new Uint8Array([n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff]);
}

function joinChunks(chunks: readonly Uint8Array[]): Uint8Array {
  const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const out = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

export function zipStore(files: readonly (readonly [string, string | Uint8Array])[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  const now = new Date();
  const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  const dosDate = ((Math.max(1980, now.getFullYear()) - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

  for (const [name, content] of files) {
    const nameBytes = encoder.encode(name);
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    const checksum = crc32(data);

    const localHeader = joinChunks([
      u32(0x04034b50),
      u16(20),
      u16(0x0800),
      u16(0),
      u16(dosTime),
      u16(dosDate),
      u32(checksum),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      nameBytes,
    ]);
    localParts.push(localHeader, data);

    const centralHeader = joinChunks([
      u32(0x02014b50),
      u16(20),
      u16(20),
      u16(0x0800),
      u16(0),
      u16(dosTime),
      u16(dosDate),
      u32(checksum),
      u32(data.length),
      u32(data.length),
      u16(nameBytes.length),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      nameBytes,
    ]);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDir = joinChunks(centralParts);
  const localBytes = joinChunks(localParts);
  const eocd = joinChunks([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(files.length),
    u16(files.length),
    u32(centralDir.length),
    u32(localBytes.length),
    u16(0),
  ]);

  return joinChunks([localBytes, centralDir, eocd]);
}

export function buildDocxBytes(input: ExportSheetInput): Uint8Array {
  const theme = input.theme ?? getThemeDefinition('ege');
  const isContrast = theme.id === 'contrast';
  const font = input.wordFont ?? getFontOption('Times New Roman').wordFont;
  const paper = wordHex(theme.paper, 'FFFFFF');
  const headerCellFill = theme.id === 'ege' || isContrast ? paper : wordHex(theme.headerBg, 'F4F3EE');
  const ink = wordHex(theme.ink, '18181B');
  const border = wordHex(theme.lineStrong, '18181B');

  const tableFontPt = normalizeTableFontSize(input.tableFontSize);
  const fontScale = tableFontPt / DEFAULT_TABLE_FONT_SIZE;
  const scaleHalfPt = (baseHalfPt: number, min = 10, max = 44): number =>
    Math.max(min, Math.min(max, Math.round(baseHalfPt * fontScale)));
  const outerBorderSz = isContrast ? '16' : '12';

  const paperSize = input.paperSize ?? 'A4';
  const orientation = input.orientation ?? 'landscape';
  const baseTwips = PAPER_SIZES_TWIPS[paperSize];
  const pageWidthTwips = orientation === 'landscape' ? Math.max(baseTwips.w, baseTwips.h) : Math.min(baseTwips.w, baseTwips.h);
  const pageHeightTwips = orientation === 'landscape' ? Math.min(baseTwips.w, baseTwips.h) : Math.max(baseTwips.w, baseTwips.h);
  const usable = pageWidthTwips - 680;

  const columns = input.cations.length + 1;
  const firstRatio = (orientation === 'portrait' ? 0.11 : 0.072) * Math.max(0.95, Math.min(1.18, fontScale));
  const firstWidth = Math.max(760, Math.min(Math.round(usable * 0.24), Math.round(usable * firstRatio)));
  const otherBase = Math.floor((usable - firstWidth) / Math.max(1, columns - 1));
  const widths: number[] = [firstWidth, ...Array<number>(Math.max(0, columns - 2)).fill(otherBase)];
  if (columns > 1) {
    widths.push(usable - widths.reduce((sum, w) => sum + w, 0));
  }

  const headerHalfPt = scaleHalfPt(20, 14, 34);
  const markWithFormulaHalfPt = scaleHalfPt(20, 14, 34);
  const formulaHalfPt = scaleHalfPt(14, 10, 24);
  const markOnlyHalfPt = scaleHalfPt(24, 16, 38);
  const titleHalfPt = scaleHalfPt(26, 18, 42);
  const legendHalfPt = scaleHalfPt(19, 14, 30);
  const activityTitleHalfPt = scaleHalfPt(20, 14, 32);
  const activityMetalHalfPt = scaleHalfPt(20, 14, 32);
  const activityDirHalfPt = scaleHalfPt(18, 12, 28);
  const density = input.densityMode ?? 'standard';
  const densityRowMul = density === 'compact' ? 0.72 : density === 'large' ? 1.16 : 1;
  const rowHeightFactor = Math.max(0.85, Math.min(1.45, fontScale));
  const dataRowHeightFactor = rowHeightFactor * densityRowMul;
  const dataCellMarginY = density === 'compact' ? 5 : density === 'large' ? 16 : 12;
  const rowHeaderMarginY = density === 'compact' ? 6 : density === 'large' ? 18 : 14;

  const tableRows: string[] = [];
  tableRows.push(
    docxRow(
      [
        wordCell('РАСТВОРИМОСТЬ КИСЛОТ, СОЛЕЙ И ОСНОВАНИЙ В ВОДЕ', {
          fill: paper,
          bold: true,
          width: usable,
          span: columns,
          font,
          size: titleHalfPt,
          color: ink,
          border,
          borderMode: 'outer-top',
          margins: { top: 52, bottom: 52, left: 60, right: 60 },
        }),
      ],
      Math.round(360 * rowHeightFactor),
    ),
  );

  const headerCells = [
    wordCell('', {
      fill: headerCellFill,
      width: widths[0],
      font,
      size: headerHalfPt,
      color: ink,
      border,
      margins: { top: 24, bottom: 24, left: 72, right: 40 },
    }),
  ];
  input.cations.forEach((cation, idx) => {
    const tokens = getCationDisplayTokens(cation);
    headerCells.push(
      wordCell('', {
        fill: headerCellFill,
        width: widths[idx + 1] ?? otherBase,
        border,
        margins: { top: 24, bottom: 24, left: 16, right: 16 },
        customRuns: wordTokensRuns(tokens.parts, tokens.chargeSup, {
          bold: true,
          size: headerHalfPt,
          font,
          color: ink,
        }),
      }),
    );
  });
  tableRows.push(docxRow(headerCells, Math.round(310 * rowHeightFactor)));

  for (const row of input.rows) {
    const anionTokens = getAnionDisplayTokens(row.anion);
    const cells: string[] = [
      wordCell('', {
        fill: headerCellFill,
        width: widths[0],
        align: 'left',
        border,
        margins: { top: rowHeaderMarginY, bottom: rowHeaderMarginY, left: 84, right: 40 },
        customRuns: wordTokensRuns(anionTokens.parts, anionTokens.chargeSup, {
          bold: true,
          size: headerHalfPt,
          font,
          color: ink,
        }),
      }),
    ];

    row.cells.forEach((cell, idx) => {
      const isWater = cell.solubility.status === 'W';
      const showSec = input.showFormulas && !isWater && cell.formula.isValid;
      const cellInk = isWater || isContrast ? ink : wordHex(cell.textColor, ink);
      const cellFill = isWater || isContrast ? paper : wordHex(cell.bgColor, paper);
      const customRuns = isWater
        ? ''
        : showSec
          ? `${wordRun(cell.solubility.mark, { bold: true, size: markWithFormulaHalfPt, font, color: cellInk })}<w:br/>${wordTokensRuns(
              cell.formula.tokens,
              null,
              { bold: false, size: formulaHalfPt, font, color: cellInk },
            )}`
          : wordRun(cell.solubility.mark, { bold: true, size: markOnlyHalfPt, font, color: cellInk });

      cells.push(
        wordCell('', {
          fill: cellFill,
          width: widths[idx + 1] ?? otherBase,
          border,
          margins: { top: dataCellMarginY, bottom: dataCellMarginY, left: 14, right: 14 },
          customRuns,
          lineRule: showSec ? 195 : 210,
        }),
      );
    });
    tableRows.push(docxRow(cells, Math.round((input.showFormulas ? 320 : 250) * dataRowHeightFactor)));
  }

  if (input.cations.length > 0) {
    const tabPos = Math.round(usable * 0.44);
    const legendLines: (readonly [string, string])[] = [
      ['«Р» – растворяется (> 1 г на 100 г H₂O);', '«М» – мало растворяется (от 0,1 г до 1 г на 100 г H₂O)'],
      ['«Н» – не растворяется (меньше 0,01 г на 1000 г воды);', '«–» – в водной среде разлагается'],
    ];
    if (hasUnknownCells(input)) {
      legendLines.push(['«?» – нет достоверных сведений о существовании соединений', '']);
    }

    const legendParagraphs = legendLines
      .map(([leftText, rightText]) => {
        const rightXml = rightText
          ? `<w:r><w:tab/></w:r>${wordRun(rightText, { size: legendHalfPt, font, color: ink })}`
          : '';
        return `<w:p><w:pPr><w:tabs><w:tab w:val="left" w:pos="${tabPos}"/></w:tabs><w:spacing w:before="12" w:after="12" w:line="220" w:lineRule="auto"/></w:pPr>${wordRun(
          leftText,
          { size: legendHalfPt, font, color: ink },
        )}${rightXml}</w:p>`;
      })
      .join('');

    tableRows.push(
      docxRow(
        [
          wordCell('', {
            fill: paper,
            width: usable,
            span: columns,
            border,
            borderMode: 'outer-bottom',
            margins: { top: 60, bottom: 60, left: 110, right: 90 },
            customParagraphs: legendParagraphs,
          }),
        ],
        Math.round(560 * rowHeightFactor),
      ),
    );
  }

  const gridCols = widths.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const tableXml = `<w:tbl><w:tblPr><w:tblW w:w="${usable}" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:left w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:bottom w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:right w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:insideH w:val="single" w:sz="4" w:color="${border}"/><w:insideV w:val="single" w:sz="4" w:color="${border}"/></w:tblBorders><w:tblCellMar><w:top w:w="14" w:type="dxa"/><w:left w:w="18" w:type="dxa"/><w:bottom w:w="14" w:type="dxa"/><w:right w:w="18" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${gridCols}</w:tblGrid>${tableRows.join('')}</w:tbl>`;

  let activityXml = '';
  if (input.showActivitySeries && input.activitySeries.length > 0) {
    const metalCount = input.activitySeries.length;
    const stripRatio = input.showActivityIntervals && input.activityLanes.length > 0 ? 0.86 : 0.78;
    const stripWidth = Math.round(usable * stripRatio);
    const metalBaseW = Math.floor(stripWidth / metalCount);
    const metalWidths = input.activitySeries.map((_, idx) =>
      idx === metalCount - 1 ? stripWidth - metalBaseW * (metalCount - 1) : metalBaseW,
    );
    const activityGridCols = metalWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
    const activityRows: string[] = [];

    activityRows.push(
      docxRow(
        [
          wordCell('РЯД АКТИВНОСТИ МЕТАЛЛОВ / ЭЛЕКТРОХИМИЧЕСКИЙ РЯД НАПРЯЖЕНИЙ', {
            fill: paper,
            bold: true,
            width: stripWidth,
            span: metalCount,
            align: 'center',
            font,
            size: activityTitleHalfPt,
            color: ink,
            borderMode: 'none',
            margins: { top: 0, bottom: 16, left: 0, right: 0 },
          }),
        ],
        Math.round(220 * rowHeightFactor),
      ),
    );

    const metalCells = input.activitySeries.map((metal, idx) =>
      wordCell(metal.symbol, {
        fill: paper,
        bold: Boolean(metal.isHydrogen),
        width: metalWidths[idx],
        align: 'center',
        font,
        size: activityMetalHalfPt,
        color: ink,
        borderMode: 'none',
        margins: { top: 8, bottom: 0, left: 1, right: 1 },
      }),
    );
    activityRows.push(docxRow(metalCells, Math.round(215 * rowHeightFactor)));

    const arrowPara = `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="90" w:lineRule="auto"/><w:pBdr><w:bottom w:val="single" w:sz="10" w:space="0" w:color="${ink}"/></w:pBdr><w:tabs><w:tab w:val="right" w:pos="${stripWidth}"/></w:tabs></w:pPr><w:r><w:tab/></w:r><w:r><w:rPr><w:position w:val="-6"/><w:color w:val="${ink}"/><w:sz w:val="12"/><w:szCs w:val="12"/></w:rPr><w:t>▶</w:t></w:r></w:p>`;
    const arrowCell = `<w:tc><w:tcPr><w:tcW w:w="${stripWidth}" w:type="dxa"/><w:gridSpan w:val="${metalCount}"/><w:shd w:val="clear" w:color="auto" w:fill="${paper}"/><w:tcBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/></w:tcBorders><w:tcMar><w:top w:w="0" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tcMar></w:tcPr>${arrowPara}</w:tc>`;
    activityRows.push(docxRow([arrowCell], 95));

    activityRows.push(
      docxRow(
        [
          wordCell('активность металлов уменьшается', {
            fill: paper,
            bold: false,
            width: stripWidth,
            span: metalCount,
            align: 'center',
            font,
            size: activityDirHalfPt,
            color: ink,
            borderMode: 'none',
            margins: { top: 14, bottom: 16, left: 0, right: 0 },
          }),
        ],
        Math.round(175 * rowHeightFactor),
      ),
    );

    if (input.showActivityIntervals && input.activityLanes.length > 0) {
      for (const lane of input.activityLanes) {
        const laneCells: string[] = [];
        let col = 1;
        let maxLaneFont = DEFAULT_ACTIVITY_LABEL_FONT_SIZE;
        for (const span of lane.spans) {
          if (span.fontSize > maxLaneFont) {
            maxLaneFont = span.fontSize;
          }
          if (span.startCol > col) {
            const gapCount = span.startCol - col;
            const gapWidth = metalWidths.slice(col - 1, span.startCol - 1).reduce((s, w) => s + w, 0);
            laneCells.push(
              wordCell('', {
                fill: paper,
                width: gapWidth,
                span: gapCount,
                borderMode: 'none',
              }),
            );
            col = span.startCol;
          }
          const spanCount = Math.max(1, span.endCol - span.startCol);
          const spanWidth = metalWidths.slice(span.startCol - 1, span.endCol - 1).reduce((s, w) => s + w, 0);
          const wordHalfPt = Math.max(
            8,
            Math.min(28, Math.round((span.fontSize / DEFAULT_ACTIVITY_LABEL_FONT_SIZE) * 11)),
          );
          laneCells.push(
            wordCell(span.shortLabel, {
              fill: wordHex(blendHex(span.color, theme.paper, 0.16), paper),
              bold: true,
              width: spanWidth,
              span: spanCount,
              align: 'center',
              font,
              size: wordHalfPt,
              color: ink,
              border: wordHex(span.color, border),
              borderMode: 'box',
              margins: { top: 14, bottom: 14, left: 20, right: 20 },
            }),
          );
          col = span.endCol;
        }
        if (col <= metalCount) {
          const tailCount = metalCount - col + 1;
          const tailWidth = metalWidths.slice(col - 1).reduce((s, w) => s + w, 0);
          laneCells.push(
            wordCell('', {
              fill: paper,
              width: tailWidth,
              span: tailCount,
              borderMode: 'none',
            }),
          );
        }
        const laneHeight = Math.max(
          185,
          Math.round((maxLaneFont / DEFAULT_ACTIVITY_LABEL_FONT_SIZE) * 195),
        );
        activityRows.push(docxRow(laneCells, laneHeight));
      }
    }

    activityXml = `<w:p><w:pPr><w:spacing w:before="80" w:after="0" w:line="60" w:lineRule="auto"/></w:pPr></w:p><w:tbl><w:tblPr><w:tblW w:w="${stripWidth}" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="none"/><w:left w:val="none"/><w:bottom w:val="none"/><w:right w:val="none"/><w:insideH w:val="none"/><w:insideV w:val="none"/></w:tblBorders><w:tblCellMar><w:top w:w="8" w:type="dxa"/><w:left w:w="10" w:type="dxa"/><w:bottom w:w="8" w:type="dxa"/><w:right w:w="10" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${activityGridCols}</w:tblGrid>${activityRows.join('')}</w:tbl>`;
  }

  const trivialEntries = collectTrivialReferenceEntries(input);
  let trivialXml = '';
  if (trivialEntries.length > 0) {
    const colW0 = Math.round(usable * 0.16);
    const colW1 = Math.round(usable * 0.30);
    const colW2 = Math.round(usable * 0.44);
    const colW3 = usable - colW0 - colW1 - colW2;
    const trivialGrid = [colW0, colW1, colW2, colW3].map((w) => `<w:gridCol w:w="${w}"/>`).join('');

    const trivTitleSz = scaleHalfPt(23, 16, 38);
    const trivHeadSz = scaleHalfPt(19, 13, 32);
    const trivFormulaSz = scaleHalfPt(19, 13, 32);
    const trivIonsSz = scaleHalfPt(17, 12, 28);
    const trivNameSz = scaleHalfPt(18, 12, 30);

    const trivialRows: string[] = [];
    trivialRows.push(
      docxRow(
        [
          wordCell('СПРАВОЧНИК ТРИВИАЛЬНЫХ НАЗВАНИЙ ВЕЩЕСТВ', {
            fill: paper,
            bold: true,
            width: usable,
            span: 4,
            font,
            size: trivTitleSz,
            color: ink,
            border,
            borderMode: 'outer-top',
            margins: { top: 48, bottom: 48, left: 60, right: 60 },
          }),
        ],
        Math.round(330 * rowHeightFactor),
      ),
    );
    trivialRows.push(
      docxRow(
        [
          wordCell('Формула', { fill: headerCellFill, bold: true, width: colW0, font, size: trivHeadSz, color: ink, border }),
          wordCell('Ионы (катион / анион)', { fill: headerCellFill, bold: true, width: colW1, align: 'left', font, size: trivHeadSz, color: ink, border, margins: { left: 60, right: 60 } }),
          wordCell('Тривиальное название', { fill: headerCellFill, bold: true, width: colW2, align: 'left', font, size: trivHeadSz, color: ink, border, margins: { left: 60, right: 60 } }),
          wordCell('Статус', { fill: headerCellFill, bold: true, width: colW3, font, size: trivHeadSz, color: ink, border }),
        ],
        Math.round(280 * rowHeightFactor),
      ),
    );
    trivialEntries.forEach((entry, idx) => {
      const rowFill = isContrast ? paper : idx % 2 === 1 ? wordHex(theme.panel, paper) : paper;
      const formulaRuns =
        entry.formulaTokens.length > 0
          ? wordTokensRuns(entry.formulaTokens, null, { bold: true, size: trivFormulaSz, font, color: ink })
          : wordRun(entry.formulaText, { bold: true, size: trivFormulaSz, font, color: ink });
      const trivialText = entry.isCustom ? `${entry.trivialName} (польз.)` : entry.trivialName;
      trivialRows.push(
        docxRow(
          [
            wordCell('', { fill: rowFill, width: colW0, font, size: trivFormulaSz, color: ink, border, customRuns: formulaRuns, margins: { top: 20, bottom: 20, left: 30, right: 30 } }),
            wordCell(`${entry.cationLabel}; ${entry.anionLabel}`, { fill: rowFill, width: colW1, align: 'left', font, size: trivIonsSz, color: ink, border, margins: { top: 20, bottom: 20, left: 60, right: 60 } }),
            wordCell(trivialText, { fill: rowFill, bold: true, width: colW2, align: 'left', font, size: trivNameSz, color: ink, border, margins: { top: 20, bottom: 20, left: 60, right: 60 } }),
            wordCell(entry.statusMark, { fill: rowFill, bold: true, width: colW3, font, size: trivFormulaSz, color: ink, border }),
          ],
          Math.round(255 * rowHeightFactor),
        ),
      );
    });
    trivialXml = `<w:p><w:r><w:br w:type="page"/></w:r></w:p><w:tbl><w:tblPr><w:tblW w:w="${usable}" w:type="dxa"/><w:tblInd w:w="0" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblBorders><w:top w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:left w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:bottom w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:right w:val="single" w:sz="${outerBorderSz}" w:color="${border}"/><w:insideH w:val="single" w:sz="4" w:color="${border}"/><w:insideV w:val="single" w:sz="4" w:color="${border}"/></w:tblBorders></w:tblPr><w:tblGrid>${trivialGrid}</w:tblGrid>${trivialRows.join('')}</w:tbl>`;
  }

  const sectPr = `<w:sectPr><w:pgSz w:w="${pageWidthTwips}" w:h="${pageHeightTwips}" w:orient="${orientation}"/><w:pgMar w:top="260" w:right="340" w:bottom="260" w:left="340" w:header="100" w:footer="100" w:gutter="0"/></w:sectPr>`;
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${tableXml}${activityXml}${trivialXml}${sectPr}</w:body></w:document>`;
  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`;
  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`;

  return zipStore([
    ['[Content_Types].xml', contentTypesXml],
    ['_rels/.rels', relsXml],
    ['word/document.xml', documentXml],
  ]);
}

function blendHex(frontHex: string, backHex: string, ratio: number): string {
  const parse = (hex: string): readonly [number, number, number] => {
    const clean = wordHex(hex, 'FFFFFF');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const a = parse(frontHex);
  const b = parse(backHex);
  const mix = a.map((channel, i) => Math.round(channel * ratio + b[i] * (1 - ratio)));
  return `#${mix.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export interface PdfPageImage {
  readonly jpegBytes: Uint8Array;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
  readonly pageWidthPt: number;
  readonly pageHeightPt: number;
}

export function pdfFromPages(pages: readonly PdfPageImage[]): Uint8Array {
  const safePages = pages.length > 0 ? pages : [];
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushBytes = (bytes: Uint8Array): void => {
    chunks.push(bytes);
    byteLength += bytes.length;
  };
  const pushText = (text: string): void => pushBytes(encoder.encode(text));

  const addObj = (id: number, body: string): void => {
    offsets[id] = byteLength;
    pushText(`${id} 0 obj\n${body}\nendobj\n`);
  };

  pushText('%PDF-1.4\n%');
  pushBytes(new Uint8Array([0xe2, 0xe3, 0xcf, 0xd3]));
  pushText('\n');

  const pageRefs = safePages.map((_, idx) => `${3 + idx * 3} 0 R`).join(' ');
  addObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addObj(2, `<< /Type /Pages /Kids [${pageRefs}] /Count ${safePages.length} >>`);

  let nextId = 3;
  for (const page of safePages) {
    const pageId = nextId;
    const imgId = nextId + 1;
    const contentId = nextId + 2;
    nextId += 3;

    addObj(
      pageId,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${page.pageWidthPt.toFixed(3)} ${page.pageHeightPt.toFixed(3)}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`,
    );

    offsets[imgId] = byteLength;
    pushText(
      `${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${page.pixelWidth} /Height ${page.pixelHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpegBytes.length} >>\nstream\n`,
    );
    pushBytes(page.jpegBytes);
    pushText('\nendstream\nendobj\n');

    const contentBytes = encoder.encode(
      `q\n${page.pageWidthPt.toFixed(3)} 0 0 ${page.pageHeightPt.toFixed(3)} 0 0 cm\n/Im0 Do\nQ`,
    );
    offsets[contentId] = byteLength;
    pushText(`${contentId} 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushText('\nendstream\nendobj\n');
  }

  const totalObjs = nextId;
  const xrefOffset = byteLength;
  pushText(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
  for (let i = 1; i < totalObjs; i += 1) {
    pushText(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);

  return joinChunks(chunks);
}

export function pdfFromJpegBytes(
  jpegBytes: Uint8Array,
  pixelWidth: number,
  pixelHeight: number,
  pageWidthPt: number,
  pageHeightPt: number,
): Uint8Array {
  return pdfFromPages([{ jpegBytes, pixelWidth, pixelHeight, pageWidthPt, pageHeightPt }]);
}

function decodeDataUrlBytes(dataUrl: string): Uint8Array {
  const commaIdx = dataUrl.indexOf(',');
  const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function resolvePageMm(
  paperSize: PaperSize = 'A4',
  orientation: PaperOrientation = 'landscape',
): { readonly wMm: number; readonly hMm: number } {
  const base = PAPER_SIZES_MM[paperSize];
  return orientation === 'landscape'
    ? { wMm: Math.max(base.w, base.h), hMm: Math.min(base.w, base.h) }
    : { wMm: Math.min(base.w, base.h), hMm: Math.max(base.w, base.h) };
}

export function renderSheetCanvas(input: ExportSheetInput): HTMLCanvasElement {
  const { wMm, hMm } = resolvePageMm(input.paperSize ?? 'A4', input.orientation ?? 'landscape');
  const dpi = 240;
  const width = Math.round((wMm * dpi) / 25.4);
  const height = Math.round((hMm * dpi) / 25.4);
  const scale = dpi / 96;
  const ptScale = dpi / 72;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Не удалось инициализировать Canvas для экспорта PDF.');
  }

  const theme = input.theme ?? getThemeDefinition('ege');
  const isContrast = theme.id === 'contrast';
  const paper = theme.paper;
  const headerCellFill = theme.id === 'ege' || isContrast ? paper : theme.headerBg;
  const ink = theme.ink;
  const line = theme.lineStrong;
  const font = input.fontCss ?? getFontOption('Times New Roman').css;
  const fontScale = normalizeTableFontSize(input.tableFontSize) / DEFAULT_TABLE_FONT_SIZE;
  const boxScale = Math.max(0.94, Math.min(1.24, fontScale));

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, width, height);

  const marginX = Math.round((6 * dpi) / 25.4);
  const marginY = Math.round((5.5 * dpi) / 25.4);
  const x0 = marginX;
  const tableW = width - 2 * marginX;
  const nCols = Math.max(1, input.cations.length);
  const nRows = Math.max(1, input.rows.length);
  const firstRatio = (input.orientation === 'portrait' ? 0.115 : 0.075) * Math.max(0.95, Math.min(1.24, fontScale));
  const firstW = Math.max(42 * scale, Math.min(88 * scale, tableW * firstRatio));
  const colW = (tableW - firstW) / nCols;

  const density = input.densityMode ?? 'standard';
  const compactFactor = input.orientation === 'portrait' || input.paperSize === 'A5' ? 0.86 : 1;
  const densityHeaderMul = density === 'compact' ? 0.86 : density === 'large' ? 1.1 : 1;
  const titleH = 22 * compactFactor * densityHeaderMul * boxScale * scale;
  const headH = 21 * compactFactor * densityHeaderMul * boxScale * scale;
  const legendH = 44 * compactFactor * boxScale * scale;

  const laneBarHeights =
    input.showActivitySeries && input.showActivityIntervals
      ? input.activityLanes.map((lane) => {
          const maxFont = Math.max(...lane.spans.map((s) => s.fontSize), DEFAULT_ACTIVITY_LABEL_FONT_SIZE);
          return Math.max(12, Math.round((maxFont / DEFAULT_ACTIVITY_LABEL_FONT_SIZE) * 12) + 2) * compactFactor * scale;
        })
      : [];
  const intervalsTotalH = laneBarHeights.reduce((sum, h) => sum + h + 2.5 * compactFactor * scale, 0);
  const activityH =
    input.showActivitySeries && input.activitySeries.length > 0
      ? 54 * compactFactor * boxScale * scale + intervalsTotalH
      : 0;
  const gapAfterTable = input.showActivitySeries && input.activitySeries.length > 0 ? 8 * compactFactor * scale : 0;

  const rowFloor = (density === 'compact' ? 5.2 : 6.2) * Math.max(0.9, Math.min(1.2, fontScale)) * scale;
  const baseRowCeil =
    density === 'compact'
      ? input.showFormulas
        ? 16
        : 13
      : density === 'large'
        ? 34
        : 28;
  const rowCeil = baseRowCeil * Math.max(1, fontScale) * scale;
  const availableH = Math.max(
    nRows * rowFloor,
    height - 2 * marginY - titleH - headH - legendH - activityH - gapAfterTable,
  );
  const rowH = Math.max(rowFloor, Math.min(rowCeil, availableH / nRows));
  const tableH = titleH + headH + nRows * rowH + legendH;

  const drawText = (
    txt: string,
    x: number,
    y: number,
    sizePt: number,
    opts: {
      readonly bold?: boolean;
      readonly color?: string;
      readonly align?: CanvasTextAlign;
      readonly maxWidth?: number;
      readonly family?: string;
    } = {},
  ): void => {
    ctx.font = `${opts.bold ? '700' : '400'} ${sizePt * ptScale}px ${opts.family ?? font}`;
    ctx.fillStyle = opts.color ?? ink;
    ctx.textAlign = opts.align ?? 'center';
    ctx.textBaseline = 'middle';
    if (opts.maxWidth !== undefined) {
      ctx.fillText(txt, x, y, opts.maxWidth);
    } else {
      ctx.fillText(txt, x, y);
    }
  };

  const drawTokensText = (
    tokens: readonly FormulaToken[],
    chargeSup: string | null,
    x: number,
    y: number,
    sizePt: number,
    opts: {
      readonly bold?: boolean;
      readonly color?: string;
      readonly align?: 'center' | 'left';
      readonly maxWidth?: number;
    } = {},
  ): void => {
    const basePx = sizePt * ptScale;
    const scriptPx = basePx * 0.68;
    const weight = opts.bold ? '700' : '400';
    const pieces: { readonly text: string; readonly px: number; readonly dy: number }[] = [];

    for (const token of tokens) {
      if (token.text) {
        pieces.push({ text: token.text, px: basePx, dy: 0 });
      }
      if (token.sub) {
        pieces.push({ text: token.sub, px: scriptPx, dy: basePx * 0.24 });
      }
    }
    if (chargeSup) {
      pieces.push({ text: chargeSup, px: scriptPx, dy: -basePx * 0.30 });
    }

    let totalW = 0;
    const widths: number[] = [];
    for (const piece of pieces) {
      ctx.font = `${weight} ${piece.px}px ${font}`;
      const w = ctx.measureText(piece.text).width;
      widths.push(w);
      totalW += w;
    }

    const fitScale =
      opts.maxWidth !== undefined && totalW > opts.maxWidth && totalW > 0
        ? Math.max(0.5, opts.maxWidth / totalW)
        : 1;

    let cursorX = opts.align === 'left' ? x : x - (totalW * fitScale) / 2;
    ctx.fillStyle = opts.color ?? ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    pieces.forEach((piece, idx) => {
      ctx.font = `${weight} ${piece.px * fitScale}px ${font}`;
      ctx.fillText(piece.text, cursorX, y + piece.dy * fitScale);
      cursorX += widths[idx] * fitScale;
    });
  };

  let y = marginY;
  ctx.fillStyle = paper;
  ctx.fillRect(x0, y, tableW, titleH);
  drawText(
    'РАСТВОРИМОСТЬ КИСЛОТ, СОЛЕЙ И ОСНОВАНИЙ В ВОДЕ',
    x0 + tableW / 2,
    y + titleH / 2,
    12.5 * compactFactor * Math.min(1.26, fontScale),
    {
      bold: true,
      maxWidth: tableW - 14 * scale,
    },
  );
  y += titleH;

  ctx.fillStyle = headerCellFill;
  ctx.fillRect(x0, y, tableW, headH);
  input.cations.forEach((cation, ci) => {
    const tokens = getCationDisplayTokens(cation);
    const cx = x0 + firstW + (ci + 0.5) * colW;
    drawTokensText(tokens.parts, tokens.chargeSup, cx, y + headH / 2, 9.5 * compactFactor * fontScale, {
      bold: true,
      align: 'center',
      maxWidth: colW - 3 * scale,
    });
  });
  y += headH;

  for (const row of input.rows) {
    const anionTokens = getAnionDisplayTokens(row.anion);
    ctx.fillStyle = headerCellFill;
    ctx.fillRect(x0, y, firstW, rowH);
    drawTokensText(
      anionTokens.parts,
      anionTokens.chargeSup,
      x0 + 6 * scale,
      y + rowH / 2,
      9.2 * compactFactor * fontScale,
      {
        bold: true,
        align: 'left',
        maxWidth: firstW - 9 * scale,
      },
    );

    row.cells.forEach((cell, ci) => {
      const cx = x0 + firstW + ci * colW;
      const isWater = cell.solubility.status === 'W';
      ctx.fillStyle = isWater || isContrast ? paper : cell.bgColor;
      ctx.fillRect(cx, y, colW, rowH);

      if (!isWater) {
        const showFormula = input.showFormulas && cell.formula.isValid;
        const markY = showFormula ? y + rowH * 0.35 : y + rowH * 0.52;
        const rowPt = rowH / ptScale;
        const markPt = showFormula
          ? Math.min(12.2 * fontScale, Math.max(5.8, rowPt * 0.52 * Math.min(1.28, Math.max(0.88, fontScale))))
          : Math.min(14.5 * fontScale, Math.max(6.8, rowPt * 0.68 * Math.min(1.28, Math.max(0.88, fontScale))));
        const cellInk = isContrast ? ink : cell.textColor;
        drawText(cell.solubility.mark, cx + colW / 2, markY, markPt, {
          bold: showFormula || isContrast,
          color: cellInk,
          maxWidth: colW - 3 * scale,
        });
        if (showFormula) {
          drawTokensText(
            cell.formula.tokens,
            null,
            cx + colW / 2,
            y + rowH * 0.77,
            Math.min(7.8 * fontScale, markPt * 0.64),
            {
              bold: false,
              color: cellInk,
              align: 'center',
              maxWidth: colW - 4 * scale,
            },
          );
        }
      }
    });
    y += rowH;
  }

  // Legend inside the outer thick border without internal dividers
  ctx.fillStyle = paper;
  ctx.fillRect(x0, y, tableW, legendH);
  const legendLeft = x0 + 8 * scale;
  const legendRight = x0 + tableW * 0.44;
  const legendLines: (readonly [string, string])[] = [
    ['«Р» – растворяется (> 1 г на 100 г H₂O);', '«М» – мало растворяется (от 0,1 г до 1 г на 100 г H₂O)'],
    ['«Н» – не растворяется (меньше 0,01 г на 1000 г воды);', '«–» – в водной среде разлагается'],
  ];
  if (hasUnknownCells(input)) {
    legendLines.push(['«?» – нет достоверных сведений о существовании соединений', '']);
  }
  const legendPt = 8.4 * compactFactor * Math.min(1.22, fontScale);
  legendLines.forEach(([leftTxt, rightTxt], i) => {
    const yy = y + (legendH * (0.23 + i * 0.275));
    drawText(leftTxt, legendLeft, yy, legendPt, { align: 'left', maxWidth: tableW * 0.42 });
    if (rightTxt) {
      drawText(rightTxt, legendRight, yy, legendPt, { align: 'left', maxWidth: tableW * 0.53 });
    }
  });

  // Thin internal matrix lines
  const tableBottom = marginY + tableH;
  const matrixTop = marginY + titleH;
  const matrixBottom = marginY + titleH + headH + nRows * rowH;

  ctx.strokeStyle = line;
  ctx.lineWidth = (isContrast ? 0.65 : 0.5) * scale;
  ctx.beginPath();
  for (let i = 0; i < nCols; i += 1) {
    const xx = x0 + firstW + i * colW;
    ctx.moveTo(xx, matrixTop);
    ctx.lineTo(xx, matrixBottom);
  }
  ctx.moveTo(x0, matrixTop + headH);
  ctx.lineTo(x0 + tableW, matrixTop + headH);
  for (let i = 1; i < nRows; i += 1) {
    const yy = matrixTop + headH + i * rowH;
    ctx.moveTo(x0, yy);
    ctx.lineTo(x0 + tableW, yy);
  }
  ctx.stroke();

  // Crisp medium separators below title & above legend
  ctx.lineWidth = (isContrast ? 1.15 : 0.95) * scale;
  ctx.beginPath();
  ctx.moveTo(x0, matrixTop);
  ctx.lineTo(x0 + tableW, matrixTop);
  ctx.moveTo(x0, matrixBottom);
  ctx.lineTo(x0 + tableW, matrixBottom);
  ctx.stroke();

  // Bold outer border frame enclosing Title + Matrix + Legend
  ctx.lineWidth = (isContrast ? 1.75 : 1.2) * scale;
  ctx.strokeRect(x0, marginY, tableW, tableH);

  if (input.showActivitySeries && input.activitySeries.length > 0) {
    const hasLanes = input.showActivityIntervals && input.activityLanes.length > 0;
    const stripW = tableW * (hasLanes ? 0.88 : 0.78);
    const stripX0 = x0 + (tableW - stripW) / 2;

    let ay = tableBottom + 10.5 * compactFactor * boxScale * scale;
    drawText(
      'РЯД АКТИВНОСТИ МЕТАЛЛОВ / ЭЛЕКТРОХИМИЧЕСКИЙ РЯД НАПРЯЖЕНИЙ',
      width / 2,
      ay,
      9 * compactFactor * Math.min(1.22, fontScale),
      {
        bold: true,
        maxWidth: tableW - 14 * scale,
      },
    );
    ay += 10 * compactFactor * boxScale * scale;

    const totalMetals = input.activitySeries.length;
    const metalW = stripW / totalMetals;
    const stripH = 13 * compactFactor * boxScale * scale;

    input.activitySeries.forEach((metal, idx) => {
      const mx = stripX0 + idx * metalW;
      const metalPt = (metal.isHydrogen ? 9.5 : 9) * compactFactor * Math.min(1.24, fontScale);
      drawText(metal.symbol, mx + metalW / 2, ay + stripH / 2, metalPt, {
        bold: Boolean(metal.isHydrogen),
        color: ink,
        maxWidth: metalW - 1.5 * scale,
      });
    });

    const arrowY = ay + stripH + 2.5 * compactFactor * scale;
    const arrowStartX = stripX0;
    const arrowEndX = stripX0 + stripW;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 0.95 * scale;
    ctx.beginPath();
    ctx.moveTo(arrowStartX, arrowY);
    ctx.lineTo(arrowEndX - 4 * scale, arrowY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(arrowEndX, arrowY);
    ctx.lineTo(arrowEndX - 5 * scale, arrowY - 2.2 * scale);
    ctx.lineTo(arrowEndX - 5 * scale, arrowY + 2.2 * scale);
    ctx.closePath();
    ctx.fill();

    ay = arrowY + 8 * compactFactor * boxScale * scale;
    drawText(
      'активность металлов уменьшается',
      width / 2,
      ay,
      7.8 * compactFactor * Math.min(1.18, fontScale),
      {
        color: ink,
      },
    );
    ay += 7.5 * compactFactor * scale;

    if (hasLanes) {
      input.activityLanes.forEach((lane, laneIdx) => {
        const barH = laneBarHeights[laneIdx] ?? 12 * compactFactor * scale;
        for (const span of lane.spans) {
          const bx = stripX0 + ((span.startCol - 1) / totalMetals) * stripW;
          const bw = ((span.endCol - span.startCol) / totalMetals) * stripW;
          const spanPt =
            Math.max(3.8, Math.min(9.5, (span.fontSize / DEFAULT_ACTIVITY_LABEL_FONT_SIZE) * 4.5)) * compactFactor;
          ctx.fillStyle = blendHex(span.color, paper, 0.16);
          ctx.fillRect(bx, ay, bw, barH);
          ctx.strokeStyle = span.color;
          ctx.lineWidth = 0.65 * scale;
          ctx.strokeRect(bx, ay, bw, barH);
          drawText(span.shortLabel, bx + bw / 2, ay + barH / 2, spanPt, {
            bold: true,
            color: ink,
            maxWidth: bw - 3 * scale,
          });
        }
        ay += barH + 2.5 * compactFactor * scale;
      });
    }
  }

  return canvas;
}

function renderTrivialReferenceCanvases(
  input: ExportSheetInput,
  entries: readonly TrivialReferenceEntry[],
): readonly HTMLCanvasElement[] {
  if (entries.length === 0) {
    return [];
  }
  const { wMm, hMm } = resolvePageMm(input.paperSize ?? 'A4', input.orientation ?? 'landscape');
  const dpi = 240;
  const width = Math.round((wMm * dpi) / 25.4);
  const height = Math.round((hMm * dpi) / 25.4);
  const scale = dpi / 96;
  const ptScale = dpi / 72;
  const compactFactor = input.orientation === 'portrait' || input.paperSize === 'A5' ? 0.88 : 1;

  const theme = input.theme ?? getThemeDefinition('ege');
  const isContrast = theme.id === 'contrast';
  const paper = theme.paper;
  const headerCellFill = theme.id === 'ege' || isContrast ? paper : theme.headerBg;
  const altFill = isContrast ? paper : theme.panel;
  const ink = theme.ink;
  const line = theme.lineStrong;
  const font = input.fontCss ?? getFontOption('Times New Roman').css;
  const fontScale = normalizeTableFontSize(input.tableFontSize) / DEFAULT_TABLE_FONT_SIZE;
  const textScale = Math.max(0.85, Math.min(1.26, fontScale));

  const marginX = Math.round((7 * dpi) / 25.4);
  const marginY = Math.round((6.5 * dpi) / 25.4);
  const tableW = width - 2 * marginX;
  const titleH = 24 * compactFactor * textScale * scale;
  const headH = 20 * compactFactor * textScale * scale;
  const rowH = 20 * compactFactor * textScale * scale;
  const rowsPerPage = Math.max(8, Math.floor((height - 2 * marginY - titleH - headH) / rowH));

  const colW0 = tableW * 0.14;
  const colW1 = tableW * 0.30;
  const colW2 = tableW * 0.46;
  const colW3 = tableW - colW0 - colW1 - colW2;

  const pages: HTMLCanvasElement[] = [];
  for (let start = 0; start < entries.length; start += rowsPerPage) {
    const chunk = entries.slice(start, start + rowsPerPage);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      throw new Error('Не удалось инициализировать Canvas для справочника тривиальных названий.');
    }

    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);

    const x0 = marginX;
    let y = marginY;
    const pageNum = Math.floor(start / rowsPerPage) + 1;
    const totalPages = Math.ceil(entries.length / rowsPerPage);
    const titleSuffix = totalPages > 1 ? ` (${pageNum}/${totalPages})` : '';

    ctx.fillStyle = paper;
    ctx.fillRect(x0, y, tableW, titleH);
    ctx.font = `700 ${11.5 * compactFactor * textScale * ptScale}px ${font}`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `СПРАВОЧНИК ТРИВИАЛЬНЫХ НАЗВАНИЙ ВЕЩЕСТВ${titleSuffix}`,
      x0 + tableW / 2,
      y + titleH / 2,
      tableW - 14 * scale,
    );
    y += titleH;

    ctx.fillStyle = headerCellFill;
    ctx.fillRect(x0, y, tableW, headH);
    ctx.font = `700 ${8.8 * compactFactor * textScale * ptScale}px ${font}`;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText('Формула', x0 + colW0 / 2, y + headH / 2, colW0 - 6 * scale);
    ctx.textAlign = 'left';
    ctx.fillText('Ионы (катион / анион)', x0 + colW0 + 7 * scale, y + headH / 2, colW1 - 12 * scale);
    ctx.fillText('Тривиальное название', x0 + colW0 + colW1 + 7 * scale, y + headH / 2, colW2 - 12 * scale);
    ctx.textAlign = 'center';
    ctx.fillText('Статус', x0 + colW0 + colW1 + colW2 + colW3 / 2, y + headH / 2, colW3 - 4 * scale);
    y += headH;

    chunk.forEach((entry, idx) => {
      ctx.fillStyle = idx % 2 === 1 ? altFill : paper;
      ctx.fillRect(x0, y, tableW, rowH);

      ctx.fillStyle = ink;
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${8.6 * compactFactor * textScale * ptScale}px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(entry.formulaText, x0 + colW0 / 2, y + rowH / 2, colW0 - 8 * scale);

      ctx.font = `400 ${7.9 * compactFactor * textScale * ptScale}px ${font}`;
      ctx.textAlign = 'left';
      ctx.fillText(
        `${entry.cationLabel}; ${entry.anionLabel}`,
        x0 + colW0 + 7 * scale,
        y + rowH / 2,
        colW1 - 14 * scale,
      );

      const trivialLabel = entry.isCustom ? `${entry.trivialName} (польз.)` : entry.trivialName;
      ctx.font = `700 ${8.4 * compactFactor * textScale * ptScale}px ${font}`;
      ctx.fillText(trivialLabel, x0 + colW0 + colW1 + 7 * scale, y + rowH / 2, colW2 - 14 * scale);

      ctx.font = `700 ${8.6 * compactFactor * textScale * ptScale}px ${font}`;
      ctx.textAlign = 'center';
      ctx.fillText(entry.statusMark, x0 + colW0 + colW1 + colW2 + colW3 / 2, y + rowH / 2, colW3 - 6 * scale);

      y += rowH;
    });

    const tableBottom = y;
    const matrixTop = marginY + titleH;
    ctx.strokeStyle = line;
    ctx.lineWidth = (isContrast ? 0.65 : 0.55) * scale;
    ctx.beginPath();
    [x0 + colW0, x0 + colW0 + colW1, x0 + colW0 + colW1 + colW2].forEach((vx) => {
      ctx.moveTo(vx, matrixTop);
      ctx.lineTo(vx, tableBottom);
    });
    for (let i = 1; i < chunk.length; i += 1) {
      const hy = matrixTop + headH + i * rowH;
      ctx.moveTo(x0, hy);
      ctx.lineTo(x0 + tableW, hy);
    }
    ctx.stroke();

    ctx.lineWidth = (isContrast ? 1.15 : 0.95) * scale;
    ctx.beginPath();
    ctx.moveTo(x0, matrixTop);
    ctx.lineTo(x0 + tableW, matrixTop);
    ctx.moveTo(x0, matrixTop + headH);
    ctx.lineTo(x0 + tableW, matrixTop + headH);
    ctx.stroke();

    ctx.lineWidth = (isContrast ? 1.75 : 1.2) * scale;
    ctx.strokeRect(x0, marginY, tableW, tableBottom - marginY);
    pages.push(canvas);
  }

  return pages;
}

export function renderSheetPrintPages(input: ExportSheetInput): readonly HTMLCanvasElement[] {
  const sheetCanvas = renderSheetCanvas(input);
  const trivialEntries = collectTrivialReferenceEntries(input);
  if (trivialEntries.length === 0) {
    return [sheetCanvas];
  }
  return [sheetCanvas, ...renderTrivialReferenceCanvases(input, trivialEntries)];
}

export function exportSheetToPdfBytes(input: ExportSheetInput): Uint8Array {
  const { wMm, hMm } = resolvePageMm(input.paperSize ?? 'A4', input.orientation ?? 'landscape');
  const pageWidthPt = (wMm * 72) / 25.4;
  const pageHeightPt = (hMm * 72) / 25.4;
  const canvases = renderSheetPrintPages(input);
  const pages: PdfPageImage[] = canvases.map((canvas) => {
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.95);
    return {
      jpegBytes: decodeDataUrlBytes(jpegDataUrl),
      pixelWidth: canvas.width,
      pixelHeight: canvas.height,
      pageWidthPt,
      pageHeightPt,
    };
  });
  return pdfFromPages(pages);
}

function csvSafeCell(rawValue: string): string {
  const normalized = rawValue.replace(/\r\n|\r|\n/g, ' ');
  const neutralized =
    normalized.length > 0 && /^[=+\-@\t]/.test(normalized) ? `'${normalized}` : normalized;
  if (/[",]/.test(neutralized)) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }
  return neutralized;
}

function csvRow(cells: readonly string[]): string {
  return cells.map((cell) => csvSafeCell(cell)).join(',');
}

export function buildCsvContent(input: ExportSheetInput): string {
  const lines: string[] = [];

  lines.push(csvRow(['РАСТВОРИМОСТЬ КИСЛОТ, СОЛЕЙ И ОСНОВАНИЙ В ВОДЕ']));
  lines.push(
    csvRow([
      'Анионы \\ Катионы',
      ...input.cations.map((cation) => formatCationText(cation)),
    ]),
  );

  for (const row of input.rows) {
    const rowCells: string[] = [formatAnionText(row.anion)];
    for (const cell of row.cells) {
      if (cell.solubility.status === 'W') {
        rowCells.push('');
        continue;
      }
      const base =
        input.showFormulas && cell.formula.isValid
          ? `${cell.solubility.mark} (${cell.formula.plainText})`
          : cell.solubility.mark;
      const details: string[] = [];
      if (cell.solubility.productFormula) {
        details.push(`продукт: ${cell.solubility.productFormula}`);
      }
      if (cell.solubility.decompositionConditions) {
        details.push(cell.solubility.decompositionConditions);
      }
      rowCells.push(details.length > 0 ? `${base} [${details.join('; ')}]` : base);
    }
    lines.push(csvRow(rowCells));
  }

  lines.push('');
  lines.push(csvRow(['Обозначения']));
  lines.push(csvRow(['Р', 'растворимо (> 1 г на 100 г H₂O)']));
  lines.push(csvRow(['М', 'малорастворимо (0,1–1 г на 100 г H₂O)']));
  lines.push(csvRow(['Н', 'нерастворимо (< 0,01 г на 1000 г H₂O)']));
  lines.push(csvRow(['—', 'в водной среде разлагается']));
  if (hasUnknownCells(input)) {
    lines.push(csvRow(['?', 'нет достоверных сведений о существовании соединения']));
  }

  if (input.showActivitySeries && input.activitySeries.length > 0) {
    lines.push('');
    lines.push(
      csvRow([
        'Ряд активности металлов / Электрохимический ряд напряжений (активность металлов уменьшается →)',
      ]),
    );
    lines.push(csvRow(input.activitySeries.map((metal) => metal.symbol)));

    if (input.showActivityIntervals && input.activityLanes.length > 0) {
      const seenIds = new Set<string>();
      for (const lane of input.activityLanes) {
        for (const span of lane.spans) {
          if (seenIds.has(span.id)) {
            continue;
          }
          seenIds.add(span.id);
          lines.push(csvRow([span.label, span.membersLabel, span.note]));
        }
      }
    }
  }

  const trivialEntries = collectTrivialReferenceEntries(input);
  if (trivialEntries.length > 0) {
    lines.push('');
    lines.push(csvRow(['Справочник тривиальных названий веществ']));
    lines.push(csvRow(['Формула', 'Катион', 'Анион', 'Тривиальное название', 'Растворимость', 'Источник']));
    for (const entry of trivialEntries) {
      lines.push(
        csvRow([
          entry.formulaText,
          entry.cationLabel,
          entry.anionLabel,
          entry.trivialName,
          entry.statusMark,
          entry.isCustom ? 'Пользовательское название' : 'Справочник',
        ]),
      );
    }
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

export function buildCsvBytes(input: ExportSheetInput): Uint8Array {
  return new TextEncoder().encode(buildCsvContent(input));
}

