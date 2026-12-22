import {
  ACTIVITY_SERIES,
  PERSISTED_ANION_IDS,
  PERSISTED_CATION_IDS,
  createDefaultConfig,
  normalizeThresholds,
  sanitizePersistedConfig,
  type ActivityRule,
  type PersistedConfig,
} from './chemistry';

const CODE_MULT = 98765432123456789n;
const CODE_ADD = 271828182845904523536028747135266249n;
const MAGIC: readonly [number, number, number, number] = [83, 79, 76, 49]; // "SOL1"
const MAX_CODE_CHARS = 100_000;
const MAX_PLAIN_BYTES = 512 * 1024;

// Compact (short-key) share payload: byte0 marker 0x80|compFlag, uint32 BE plainLen,
// uint32 BE crc32, then gzip/plain body. All of it becomes a base36 number prefixed with "S2".
const S2_PREFIX = 'S2';
const S2_HEADER_BYTES = 9;
const S2_MARKER_BASE = 0x80;
const SHARE_PARAM_RE = /(?:^|[#?&])s=([0-9A-Za-z]{10,})/i;
const RAW_SHARE_CODE_RE = /^[0-9A-Za-z]{10,}$/;
// Activity rules are serialized as a delta against the built-in rules, so editing one
// font size no longer drags the whole default array into the share code.
const RULES_DELTA_KEY = 'ard';
const S2_CODE_RE = /^S2[0-9A-Z]+$/;

const SHORT_KEY_MAP: readonly (readonly [keyof PersistedConfig, string])[] = [
  ['metals', 'm'],
  ['anions', 'a'],
  ['customCations', 'cc'],
  ['customAnions', 'ca'],
  ['theme', 't'],
  ['font', 'f'],
  ['tableFontSize', 'tf'],
  ['interfaceRadius', 'ur'],
  ['paperSize', 'p'],
  ['orientation', 'o'],
  ['densityMode', 'd'],
  ['threshold', 'th'],
  ['statusBackgrounds', 'sb'],
  ['showFormulas', 'sf'],
  ['showSolubilityColors', 'sc'],
  ['showPrecipitateColors', 'sp'],
  ['showActivitySeries', 'sa'],
  ['showActivityIntervals', 'si'],
  ['activity', 'ac'],
  ['activityRules', 'ar'],
  ['cellOverrides', 'co'],
];

export const VITAL_KEY_LENGTH = 38;
const VITAL_VERSION = 2n;
const VITAL_CATION_BITS = 60;
const VITAL_ANION_BITS = 72;
const VITAL_ACTIVITY_BITS = 27;
const VITAL_PAYLOAD_BITS = 4 + VITAL_CATION_BITS + VITAL_ANION_BITS + VITAL_ACTIVITY_BITS + 7 + 7; // 177 bits
const VITAL_PAYLOAD_BYTES = 23; // ceil(177 / 8)
const VITAL_TOTAL_LIMIT = 1n << BigInt(VITAL_PAYLOAD_BITS + 16); // 193 bits < 36^38

const V1_KEY_LENGTH = 29;
const V1_VERSION = 1n;
const V1_CATION_BITS = 56;
const V1_ANION_BITS = 31;
const V1_ACTIVITY_BITS = 27;
const V1_PAYLOAD_BITS = 4 + V1_CATION_BITS + V1_ANION_BITS + V1_ACTIVITY_BITS + 7 + 7; // 132 bits
const V1_PAYLOAD_BYTES = 17; // ceil(132 / 8)
const V1_TOTAL_LIMIT = 1n << BigInt(V1_PAYLOAD_BITS + 16); // 148 bits < 36^29

// V1 used the first 56 cation and 31 anion positions of the original catalogs.
// Keep those positions frozen via the persistence schema, never the current UI arrays.
const V1_CATION_IDS = PERSISTED_CATION_IDS.slice(0, V1_CATION_BITS);
const V1_ANION_IDS = PERSISTED_ANION_IDS.slice(0, V1_ANION_BITS);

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
  for (const b of bytes) {
    c = CRC32_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function crc16Ccitt(bytes: Uint8Array): number {
  let crc = 0xffff;
  for (const byte of bytes) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc & 0xffff;
}

function bigIntToFixedBytes(value: bigint, length: number): Uint8Array {
  const out = new Uint8Array(length);
  let v = value;
  for (let i = length - 1; i >= 0; i -= 1) {
    out[i] = Number(v & 0xffn);
    v >>= 8n;
  }
  return out;
}

function deriveVitalMask(crc16: number, payloadBits: number): bigint {
  let state = (((crc16 ^ 0x9e37) & 0xffff) | 0x00010000) >>> 0;
  let mask = 0n;
  const words = Math.ceil(payloadBits / 32);
  for (let i = 0; i < words; i += 1) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    mask = (mask << 32n) | BigInt(state);
  }
  return mask & ((1n << BigInt(payloadBits)) - 1n);
}

function packIdBitmask(selectedIds: readonly string[], catalogIds: readonly string[], maxBits: number): bigint {
  const set = new Set(selectedIds);
  let mask = 0n;
  const limit = Math.min(maxBits, catalogIds.length);
  for (let i = 0; i < limit; i += 1) {
    if (set.has(catalogIds[i])) {
      mask |= 1n << BigInt(i);
    }
  }
  return mask;
}

function unpackIdBitmask(mask: bigint, catalogIds: readonly string[], maxBits: number): string[] {
  const result: string[] = [];
  const limit = Math.min(maxBits, catalogIds.length);
  for (let i = 0; i < limit; i += 1) {
    if (((mask >> BigInt(i)) & 1n) === 1n) {
      result.push(catalogIds[i]);
    }
  }
  return result;
}

export function encodeVitalDataKey(config: PersistedConfig): string {
  const safe = sanitizePersistedConfig(config);
  const cationMask = packIdBitmask(
    safe.metals,
    PERSISTED_CATION_IDS,
    VITAL_CATION_BITS,
  );
  const anionMask = packIdBitmask(
    safe.anions,
    PERSISTED_ANION_IDS,
    VITAL_ANION_BITS,
  );
  const activityMask = packIdBitmask(
    safe.activity,
    ACTIVITY_SERIES.map((m) => m.id),
    VITAL_ACTIVITY_BITS,
  );

  const insolInt = Math.max(0, Math.min(100, Math.round(safe.threshold.insoluble * 100)));
  const solInt = Math.max(0, Math.min(100, Math.round(safe.threshold.soluble * 100)));

  let payload = VITAL_VERSION;
  payload = (payload << BigInt(VITAL_CATION_BITS)) | cationMask;
  payload = (payload << BigInt(VITAL_ANION_BITS)) | anionMask;
  payload = (payload << BigInt(VITAL_ACTIVITY_BITS)) | activityMask;
  payload = (payload << 7n) | BigInt(insolInt);
  payload = (payload << 7n) | BigInt(solInt);

  const payloadBytes = bigIntToFixedBytes(payload, VITAL_PAYLOAD_BYTES);
  const crc16 = crc16Ccitt(payloadBytes);
  const maskedPayload = payload ^ deriveVitalMask(crc16, VITAL_PAYLOAD_BITS);
  const packed = (maskedPayload << 16n) | BigInt(crc16);

  return packed.toString(36).toUpperCase().padStart(VITAL_KEY_LENGTH, '0');
}

export function extractVitalDataKey(rawInput: string): string {
  const trimmed = String(rawInput ?? '').trim().toUpperCase();
  if (!trimmed) {
    return '';
  }

  const filenameV2Match = /(?:^|[^0-9A-Z])([0-9A-Z]{38})(?=$|[^0-9A-Z])/i.exec(trimmed);
  if (filenameV2Match?.[1] && /^[0-9A-Z]{38}$/.test(filenameV2Match[1])) {
    return filenameV2Match[1];
  }

  const filenameV1Match = /(?:^|[^0-9A-Z])([0-9A-Z]{29})(?=$|[^0-9A-Z])/i.exec(trimmed);
  if (filenameV1Match?.[1] && /^[0-9A-Z]{29}$/.test(filenameV1Match[1])) {
    return filenameV1Match[1];
  }

  const compact = trimmed.replace(/[\s-]+/g, '');
  if (/^[0-9A-Z]{38}$/.test(compact) || /^[0-9A-Z]{29}$/.test(compact)) {
    return compact;
  }

  return '';
}

export function decodeVitalDataKey(rawInput: string, baseConfig: PersistedConfig): PersistedConfig {
  const key = extractVitalDataKey(rawInput);
  if (!key) {
    throw new Error('Короткий ключ данных не распознан (ожидается 38 или 29 буквенно-цифровых символов).');
  }

  const isLegacyV1 = key.length === V1_KEY_LENGTH;
  const expectedVersion = isLegacyV1 ? V1_VERSION : VITAL_VERSION;
  const cationBits = isLegacyV1 ? V1_CATION_BITS : VITAL_CATION_BITS;
  const anionBits = isLegacyV1 ? V1_ANION_BITS : VITAL_ANION_BITS;
  const activityBits = isLegacyV1 ? V1_ACTIVITY_BITS : VITAL_ACTIVITY_BITS;
  const payloadBits = isLegacyV1 ? V1_PAYLOAD_BITS : VITAL_PAYLOAD_BITS;
  const payloadBytesCount = isLegacyV1 ? V1_PAYLOAD_BYTES : VITAL_PAYLOAD_BYTES;
  const totalLimit = isLegacyV1 ? V1_TOTAL_LIMIT : VITAL_TOTAL_LIMIT;

  let packed = 0n;
  for (const ch of key) {
    const digit = parseInt(ch, 36);
    if (Number.isNaN(digit) || digit < 0 || digit >= 36) {
      throw new Error('Некорректный символ в ключе восстановления.');
    }
    packed = packed * 36n + BigInt(digit);
  }

  if (packed >= totalLimit) {
    throw new Error('Ключ восстановления данных повреждён.');
  }

  const expectedCrc = Number(packed & 0xffffn);
  const maskedPayload = packed >> 16n;
  const payload = maskedPayload ^ deriveVitalMask(expectedCrc, payloadBits);
  const payloadBytes = bigIntToFixedBytes(payload, payloadBytesCount);

  if (crc16Ccitt(payloadBytes) !== expectedCrc) {
    throw new Error('Контрольная сумма ключа данных не совпадает.');
  }

  let cursor = payload;
  const solInt = Number(cursor & 0x7fn);
  cursor >>= 7n;
  const insolInt = Number(cursor & 0x7fn);
  cursor >>= 7n;
  const activityMask = cursor & ((1n << BigInt(activityBits)) - 1n);
  cursor >>= BigInt(activityBits);
  const anionMask = cursor & ((1n << BigInt(anionBits)) - 1n);
  cursor >>= BigInt(anionBits);
  const cationMask = cursor & ((1n << BigInt(cationBits)) - 1n);
  cursor >>= BigInt(cationBits);
  const version = cursor;

  if (version !== expectedVersion || insolInt > 100 || solInt > 100) {
    throw new Error('Неподдерживаемая версия или некорректные пороги в ключе данных.');
  }

  const metals = unpackIdBitmask(
    cationMask,
    isLegacyV1 ? V1_CATION_IDS : PERSISTED_CATION_IDS,
    cationBits,
  );
  const anions = unpackIdBitmask(
    anionMask,
    isLegacyV1 ? V1_ANION_IDS : PERSISTED_ANION_IDS,
    anionBits,
  );
  const activity = unpackIdBitmask(
    activityMask,
    ACTIVITY_SERIES.map((m) => m.id),
    activityBits,
  );
  const threshold = normalizeThresholds({
    insoluble: insolInt / 100,
    soluble: solInt / 100,
  });

  // Preserve visual theme, font, sheet paper settings, colors, display toggles, rules, and UI state.
  return sanitizePersistedConfig({
    ...baseConfig,
    metals,
    anions,
    activity,
    threshold,
  });
}

export function buildSafeExportFilename(baseName: string, extension: string, vitalKey: string): string {
  const safeBase = baseName.replace(/[^A-Za-z0-9_-]+/g, '').replace(/^[-_]+|[-_]+$/g, '') || 'export';
  const safeKey = vitalKey.toUpperCase().replace(/[^0-9A-Z]/g, '');
  const safeExt = extension.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
  return safeKey ? `${safeBase}-${safeKey}.${safeExt}` : `${safeBase}.${safeExt}`;
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  let n = 0n;
  for (const b of bytes) {
    n = (n << 8n) | BigInt(b);
  }
  return n;
}

function bigIntToBytes(value: bigint): Uint8Array {
  if (value <= 0n) {
    return new Uint8Array(0);
  }
  const out: number[] = [];
  let n = value;
  while (n > 0n) {
    out.push(Number(n & 0xffn));
    n >>= 8n;
  }
  out.reverse();
  return new Uint8Array(out);
}

function byteStream(bytes: Uint8Array): ReadableStream<Uint8Array> {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(copy);
      controller.close();
    },
  });
}

