export async function copyText(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export async function downloadFile(
  filename: string,
  content: string,
  mime: string,
): Promise<void> {
  // On mobile WebViews (like Capacitor Android APK), Web Share API provides reliable file/text export if <a download> isn't supported
  const isMobileWebView =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.());

  if (isMobileWebView && typeof navigator !== 'undefined' && navigator.share) {
    try {
      const file = new File([content], filename, { type: mime });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: filename,
          files: [file],
        });
        return;
      }
    } catch {
      // Fall through to standard download / share text
    }
    try {
      await navigator.share({
        title: filename,
        text: content,
      });
      return;
    } catch {
      // Fall through to anchor download
    }
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------- Cookie Token Extractor ----------
export function extractAuthToken(line: string): string | null {
  const m1 = line.match(/auth_token=([^;\s]+)/);
  if (m1 && m1[1]) return m1[1].replace(/^"|"$/g, '').trim();
  const m2 = line.match(/\tauth_token\t([^\s\r\n]+)/);
  if (m2 && m2[1]) return m2[1].trim();
  const m3 = line.match(/"name"\s*:\s*"auth_token"[\s\S]*?"value"\s*:\s*"([^"]+)"/);
  if (m3 && m3[1]) return m3[1].trim();
  const m4 = line.match(/"auth_token"\s*:\s*"([^"]+)"/);
  if (m4 && m4[1]) return m4[1].trim();
  return null;
}

export function maskToken(token: string): string {
  if (token.length <= 12) return '••••••••••••';
  return `${token.slice(0, 6)}••••••••••••${token.slice(-6)}`;
}

// ---------- RFC 6238 TOTP Generator ----------
const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export interface TotpEntry {
  serial: number;
  secret: string | null;
  label: string | null;
  digits: number;
  period: number;
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-512';
}

export function normalizeBase32(str: string): string {
  return str.toUpperCase().replace(/[\s\-=]+/g, '');
}

export function isValidBase32(str: string): boolean {
  const clean = normalizeBase32(str);
  if (clean.length < 8) return false;
  for (let i = 0; i < clean.length; i += 1) {
    if (BASE32.indexOf(clean[i]) === -1) return false;
  }
  return true;
}

