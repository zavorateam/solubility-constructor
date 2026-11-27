import { describe, expect, it } from 'vitest';
import { createDefaultConfig, sanitizePersistedConfig, validateCustomIon } from './chemistry';
import {
  buildSafeExportFilename,
  decodeShareCode,
  decodeVitalDataKey,
  encodeShareCode,
  encodeVitalDataKey,
  extractShareCode,
  extractVitalDataKey,
  VITAL_KEY_LENGTH,
} from './share-code';

function buildRawLegacySol1Code(payload: unknown): string {
  const plain = new TextEncoder().encode(JSON.stringify(payload));
  let crc = 0xffffffff;
  for (const b of plain) {
    crc ^= b;
    for (let k = 0; k < 8; k += 1) {
      crc = (crc & 1) !== 0 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }
  crc = (crc ^ 0xffffffff) >>> 0;

  const out = new Uint8Array(13 + plain.length);
  out.set([83, 79, 76, 49, 0], 0);
  const view = new DataView(out.buffer);
  view.setUint32(5, plain.length >>> 0, false);
  view.setUint32(9, crc, false);
  out.set(plain, 13);

  let rawNum = 0n;
  for (const b of out) {
    rawNum = (rawNum << 8n) | BigInt(b);
  }
  return (rawNum * 98765432123456789n + 271828182845904523536028747135266249n).toString(10);
}

describe('Share Code Codec — SOL1 BigInt + CRC32', () => {
  it('encodes and decodes default configuration cleanly as numeric digits', async () => {
    const def = createDefaultConfig();
    const code = await encodeShareCode(def);
    expect(/^\d{10,}$/.test(code)).toBe(true);

    const decoded = await decodeShareCode(code);
    expect(decoded).toEqual(def);
  });

  it('preserves all 19 variable settings across encode/decode roundtrip', async () => {
    const customCat = validateCustomIon({
      kind: 'cation',
      id: 'xc_vo2',
      name: 'Ванадил',
      formula: 'VO',
      charge: 2,
    }).cation!;
    const customAn = validateCustomIon({
      kind: 'anion',
      id: 'xa_s2o3',
      name: 'Тиосульфат-тест',
      formula: 'S2O3',
      charge: 2,
    }).anion!;

    const base = createDefaultConfig();
    const customConfig = {
      ...base,
      metals: ['Na1', 'xc_vo2'],
      anions: ['Cl1', 'NO3', 'xa_s2o3'],
      customCations: [customCat],
      customAnions: [customAn],
      theme: 'dark' as const,
      font: 'Georgia',
      tableFontSize: 17.5,
      paperSize: 'A3' as const,
      orientation: 'portrait' as const,
      densityMode: 'compact' as const,
      threshold: { insoluble: 0.15, soluble: 0.45 },
      statusBackgrounds: {
        P: '#DCFCE7',
        M: '#FEF9C3',
        N: '#FEE2E2',
        R: '#E5E7EB',
        U: '#CBD5E1',
      },
      showFormulas: false,
      showSolubilityColors: false,
      showPrecipitateColors: false,
      showActivitySeries: false,
      showActivityIntervals: false,
      activity: ['Li', 'K', 'Na', 'H', 'Cu', 'Ag'],
      activityRules: [
        ...base.activityRules,
        {
          id: 'custom_rule_1',
          group: 'custom' as const,
          level: 4,
          label: 'Щелочные',
          shortLabel: 'Щелочные (H₂O)',
          members: ['Li', 'K', 'Na'],
          color: '#0F766E',
          note: 'Реагируют с холодной водой',
        },
      ],
      cellOverrides: {
        'Ag1|OH1': { color: '#75432C', product: 'Ag₂O', conditions: 'разлагается при н.у.' },
      },
    };

    const code = await encodeShareCode(customConfig);
    const decoded = await decodeShareCode(`https://example.com/table#s=${code}`);

    expect(decoded).toEqual(customConfig);
  });

  it('remains backwards-compatible with older/minimal SOL1 payloads missing newer fields', async () => {
    const legacyPayload = {
      metals: ['Na1', 'Ca2'],
      anions: ['Cl1', 'SO4'],
      theme: 'paper',
    };
    const legacyCode = buildRawLegacySol1Code(legacyPayload);
    const decoded = await decodeShareCode(legacyCode);
    const defaults = createDefaultConfig();

    expect(decoded.metals).toEqual(['Na1', 'Ca2']);
    expect(decoded.anions).toEqual(['Cl1', 'SO4']);
    expect(decoded.theme).toBe('paper');
    expect(decoded.font).toBe(defaults.font);
    expect(decoded.paperSize).toBe(defaults.paperSize);
    expect(decoded.showSolubilityColors).toBe(true);
    expect(decoded.showActivityIntervals).toBe(true);
    expect(decoded.cellOverrides).toEqual({});
  });

  it('sanitizes prototype pollution attempts, control chars, and excludes PII fields', () => {
    const crafted = JSON.parse(
      '{"metals":["Na1","UNKNOWN"],"anions":["Cl1"],"userEmail":"test@example.com","token":"secret","cellOverrides":{"__proto__":{"color":"#112233"},"Ag1|OH1":{"color":"#abcdef","product":"Ag2O\\u0007","conditions":"ok\\u001b"}}}',
    ) as unknown;

    const safe = sanitizePersistedConfig(crafted);
    expect(safe.metals).toEqual(['Na1']);
    expect(Object.prototype.hasOwnProperty.call(safe, 'userEmail')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(safe, 'token')).toBe(false);
    expect(Object.hasOwn(safe.cellOverrides, '__proto__')).toBe(false);
    expect(safe.cellOverrides['Ag1|OH1']).toEqual({
      color: '#ABCDEF',
      product: 'Ag2O',
      conditions: 'ok',
    });
  });

  it('extracts share codes from hash, query params, and raw numeric strings', () => {
    const sample = '123456789012345';
    expect(extractShareCode(`https://app.test/#s=${sample}`)).toBe(sample);
    expect(extractShareCode(`https://app.test/?s=${sample}`)).toBe(sample);
    expect(extractShareCode(`  ${sample}  `)).toBe(sample);
    expect(extractShareCode('abc')).toBe('');
    expect(extractShareCode('12345')).toBe('');
  });

  it('rejects corrupted or oversized share codes deterministically', async () => {
    const code = await encodeShareCode(createDefaultConfig());
    const lastDigit = code.slice(-1);
    const flippedLast = lastDigit === '9' ? '8' : '9';
    const corrupted = code.slice(0, -1) + flippedLast;

    await expect(decodeShareCode(corrupted)).rejects.toThrow();
    await expect(decodeShareCode('not-a-code')).rejects.toThrow();
    await expect(decodeShareCode('9'.repeat(100_005))).rejects.toThrow();
  });

  it('encodes fixed-length OS-safe alphanumeric vital keys and restores only vital data without overwriting UI/theme/font', () => {
    const def = createDefaultConfig();
    const emptyCfg = { ...def, metals: [], anions: [], activity: [] };
    const fullVitalCfg = {
      ...def,
      metals: ['H1', 'Li1', 'Fe3', 'Cu2', 'UO2', 'Fe6'],
      anions: ['OH1', 'Cl1', 'SO4', 'S2O8', 'BrO4', 'IO6', 'P3O10', 'O2', 'FeO4'],
      activity: ['Li', 'Na', 'H', 'Cu', 'Au'],
      threshold: { insoluble: 0.12, soluble: 0.84 },
      theme: 'dark' as const,
      font: 'Georgia',
      paperSize: 'A3' as const,
      orientation: 'portrait' as const,
    };

    const kDefault = encodeVitalDataKey(def);
    const kEmpty = encodeVitalDataKey(emptyCfg);
    const kFull = encodeVitalDataKey(fullVitalCfg);

    for (const k of [kDefault, kEmpty, kFull]) {
      expect(k.length).toBe(VITAL_KEY_LENGTH);
      expect(/^[0-9A-Z]{38}$/.test(k)).toBe(true);
    }

    // Identical vital data under a completely different visual config yields the exact same key
    const restyled = {
      ...fullVitalCfg,
      theme: 'mint' as const,
      font: 'Inter',
      paperSize: 'A5' as const,
      orientation: 'landscape' as const,
      densityMode: 'compact' as const,
      showFormulas: false,
    };
    expect(encodeVitalDataKey(restyled)).toBe(kFull);

    // Safe export filename contains zero special OS-hostile characters and embeds the key cleanly
    const docxName = buildSafeExportFilename('solubility-table', 'docx', kFull);
    expect(docxName).toBe(`solubility-table-${kFull}.docx`);
    expect(/[\\/:*?"<>|\s]/.test(docxName)).toBe(false);
    expect(extractVitalDataKey(docxName)).toBe(kFull);

    // Decoding kFull onto a dark Georgia A3 host keeps dark/Georgia/A3/UI settings untouched
    const hostCfg = {
      ...def,
      theme: 'dark' as const,
      font: 'Georgia',
      tableFontSize: 18,
      paperSize: 'A3' as const,
      orientation: 'portrait' as const,
      showFormulas: false,
    };
    const restored = decodeVitalDataKey(docxName, hostCfg);
    expect(restored.metals).toEqual(['H1', 'Li1', 'Fe3', 'Cu2', 'UO2', 'Fe6']);
    expect(restored.anions).toEqual(['OH1', 'Cl1', 'SO4', 'S2O8', 'BrO4', 'IO6', 'P3O10', 'O2', 'FeO4']);
    expect(restored.activity).toEqual(['Li', 'Na', 'H', 'Cu', 'Au']);
    expect(restored.threshold).toEqual({ insoluble: 0.12, soluble: 0.84 });
    // Visual / UI properties MUST NOT be overwritten
    expect(restored.theme).toBe('dark');
    expect(restored.font).toBe('Georgia');
    expect(restored.tableFontSize).toBe(18);
    expect(restored.paperSize).toBe('A3');
    expect(restored.orientation).toBe('portrait');
    expect(restored.showFormulas).toBe(false);

    // Corrupted vital key fails CRC-16 check
    const flippedChar = kFull[0] === 'A' ? 'B' : 'A';
    expect(() => decodeVitalDataKey(`${flippedChar}${kFull.slice(1)}`, hostCfg)).toThrow();
  });

  it('remains backwards-compatible with legacy 29-char v1 vital keys', () => {
    // Build a valid v1 29-char key encoding version=1, Na1 (bit 3), Cl1 (bit 2), Li (bit 0), thresholds 0.25/0.75
    const payload =
      (1n << 128n) |
      ((1n << 3n) << 72n) |
      ((1n << 2n) << 41n) |
      (1n << 14n) |
      (25n << 7n) |
      75n;
    const payloadBytes = new Uint8Array(17);
    let v = payload;
    for (let i = 16; i >= 0; i -= 1) {
      payloadBytes[i] = Number(v & 0xffn);
      v >>= 8n;
    }
    let crc = 0xffff;
    for (const byte of payloadBytes) {
      crc ^= byte << 8;
      for (let bit = 0; bit < 8; bit += 1) {
        crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    crc &= 0xffff;
    let state = (((crc ^ 0x9e37) & 0xffff) | 0x00010000) >>> 0;
    let mask = 0n;
    for (let i = 0; i < 5; i += 1) {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      state >>>= 0;
      mask = (mask << 32n) | BigInt(state);
    }
    mask &= (1n << 132n) - 1n;
    const v1Key = (((payload ^ mask) << 16n) | BigInt(crc)).toString(36).toUpperCase().padStart(29, '0');

    expect(extractVitalDataKey(`solubility-table-${v1Key}.pdf`)).toBe(v1Key);
    const restored = decodeVitalDataKey(v1Key, createDefaultConfig());
    expect(restored.metals).toEqual(['Na1']);
    expect(restored.anions).toEqual(['Cl1']);
    expect(restored.activity).toEqual(['Li']);
    expect(restored.threshold).toEqual({ insoluble: 0.25, soluble: 0.75 });
  });
});