async function gzipCompress(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (
    typeof CompressionStream === 'undefined' ||
    typeof ReadableStream === 'undefined' ||
    typeof Response === 'undefined'
  ) {
    return null;
  }
  try {
    const cs = new CompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>;
    const stream = byteStream(bytes).pipeThrough(cs);
    const buf = await new Response(stream).arrayBuffer();
    return new Uint8Array(buf);
  } catch {
    return null;
  }
}

async function gzipDecompress(bytes: Uint8Array, maxBytes = MAX_PLAIN_BYTES): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined' || typeof ReadableStream === 'undefined') {
    throw new Error('Браузер не поддерживает распаковку кода (DecompressionStream).');
  }
  const ds = new DecompressionStream('gzip') as unknown as TransformStream<Uint8Array, Uint8Array>;
  const reader = byteStream(bytes).pipeThrough(ds).getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    if (value) {
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error('Превышен допустимый размер данных конфигурации.');
      }
      chunks.push(value);
    }
  }

  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}

interface ActivityRulesDelta {
  /** Partial patches for built-in rules (only the fields that changed). */
  readonly c?: readonly Record<string, unknown>[];
  /** Full custom rules (no built-in counterpart). */
  readonly n?: readonly ActivityRule[];
  /** Ids of built-in rules removed by the user. */
  readonly r?: readonly string[];
}

