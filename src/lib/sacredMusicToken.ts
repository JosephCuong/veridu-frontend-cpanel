/**
 * Short-lived HMAC-SHA256 signed capability tokens for Sacred Music PDF streaming.
 * Uses Web Crypto API (compatible with Cloudflare Workers & Node 20+).
 */

export interface PdfStreamTokenPayload {
  sub: string;
  slug: string;
  mode: 'preview' | 'download';
  exp: number;
}

const DEFAULT_TTL_SEC = 10 * 60; // 10 minutes

function getSigningSecret(): string {
  const secret =
    process.env.VERIDU_PDF_SIGNING_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.VERIDU_LICENSE_PRIVATE_KEY ||
    '';
  if (!secret) {
    throw new Error('Missing server signing secret for PDF stream tokens.');
  }
  return `veridu-sacred-music-pdf-v1:${secret}`;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): Uint8Array {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function importHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    'raw',
    enc.encode(getSigningSecret()),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  );
}

export async function signPdfStreamToken(
  input: Omit<PdfStreamTokenPayload, 'exp'>,
  ttlSec: number = DEFAULT_TTL_SEC
): Promise<string> {
  const payload: PdfStreamTokenPayload = {
    ...input,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const enc = new TextEncoder();
  const payloadPart = toBase64Url(enc.encode(JSON.stringify(payload)));
  const key = await importHmacKey();
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(payloadPart));
  const sigPart = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadPart}.${sigPart}`;
}

export async function verifyPdfStreamToken(token: string): Promise<PdfStreamTokenPayload | null> {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadPart, sigPart] = parts;
    if (!payloadPart || !sigPart) return null;

    const enc = new TextEncoder();
    const key = await importHmacKey();
    const sigBytes = fromBase64Url(sigPart);
    const sigBuffer = new Uint8Array(sigBytes).buffer;
    const valid = await crypto.subtle.verify('HMAC', key, sigBuffer, enc.encode(payloadPart));
    if (!valid) return null;

    const decoded = new TextDecoder().decode(fromBase64Url(payloadPart));
    const parsed = JSON.parse(decoded) as PdfStreamTokenPayload;
    if (!parsed?.sub || !parsed?.slug || (parsed.mode !== 'preview' && parsed.mode !== 'download')) {
      return null;
    }
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
