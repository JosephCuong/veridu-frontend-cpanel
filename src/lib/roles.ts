export type CanonicalRoleKey = 'student' | 'catechist' | 'author' | 'instructor' | 'admin';

export type SignedRoleTier = 'member' | 'author' | 'quiz_manager' | 'admin';

export interface CanonicalRoleConfig {
  key: CanonicalRoleKey;
  profileRole: string;
  roleId: string;
  displayLabel: string;
  isVerifiedAuthor: boolean;
}

export const CANONICAL_ROLE_MAP: Record<CanonicalRoleKey, CanonicalRoleConfig> = {
  student: {
    key: 'student',
    profileRole: 'Học Viên',
    roleId: 'student',
    displayLabel: 'Học Viên',
    isVerifiedAuthor: false,
  },
  catechist: {
    key: 'catechist',
    profileRole: 'Giáo Lý Viên',
    roleId: 'catechist',
    displayLabel: 'Giáo Lý Viên',
    isVerifiedAuthor: true,
  },
  author: {
    key: 'author',
    profileRole: 'Tác Giả / Học Giả',
    roleId: 'author',
    displayLabel: 'Tác Giả / Học Giả',
    isVerifiedAuthor: true,
  },
  instructor: {
    key: 'instructor',
    profileRole: 'Giảng Viên Thần Học',
    roleId: 'instructor',
    displayLabel: 'Giảng Viên Thần Học',
    isVerifiedAuthor: true,
  },
  admin: {
    key: 'admin',
    profileRole: 'admin',
    roleId: 'admin',
    displayLabel: 'Quản Trị Viên',
    isVerifiedAuthor: true,
  },
};

export interface ResolvedUserRoleInfo {
  isAdmin: boolean;
  isQuizManager: boolean;
  isAuthor: boolean;
  roleKey: CanonicalRoleKey;
  displayRole: string;
  tier: SignedRoleTier;
}

const ADMIN_ROLE_NAMES = new Set(['admin', 'quản trị viên', 'super_admin']);
const QUIZ_MANAGER_ROLE_NAMES = new Set([
  'giáo lý viên',
  'catechist',
  'teacher',
  'giảng viên',
  'giảng viên thần học',
  'instructor',
]);
const AUTHOR_ROLE_NAMES = new Set([
  'tác giả / học giả',
  'học giả veridu',
  'người đóng góp',
  'author',
  'scholar',
  'editor',
]);

/**
 * Single source of truth for resolving effective user roles across login, refresh,
 * API verification, and admin management. Prioritizes `user_roles` table rows so
 * promotions granted in `user_roles` take effect everywhere consistently.
 */
export function resolveUserRoleInfo(
  dbProfileRole: string | null | undefined,
  roleIds: string[] = [],
  isVerifiedAuthor?: boolean
): ResolvedUserRoleInfo {
  const dbRole = String(dbProfileRole || 'Học Viên').trim();
  const dbRoleLower = dbRole.toLowerCase();
  const normalizedIds = (roleIds || []).map((r) => String(r || '').trim().toLowerCase());

  const isAdmin =
    normalizedIds.includes('admin') ||
    normalizedIds.includes('super_admin') ||
    ADMIN_ROLE_NAMES.has(dbRoleLower);

  const isInstructor =
    normalizedIds.includes('instructor') ||
    dbRoleLower === 'instructor' ||
    dbRoleLower === 'giảng viên' ||
    dbRoleLower === 'giảng viên thần học';

  const isCatechist =
    normalizedIds.includes('catechist') ||
    normalizedIds.includes('teacher') ||
    dbRoleLower === 'catechist' ||
    dbRoleLower === 'teacher' ||
    dbRoleLower === 'giáo lý viên';

  const isQuizManager =
    isAdmin ||
    isInstructor ||
    isCatechist ||
    QUIZ_MANAGER_ROLE_NAMES.has(dbRoleLower);

  const isAuthor =
    isQuizManager ||
    Boolean(isVerifiedAuthor) ||
    normalizedIds.some((r) => r === 'author' || r === 'scholar' || r === 'editor') ||
    AUTHOR_ROLE_NAMES.has(dbRoleLower);

  let roleKey: CanonicalRoleKey = 'student';
  let displayRole = 'Học Viên';
  let tier: SignedRoleTier = 'member';

  if (isAdmin) {
    roleKey = 'admin';
    displayRole = 'Quản Trị Viên';
    tier = 'admin';
  } else if (isInstructor) {
    roleKey = 'instructor';
    displayRole = 'Giảng Viên Thần Học';
    tier = 'quiz_manager';
  } else if (isCatechist) {
    roleKey = 'catechist';
    displayRole = 'Giáo Lý Viên';
    tier = 'quiz_manager';
  } else if (isAuthor) {
    roleKey = 'author';
    displayRole = dbRoleLower === 'học giả veridu' ? 'Học Giả VERIDU' : 'Tác Giả / Học Giả';
    tier = 'author';
  } else if (dbRoleLower === 'người đóng góp') {
    roleKey = 'author';
    displayRole = 'Người Đóng Góp';
    tier = 'author';
  }

  return {
    isAdmin,
    isQuizManager,
    isAuthor,
    roleKey,
    displayRole,
    tier,
  };
}