function rulePatch(rule: ActivityRule, base: ActivityRule): Record<string, unknown> | null {
  const patch: Record<string, unknown> = {};
  const keys = new Set<keyof ActivityRule>([
    ...(Object.keys(base) as (keyof ActivityRule)[]),
    ...(Object.keys(rule) as (keyof ActivityRule)[]),
  ]);
  for (const key of keys) {
    if (key === 'id') {
      continue;
    }
    if (JSON.stringify(rule[key]) !== JSON.stringify(base[key])) {
      patch[key] = rule[key];
    }
  }
  return Object.keys(patch).length > 0 ? { id: rule.id, ...patch } : null;
}

function buildActivityRulesDelta(
  current: readonly ActivityRule[],
  defaults: readonly ActivityRule[],
): ActivityRulesDelta | null {
  const defaultById = new Map(defaults.map((rule) => [rule.id, rule]));
  const currentById = new Map(current.map((rule) => [rule.id, rule]));
  const changed: Record<string, unknown>[] = [];
  const custom: ActivityRule[] = [];
  for (const rule of current) {
    const base = defaultById.get(rule.id);
    if (!base) {
      custom.push(rule);
      continue;
    }
    const patch = rulePatch(rule, base);
    if (patch) {
      changed.push(patch);
    }
  }
  const removed = defaults.filter((rule) => !currentById.has(rule.id)).map((rule) => rule.id);
  if (changed.length === 0 && custom.length === 0 && removed.length === 0) {
    return null;
  }
  return {
    ...(changed.length > 0 ? { c: changed } : {}),
    ...(custom.length > 0 ? { n: custom } : {}),
    ...(removed.length > 0 ? { r: removed } : {}),
  };
}