export function decodeBase32(str: string): Uint8Array {
  const clean = normalizeBase32(str);
  const bytes: number[] = [];
  let bits = 0;
  let value = 0;
  for (let i = 0; i < clean.length; i += 1) {
    const idx = BASE32.indexOf(clean[i]);
    if (idx === -1) throw new Error('Invalid Base32');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(bytes);
}

function sha1Bytes(msg: Uint8Array): Uint8Array {
  const ml = msg.length * 8;
  const withOne = new Uint8Array(((msg.length + 9 + 63) >> 6) << 6);
  withOne.set(msg);
  withOne[msg.length] = 0x80;
  const view = new DataView(withOne.buffer);
  view.setUint32(withOne.length - 4, ml >>> 0, false);
  view.setUint32(withOne.length - 8, Math.floor(ml / 0x100000000), false);

  let h0 = 0x67452301;
  let h1 = 0xefcdab89;
  let h2 = 0x98badcfe;
  let h3 = 0x10325476;
  let h4 = 0xc3d2e1f0;
  const w = new Uint32Array(80);

  for (let i = 0; i < withOne.length; i += 64) {
    for (let j = 0; j < 16; j += 1) {
      w[j] = view.getUint32(i + j * 4, false);
    }
    for (let j = 16; j < 80; j += 1) {
      const n = w[j - 3] ^ w[j - 8] ^ w[j - 14] ^ w[j - 16];
      w[j] = (n << 1) | (n >>> 31);
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    for (let j = 0; j < 80; j += 1) {
      let f = 0;
      let k = 0;
      if (j < 20) {
        f = (b & c) | (~b & d);
        k = 0x5a827999;
      } else if (j < 40) {
        f = b ^ c ^ d;
        k = 0x6ed9eba1;
      } else if (j < 60) {
        f = (b & c) | (b & d) | (c & d);
        k = 0x8f1bbcdc;
      } else {
        f = b ^ c ^ d;
        k = 0xca62c1d6;
      }
      const temp = (((a << 5) | (a >>> 27)) + f + e + k + w[j]) >>> 0;
      e = d;
      d = c;
      c = ((b << 30) | (b >>> 2)) >>> 0;
      b = a;
      a = temp;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
  }
  const out = new Uint8Array(20);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, h0, false);
  ov.setUint32(4, h1, false);
  ov.setUint32(8, h2, false);
  ov.setUint32(12, h3, false);
  ov.setUint32(16, h4, false);
  return out;
}

function hmacSha1Sync(keyBytes: Uint8Array, dataBytes: Uint8Array): Uint8Array {
  let k = keyBytes;
  if (k.length > 64) k = sha1Bytes(k);
  const oPad = new Uint8Array(64);
  const iPad = new Uint8Array(64);
  for (let i = 0; i < 64; i += 1) {
    const b = i < k.length ? k[i] : 0;
    oPad[i] = b ^ 0x5c;
    iPad[i] = b ^ 0x36;
  }
  const inner = new Uint8Array(64 + dataBytes.length);
  inner.set(iPad);
  inner.set(dataBytes, 64);
  const innerHash = sha1Bytes(inner);
  const outer = new Uint8Array(64 + innerHash.length);
  outer.set(oPad);
  outer.set(innerHash, 64);
  return sha1Bytes(outer);
}

export function parseTotpLine(line: string, serial: number): TotpEntry {
  const trimmed = line.trim();
  if (trimmed.toLowerCase().startsWith('otpauth://')) {
    try {
      const u = new URL(trimmed);
      const sec = u.searchParams.get('secret') || '';
      const dig = parseInt(u.searchParams.get('digits') || '6', 10);
      const per = parseInt(u.searchParams.get('period') || '30', 10);
      const algRaw = (u.searchParams.get('algorithm') || 'SHA1').toUpperCase();
      let alg: TotpEntry['algorithm'] = 'SHA-1';
      if (algRaw === 'SHA256' || algRaw === 'SHA-256') alg = 'SHA-256';
      if (algRaw === 'SHA512' || algRaw === 'SHA-512') alg = 'SHA-512';
      const pathLabel = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
      const issuer = u.searchParams.get('issuer');
      if (isValidBase32(sec)) {
        return {
          serial,
          secret: normalizeBase32(sec),
          label: pathLabel || issuer || null,
          digits: dig >= 6 && dig <= 8 ? dig : 6,
          period: per >= 10 && per <= 120 ? per : 30,
          algorithm: alg,
        };
      }
    } catch {
      // Invalid URI
    }
    return { serial, secret: null, label: null, digits: 6, period: 30, algorithm: 'SHA-1' };
  }

  if (isValidBase32(trimmed)) {
    return {
      serial,
      secret: normalizeBase32(trimmed),
      label: null,
      digits: 6,
      period: 30,
      algorithm: 'SHA-1',
    };
  }

  const parts = trimmed
    .split(/[:|\t,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    if (normalizeBase32(parts[i]).length >= 16 && isValidBase32(parts[i])) {
      return {
        serial,
        secret: normalizeBase32(parts[i]),
        label: parts.length > 1 && i > 0 ? parts[0] : null,
        digits: 6,
        period: 30,
        algorithm: 'SHA-1',
      };
    }
  }
  return { serial, secret: null, label: null, digits: 6, period: 30, algorithm: 'SHA-1' };
}

export async function generateTotp(entry: TotpEntry, nowMs: number): Promise<string> {
  if (!entry.secret) throw new Error('Missing secret');
  const keyBytes = decodeBase32(entry.secret);
  const counter = Math.floor(nowMs / 1000 / entry.period);
  const buf = new ArrayBuffer(8);
  const view = new DataView(buf);
  view.setUint32(0, Math.floor(counter / 0x100000000), false);
  view.setUint32(4, counter >>> 0, false);

  let hmac: Uint8Array;
  if (window.crypto && window.crypto.subtle) {
    const rawBuffer = new Uint8Array(keyBytes).buffer;
    const cryptoKey = await window.crypto.subtle.importKey(
      'raw',
      rawBuffer,
      { name: 'HMAC', hash: { name: entry.algorithm } },
      false,
      ['sign'],
    );
    const sig = await window.crypto.subtle.sign('HMAC', cryptoKey, buf);
    hmac = new Uint8Array(sig);
  } else {
    hmac = hmacSha1Sync(keyBytes, new Uint8Array(buf));
  }

  const offset = hmac[hmac.length - 1] & 0x0f;
  const bin =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(bin % Math.pow(10, entry.digits)).padStart(entry.digits, '0');
}

export function formatTotp(code: string | undefined): string {
  if (!code) return '------';
  if (code.length === 6) return `${code.slice(0, 3)} ${code.slice(3)}`;
  if (code.length === 8) return `${code.slice(0, 4)} ${code.slice(4)}`;
  return code;
}

// ---------- US Name Generator ----------
const MALE_NAMES = [
  'Liam', 'Noah', 'Oliver', 'Elijah', 'James', 'William', 'Benjamin', 'Lucas',
  'Henry', 'Theodore', 'Jack', 'Levi', 'Alexander', 'Mason', 'Ethan', 'Daniel',
  'Jacob', 'Michael', 'Logan', 'Jackson', 'Sebastian', 'Aiden', 'Matthew', 'Samuel',
  'David', 'Joseph', 'Carter', 'Owen', 'Wyatt', 'John', 'Luke', 'Dylan',
  'Grayson', 'Isaac', 'Gabriel', 'Julian', 'Mateo', 'Anthony', 'Jaxon', 'Lincoln',
  'Joshua', 'Christopher', 'Andrew', 'Caleb', 'Ryan', 'Nathan', 'Adrian', 'Christian',
  'Maverick', 'Colton', 'Hunter', 'Cameron', 'Connor', 'Landon', 'Austin', 'Nolan',
  'Parker', 'Cooper', 'Chase', 'Evan',
];

const FEMALE_NAMES = [
  'Olivia', 'Emma', 'Charlotte', 'Amelia', 'Sophia', 'Isabella', 'Ava', 'Mia',
  'Evelyn', 'Luna', 'Harper', 'Camila', 'Sofia', 'Scarlett', 'Elizabeth', 'Eleanor',
  'Emily', 'Chloe', 'Mila', 'Violet', 'Penelope', 'Aria', 'Layla', 'Abigail',
  'Ella', 'Avery', 'Hazel', 'Nora', 'Riley', 'Lily', 'Ellie', 'Zoey',
  'Lillian', 'Addison', 'Grace', 'Natalie', 'Hannah', 'Brooklyn', 'Audrey', 'Claire',
  'Skylar', 'Bella', 'Savannah', 'Leah', 'Anna', 'Caroline', 'Genesis', 'Aaliyah',
  'Kennedy', 'Kinsley', 'Allison', 'Maya', 'Sarah', 'Madelyn', 'Madison', 'Peyton',
  'Autumn', 'Hailey', 'Ruby', 'Serenity',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker',
  'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill',
  'Flores', 'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell',
  'Mitchell', 'Carter', 'Roberts', 'Phillips', 'Evans', 'Turner', 'Parker', 'Collins',
  'Edwards', 'Stewart', 'Morris', 'Morales', 'Murphy', 'Cook', 'Rogers', 'Morgan',
  'Peterson', 'Cooper', 'Reed', 'Bailey', 'Bell', 'Gomez', 'Kelly', 'Howard',
  'Ward', 'Cox', 'Diaz', 'Richardson', 'Wood', 'Watson', 'Brooks', 'Bennett',
  'Gray', 'James', 'Reyes', 'Cruz', 'Hughes', 'Price', 'Myers', 'Long', 'Foster',
  'Sanders', 'Ross', 'Powell', 'Sullivan', 'Russell', 'Jenkins', 'Perry', 'Butler',
];

export type NameGender = 'all' | 'male' | 'female';
export type NameFormat = 'full' | 'with_username' | 'username_only';

export interface GeneratedPerson {
  serial: number;
  fullName: string;
  username: string;
}

function pickRandom(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createUsername(first: string, last: string): string {
  const cf = first.toLowerCase().replace(/[^a-z]/g, '');
  const cl = last.toLowerCase().replace(/[^a-z]/g, '');
  const suffix = Math.floor(10 + Math.random() * 89);
  const pat = Math.floor(Math.random() * 3);
  if (pat === 0) return `${cf}_${cl}${suffix}`;
  if (pat === 1) return `${cf}${cl}${suffix}`;
  return `${cf}.${cl}`;
}

export function generateNamesBatch(gender: NameGender, count: number): GeneratedPerson[] {
  const seen = new Set<string>();
  const list: GeneratedPerson[] = [];
  let attempts = 0;
  while (list.length < count && attempts < count * 10) {
    attempts += 1;
    const pool =
      gender === 'male'
        ? MALE_NAMES
        : gender === 'female'
          ? FEMALE_NAMES
          : Math.random() < 0.5
            ? MALE_NAMES
            : FEMALE_NAMES;
    const first = pickRandom(pool);
    const last = pickRandom(LAST_NAMES);
    const full = `${first} ${last}`;
    if (seen.has(full) && attempts < count * 5) continue;
    seen.add(full);
    list.push({
      serial: list.length + 1,
      fullName: full,
      username: createUsername(first, last),
    });
  }
  return list;
}

export function formatPersonText(p: GeneratedPerson, format: NameFormat): string {
  if (format === 'username_only') return p.username;
  if (format === 'with_username') return `${p.fullName} | @${p.username}`;
  return p.fullName;
}