export function resolveApplicationRole(roleApplied: string | null | undefined): CanonicalRoleConfig {
  const raw = String(roleApplied || '').toLowerCase();
  if (raw.includes('giảng') || raw.includes('instructor')) {
    return CANONICAL_ROLE_MAP.instructor;
  }
  if (raw.includes('giáo lý') || raw.includes('catechist')) {
    return CANONICAL_ROLE_MAP.catechist;
  }
  return CANONICAL_ROLE_MAP.author;
}

// ══════════════════════════════════════════════════════════════════════════
// EDGE-COMPATIBLE HMAC-SHA256 SIGNED ROLE COOKIE HELPERS
// ══════════════════════════════════════════════════════════════════════════

const VALID_TIERS = new Set<SignedRoleTier>(['member', 'author', 'quiz_manager', 'admin']);

function getRoleCookieSecret(): string {
  return (process.env.VERIDU_COOKIE_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

function bytesToHex(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let hex = '';
  for (let i = 0; i < arr.length; i++) {
    hex += arr[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function computeHmacHex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return bytesToHex(sig);
}

/**
 * Mints a tamper-evident HttpOnly role cookie:
 * `<userId>.<tier>.<expUnixSec>.<hexSignature>`
 * Returns null if no server signing secret is configured.
 */
export async function signRoleCookie(
  userId: string,
  tier: SignedRoleTier,
  maxAgeSec: number = 12 * 60 * 60
): Promise<string | null> {
  const secret = getRoleCookieSecret();
  if (!secret || !userId || !VALID_TIERS.has(tier)) return null;

  const safeMaxAge = Math.max(60, Math.floor(maxAgeSec));
  const exp = Math.floor(Date.now() / 1000) + safeMaxAge;
  const payload = `${userId}.${tier}.${exp}`;
  const sig = await computeHmacHex(payload, secret);
  return `${payload}.${sig}`;
}

export interface VerifiedRoleCookie {
  userId: string;
  tier: SignedRoleTier;
  exp: number;
}

/**
 * Verifies a signed `veridu_role_sig` cookie using Web Crypto HMAC-SHA256.
 * Fails closed (returns null) on missing secret, malformed format, expiry, or mismatch.
 */
export async function verifyRoleCookie(
  cookieValue: string | null | undefined
): Promise<VerifiedRoleCookie | null> {
  const secret = getRoleCookieSecret();
  if (!secret || !cookieValue || typeof cookieValue !== 'string') return null;

  const parts = cookieValue.trim().split('.');
  if (parts.length !== 4) return null;

  const [userId, rawTier, expStr, providedSig] = parts;
  if (!userId || !VALID_TIERS.has(rawTier as SignedRoleTier)) return null;
  if (!/^\d+$/.test(expStr) || !/^[a-f0-9]{64}$/i.test(providedSig)) return null;

  const exp = Number(expStr);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(exp) || exp <= nowSec) return null;

  const payload = `${userId}.${rawTier}.${expStr}`;
  const expectedSig = await computeHmacHex(payload, secret);
  if (!timingSafeHexEqual(expectedSig, providedSig.toLowerCase())) {
    return null;
  }

  return {
    userId,
    tier: rawTier as SignedRoleTier,
    exp,
  };
}