function expandActivityRulesDelta(delta: unknown, defaults: readonly ActivityRule[]): ActivityRule[] {
  if (!delta || typeof delta !== 'object') {
    return [...defaults];
  }
  const record = delta as Record<string, unknown>;
  const patches = Array.isArray(record['c']) ? record['c'] : [];
  const customRules = Array.isArray(record['n']) ? record['n'] : [];
  const removed = Array.isArray(record['r'])
    ? record['r'].filter((id): id is string => typeof id === 'string')
    : [];
  const patchById = new Map<string, Record<string, unknown>>();
  for (const item of patches) {
    if (item && typeof item === 'object') {
      const patch = item as Record<string, unknown>;
      if (typeof patch['id'] === 'string') {
        patchById.set(patch['id'], patch);
      }
    }
  }
  const removedSet = new Set(removed);
  const result = defaults
    .filter((rule) => !removedSet.has(rule.id))
    .map((rule) => {
      const patch = patchById.get(rule.id);
      // Patches are absolute field values, so a shallow merge is lossless.
      return patch ? ({ ...rule, ...patch } as ActivityRule) : rule;
    });
  for (const rule of customRules) {
    if (rule && typeof rule === 'object' && typeof (rule as ActivityRule).id === 'string') {
      const typed = rule as ActivityRule;
      if (!result.some((existing) => existing.id === typed.id)) {
        result.push(typed);
      }
    }
  }
  return result;
}

