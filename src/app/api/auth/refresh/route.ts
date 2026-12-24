import { NextResponse } from 'next/server';
import { supabaseUrl, supabaseAnonKey } from '@/lib/supabaseClient';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { extractCookieValue } from '@/lib/apiAuth';
import { resolveUserRoleInfo, signRoleCookie } from '@/lib/roles';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const cookieHeader = request.headers.get('cookie') || '';
    const refreshToken = extractCookieValue(cookieHeader, 'veridu_refresh_token')?.trim();
    const isRemember = extractCookieValue(cookieHeader, 'veridu_remember') === '1';

    if (!refreshToken) {
      return NextResponse.json({ ok: false, error: 'Không tìm thấy phiên làm mới.' }, { status: 401 });
    }

    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
      cache: 'no-store',
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false, error: 'Phiên đăng nhập đã hết hạn.' }, { status: 401 });
    }

    const data: any = await res.json();
    if (!data?.access_token) {
      return NextResponse.json({ ok: false, error: 'Không thể làm mới phiên.' }, { status: 401 });
    }

    const isProd = process.env.NODE_ENV === 'production';
    const maxAge = isRemember ? 72 * 60 * 60 : undefined;
    const response = NextResponse.json({
      ok: true,
      session: {
        access_token: data.access_token,
        refresh_token: data.refresh_token || refreshToken,
      },
    });

    response.cookies.set('veridu_auth_token', data.access_token, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      ...(maxAge ? { maxAge } : {}),
    });

    if (data.refresh_token) {
      response.cookies.set('veridu_refresh_token', data.refresh_token, {
        httpOnly: true,
        secure: isProd,
        sameSite: 'lax',
        path: '/',
        ...(maxAge ? { maxAge } : {}),
      });
    }

    // Re-verify DB roles and refresh signed role + display cookies so role updates propagate immediately
    const userId = data?.user?.id ? String(data.user.id) : '';
    if (userId) {
      try {
        const adminDb = getSupabaseServerClient();
        const [{ data: profile }, { data: rolesRows }] = await Promise.all([
          adminDb.from('profiles').select('*').eq('id', userId).maybeSingle(),
          adminDb.from('user_roles').select('role_id').eq('user_id', userId),
        ]);
        const roleIds = (rolesRows || []).map((r: any) => String(r.role_id || '').toLowerCase());
        const roleInfo = resolveUserRoleInfo(profile?.role, roleIds, profile?.is_verified_author);
        const signedRoleCookie = await signRoleCookie(userId, roleInfo.tier, maxAge || 12 * 60 * 60);
        if (signedRoleCookie) {
          response.cookies.set('veridu_role_sig', signedRoleCookie, {
            httpOnly: true,
            secure: isProd,
            sameSite: 'lax',
            path: '/',
            ...(maxAge ? { maxAge } : {}),
          });
        }
        if (profile) {
          const userEmail = String(data.user.email || profile.email || '');
          const userCookiePayload = {
            id: userId,
            username: userEmail.split('@')[0] || 'member',
            email: userEmail,
            phone: profile.phone || '',
            displayName: profile.full_name || userEmail,
            fullName: profile.full_name || userEmail,
            christianName: profile.christian_name || '',
            parish: profile.parish || '',
            diocese: profile.diocese || '',
            vocation: profile.vocation || 'layperson',
            feastDay: profile.feast_day || '',
            provinceCity: profile.province_city || '',
            country: profile.country || 'VN',
            bio: profile.bio || '',
            role: roleInfo.displayRole,
            streak: profile.streak || 1,
            points: profile.points ?? 100,
            manna: profile.manna ?? 100,
            avatar: profile.avatar_url || '',
            selected_title: profile.current_title || 'NGƯỜI TÌM HIỂU',
            badges: Array.isArray(profile.badges) ? profile.badges : ['tan_tong'],
            profile_completed: Boolean(profile.profile_completed),
          };
          response.cookies.set('veridu_user', encodeURIComponent(JSON.stringify(userCookiePayload)), {
            secure: isProd,
            sameSite: 'lax',
            path: '/',
            ...(maxAge ? { maxAge } : {}),
          });
        }
      } catch {}
    }

    response.headers.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
    return response;
  } catch {
    return NextResponse.json({ ok: false, error: 'Lỗi làm mới phiên.' }, { status: 500 });
  }
}
