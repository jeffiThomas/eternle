const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value.trim());
}

/** Compare UUIDs from DB vs AsyncStorage without case/dash mismatches */
export function idsEqual(a: string, b: string): boolean {
  const na = a.replace(/-/g, '').toLowerCase();
  const nb = b.replace(/-/g, '').toLowerCase();
  return na.length > 0 && na === nb;
}

const SHORT_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomShortCode(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    const j = Math.floor(Math.random() * SHORT_CODE_CHARS.length);
    out += SHORT_CODE_CHARS[j] ?? 'X';
  }
  return out;
}

export function normalizeShortCodeInput(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, '');
}