function compactConfigPayload(config: PersistedConfig): Record<string, unknown> {
  const defaults = createDefaultConfig();
  const safe = sanitizePersistedConfig(config);
  const payload: Record<string, unknown> = {};

  for (const [key, shortKey] of SHORT_KEY_MAP) {
    if (key === 'activityRules') {
      continue; // encoded below as a delta against the defaults
    }
    // Only fields that differ from the defaults are persisted; the short keys keep the JSON tiny.
    if (JSON.stringify(safe[key]) !== JSON.stringify(defaults[key])) {
      payload[shortKey] = safe[key];
    }
  }
  const rulesDelta = buildActivityRulesDelta(safe.activityRules, defaults.activityRules);
  if (rulesDelta) {
    payload[RULES_DELTA_KEY] = rulesDelta;
  }
  return payload;
}

/** Expands short payload keys back to PersistedConfig field names (long keys kept for forward compatibility). */
function expandCompactPayload(parsed: Record<string, unknown>): Record<string, unknown> {
  const expanded: Record<string, unknown> = {};
  for (const [longKey, shortKey] of SHORT_KEY_MAP) {
    if (Object.prototype.hasOwnProperty.call(parsed, shortKey)) {
      expanded[longKey] = parsed[shortKey];
    } else if (Object.prototype.hasOwnProperty.call(parsed, longKey)) {
      expanded[longKey] = parsed[longKey];
    }
  }
  // New "ard" delta (also accepts the older full-array "ar" payload via the map above).
  if (Object.prototype.hasOwnProperty.call(parsed, RULES_DELTA_KEY)) {
    expanded['activityRules'] = expandActivityRulesDelta(
      parsed[RULES_DELTA_KEY],
      createDefaultConfig().activityRules,
    );
  }
  return expanded;
}

export async function encodeShareCode(config: PersistedConfig): Promise<string> {
  const payload = compactConfigPayload(config);
  const json = JSON.stringify(payload);
  const plain = new TextEncoder().encode(json);
  const checksum = crc32(plain);

  let compFlag = 0;
  let body: Uint8Array = plain;
  const compressed = await gzipCompress(plain);
  if (compressed && compressed.length < plain.length) {
    compFlag = 1;
    body = compressed;
  }

  const out = new Uint8Array(S2_HEADER_BYTES + body.length);
  // High bit of the marker keeps the first byte non-zero, so base36 never loses leading bytes.
  out[0] = S2_MARKER_BASE | compFlag;
  const view = new DataView(out.buffer);
  view.setUint32(1, plain.length >>> 0, false);
  view.setUint32(5, checksum >>> 0, false);
  out.set(body, S2_HEADER_BYTES);

  return S2_PREFIX + bytesToBigInt(out).toString(36).toUpperCase();
}

function base36Decode(code: string): bigint {
  let value = 0n;
  for (const ch of code) {
    const digit = parseInt(ch, 36);
    if (Number.isNaN(digit) || digit < 0 || digit >= 36) {
      throw new Error('Некорректный символ в коде конфигурации.');
    }
    value = value * 36n + BigInt(digit);
  }
  return value;
}

/** Shared body validation: plainLen limits, gzip flag, length and CRC32 checks, JSON parsing. */
async function payloadBytesToJson(
  compFlag: number,
  body: Uint8Array,
  plainLen: number,
  expectedCrc: number,
): Promise<Record<string, unknown>> {
  if (plainLen === 0 || plainLen > MAX_PLAIN_BYTES) {
    throw new Error('Недопустимый размер данных в коде конфигурации.');
  }

  let plain: Uint8Array;
  if (compFlag === 1) {
    try {
      plain = await gzipDecompress(body, Math.min(MAX_PLAIN_BYTES, plainLen + 1024));
    } catch {
      throw new Error('Не удалось распаковать данные кода.');
    }
  } else if (compFlag === 0) {
    plain = body;
  } else {
    throw new Error('Неподдерживаемый метод сжатия кода.');
  }

  if (plain.length !== plainLen) {
    throw new Error('Размер данных в коде конфигурации не совпадает.');
  }
  if (crc32(plain) !== expectedCrc) {
    throw new Error('Ошибка контрольной суммы (CRC32): код повреждён.');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(plain));
  } catch {
    throw new Error('Повреждённая структура данных в коде.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Некорректное содержимое кода конфигурации.');
  }
  return parsed as Record<string, unknown>;
}

/** Legacy "SOL1" numeric code: decimal BigInt over [MAGIC][compFlag][plainLen][crc32][body]. */
async function decodeLegacyShareCode(clean: string): Promise<PersistedConfig> {
  const value = BigInt(clean);
  if (value <= CODE_ADD || (value - CODE_ADD) % CODE_MULT !== 0n) {
    throw new Error('Некорректный или повреждённый код конфигурации.');
  }

  const rawNum = (value - CODE_ADD) / CODE_MULT;
  const bytes = bigIntToBytes(rawNum);
  if (
    bytes.length < 13 ||
    bytes[0] !== MAGIC[0] ||
    bytes[1] !== MAGIC[1] ||
    bytes[2] !== MAGIC[2] ||
    bytes[3] !== MAGIC[3]
  ) {
    throw new Error('Неверный формат кода таблицы.');
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const plainLen = view.getUint32(5, false);
  const expectedCrc = view.getUint32(9, false);
  const parsed = await payloadBytesToJson(bytes[4], bytes.slice(13), plainLen, expectedCrc);

  // Legacy payloads already use long field names, so they are sanitized as-is.
  return sanitizePersistedConfig(parsed);
}

/** Current "S2" base36 code: header [0x80|compFlag][uint32 plainLen][uint32 crc32] + body. */
async function decodeS2ShareCode(clean: string): Promise<PersistedConfig> {
  const upper = clean.toUpperCase();
  if (!S2_CODE_RE.test(upper)) {
    throw new Error('Неверный формат кода таблицы (ожидается код вида S2…).');
  }

  const bytes = bigIntToBytes(base36Decode(upper.slice(S2_PREFIX.length)));
  if (bytes.length < S2_HEADER_BYTES) {
    throw new Error('Неверный формат кода таблицы.');
  }

  const marker = bytes[0];
  if (marker !== S2_MARKER_BASE && marker !== S2_MARKER_BASE + 1) {
    throw new Error('Неподдерживаемый формат или метод сжатия кода.');
  }
  const compFlag = marker & 1;

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const plainLen = view.getUint32(1, false);
  const expectedCrc = view.getUint32(5, false);
  const parsed = await payloadBytesToJson(compFlag, bytes.slice(S2_HEADER_BYTES), plainLen, expectedCrc);

  return sanitizePersistedConfig(expandCompactPayload(parsed));
}

export async function decodeShareCode(input: string): Promise<PersistedConfig> {
  const clean = extractShareCode(input);
  if (!clean) {
    throw new Error('Код не найден. Вставьте код (S2…) или ссылку с параметром #s=…');
  }
  if (clean.length > MAX_CODE_CHARS) {
    throw new Error('Код конфигурации превышает допустимый размер.');
  }

  // Legacy codes are pure decimal; the new compact format always starts with the "S2" prefix.
  if (/^\d+$/.test(clean)) {
    return decodeLegacyShareCode(clean);
  }
  return decodeS2ShareCode(clean);
}

export function extractShareCode(rawInput: string): string {
  const trimmed = String(rawInput ?? '').trim();
  if (!trimmed) {
    return '';
  }

  const paramMatch = SHARE_PARAM_RE.exec(trimmed);
  if (paramMatch?.[1]) {
    return paramMatch[1];
  }

  // Pasted codes may contain accidental internal whitespace/newlines (legacy behavior).
  const compact = trimmed.replace(/\s+/g, '');
  if (RAW_SHARE_CODE_RE.test(compact)) {
    return compact;
  }

  return '';
}
