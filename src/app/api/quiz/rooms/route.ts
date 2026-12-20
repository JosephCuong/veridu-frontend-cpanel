import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { applyRefreshedAuthCookies, verifyApiAuth } from '@/lib/apiAuth';

export const dynamic = 'force-dynamic';

const VALID_ROOM_STATUSES = new Set([
  'waiting',
  'playing',
  'question_active',
  'showing_answer',
  'leaderboard',
  'finished',
  'ended',
]);

// Public/Player safe room metadata lookup (NEVER returns answers/questions array to players)
// Authenticated Host/Admin queries:
//   - ?mine=1           -> list recent managed rooms (metadata only)
//   - ?pin=XXXXXX&host=1 -> full room payload including questions for owner/admin to resume hosting
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const mine = searchParams.get('mine') === '1';
    const hostMode = searchParams.get('host') === '1';
    const adminDb = getSupabaseServerClient();

    if (mine) {
      const auth = await verifyApiAuth(req, 'quiz_manager');
      if (!auth.authenticated || !auth.user) {
        return auth.response!;
      }

      let query = adminDb
        .from('quiz_rooms')
        .select(
          'id, room_code, title, host_id, created_by, host_name, status, is_locked, progression_mode, time_per_question, max_participants, current_question_index, questions, created_at'
        )
        .order('created_at', { ascending: false })
        .limit(15);

      if (!auth.user.isAdmin) {
        query = query.or(`host_id.eq.${auth.user.id},created_by.eq.${auth.user.id}`);
      }

      const { data, error } = await query;
      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }

      const rooms = (data || []).map((row: any) => ({
        id: row.id,
        roomPin: row.room_code,
        title: row.title || 'Phòng Thi Đấu Trực Tiếp VERIDU',
        hostName: row.host_name || 'Quản Trò GLV',
        status: row.status || 'waiting',
        isLocked: Boolean(row.is_locked),
        progressionMode: row.progression_mode || 'host_manual',
        timePerQuestionSeconds: row.time_per_question || 20,
        maxParticipants: row.max_participants || 50,
        currentQuestionIndex: row.current_question_index || 0,
        totalQuestions: Array.isArray(row.questions) ? row.questions.length : 0,
        created_at: row.created_at,
      }));

      const res = NextResponse.json({ success: true, rooms });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    const pin = (searchParams.get('pin') || '').replace(/\D/g, '').slice(0, 6);

    if (pin.length !== 6) {
      return NextResponse.json({ success: false, error: 'Mã PIN phòng thi phải gồm đúng 6 chữ số.' }, { status: 400 });
    }

    if (hostMode) {
      const auth = await verifyApiAuth(req, 'quiz_manager');
      if (!auth.authenticated || !auth.user) {
        return auth.response!;
      }

      const { data, error } = await adminDb
        .from('quiz_rooms')
        .select(
          'id, room_code, title, host_id, created_by, host_name, status, is_locked, progression_mode, time_per_question, max_participants, current_question_index, questions, leaderboard, created_at'
        )
        .eq('room_code', pin)
        .maybeSingle();

      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      if (!data) {
        return NextResponse.json({ success: false, error: 'Không tìm thấy phòng thi với mã PIN này.' }, { status: 404 });
      }

      const isOwner = data.host_id === auth.user.id || data.created_by === auth.user.id;
      if (!isOwner && !auth.user.isAdmin) {
        return NextResponse.json({ success: false, error: 'Bạn không có quyền mở điều khiển phòng thi này.' }, { status: 403 });
      }

      const res = NextResponse.json({
        success: true,
        room: {
          id: data.id,
          roomPin: data.room_code,
          title: data.title || 'Phòng Thi Đấu Trực Tiếp VERIDU',
          hostId: data.host_id,
          hostName: data.host_name || 'Quản Trò GLV',
          status: data.status || 'waiting',
          isLocked: Boolean(data.is_locked),
          progressionMode: data.progression_mode || 'host_manual',
          timePerQuestionSeconds: data.time_per_question || 20,
          maxParticipants: data.max_participants || 50,
          currentQuestionIndex: data.current_question_index || 0,
          totalQuestions: Array.isArray(data.questions) ? data.questions.length : 0,
          questions: Array.isArray(data.questions) ? data.questions : [],
          leaderboard: Array.isArray(data.leaderboard) ? data.leaderboard : [],
          created_at: data.created_at,
        },
      });
      return applyRefreshedAuthCookies(res, auth.refreshedSession);
    }

    const { data, error } = await adminDb
      .from('quiz_rooms')
      .select(
        'id, room_code, title, host_name, status, is_locked, progression_mode, time_per_question, max_participants, current_question_index, questions, leaderboard, created_at'
      )
      .eq('room_code', pin)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
    if (!data) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy phòng thi với mã PIN này.' }, { status: 404 });
    }

    const totalQuestions = Array.isArray(data.questions) ? data.questions.length : 0;

    return NextResponse.json({
      success: true,
      room: {
        id: data.id,
        roomPin: data.room_code,
        title: data.title || 'Phòng Thi Đấu Trực Tiếp VERIDU',
        hostName: data.host_name || 'Quản Trò GLV',
        status: data.status || 'waiting',
        isLocked: Boolean(data.is_locked),
        progressionMode: data.progression_mode || 'host_manual',
        timePerQuestionSeconds: data.time_per_question || 20,
        maxParticipants: data.max_participants || 50,
        currentQuestionIndex: data.current_question_index || 0,
        totalQuestions,
        leaderboard: Array.isArray(data.leaderboard) ? data.leaderboard : [],
        created_at: data.created_at,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tải thông tin phòng thi.' }, { status: 500 });
  }
}

// Create a new live room (Admin / GLV / Instructor only)
export async function POST(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'quiz_manager');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const roomPin = String(body?.roomPin || '').replace(/\D/g, '').slice(0, 6);
    const title = String(body?.title || 'Đấu Trường Giáo Lý & Kinh Thánh VERIDU').trim();
    const progressionMode = body?.progressionMode === 'auto_timer' ? 'auto_timer' : 'host_manual';
    const timePerQuestionSeconds = Math.min(120, Math.max(5, Number(body?.timePerQuestionSeconds) || 20));
    const maxParticipants = Math.min(500, Math.max(2, Number(body?.maxParticipants) || 50));
    const questions = Array.isArray(body?.questions) ? body.questions : [];

    if (roomPin.length !== 6) {
      return NextResponse.json({ success: false, error: 'Mã PIN không hợp lệ.' }, { status: 400 });
    }
    if (questions.length === 0) {
      return NextResponse.json({ success: false, error: 'Phòng thi cần ít nhất 1 câu hỏi.' }, { status: 400 });
    }

    const adminDb = getSupabaseServerClient();
    const { data, error } = await adminDb
      .from('quiz_rooms')
      .insert({
        room_code: roomPin,
        title,
        host_id: auth.user.id,
        created_by: auth.user.id,
        host_name: String(body?.hostName || auth.user.displayName || 'Quản Trò GLV').trim(),
        status: 'waiting',
        is_locked: false,
        progression_mode: progressionMode,
        time_per_question: timePerQuestionSeconds,
        max_participants: maxParticipants,
        current_question_index: 0,
        questions,
        leaderboard: [],
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }

    const res = NextResponse.json({
      success: true,
      room: {
        id: data.id,
        roomPin: data.room_code,
        title: data.title,
        hostId: data.host_id,
        hostName: data.host_name,
        status: data.status,
        isLocked: Boolean(data.is_locked),
        progressionMode: data.progression_mode,
        timePerQuestionSeconds: data.time_per_question,
        maxParticipants: data.max_participants,
        currentQuestionIndex: data.current_question_index,
        questions: data.questions || [],
        leaderboard: data.leaderboard || [],
        created_at: data.created_at,
      },
    });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi tạo phòng thi.' }, { status: 500 });
  }
}

// Update room state, lock toggle, or leaderboard (Host or Admin only)
export async function PATCH(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'any');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const body = await req.json();
    const roomPin = String(body?.roomPin || '').replace(/\D/g, '').slice(0, 6);
    if (roomPin.length !== 6) {
      return NextResponse.json({ success: false, error: 'Thiếu mã PIN phòng thi.' }, { status: 400 });
    }

    const adminDb = getSupabaseServerClient();
    const { data: existing, error: fetchErr } = await adminDb
      .from('quiz_rooms')
      .select('id, host_id, created_by')
      .eq('room_code', roomPin)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy phòng thi.' }, { status: 404 });
    }

    const isOwner = existing.host_id === auth.user.id || existing.created_by === auth.user.id;
    if (!isOwner && !auth.user.isAdmin) {
      return NextResponse.json({ success: false, error: 'Bạn không có quyền điều khiển phòng thi này.' }, { status: 403 });
    }

    const updates: Record<string, any> = {
      updated_at: new Date().toISOString(),
    };

    if (typeof body.status === 'string' && VALID_ROOM_STATUSES.has(body.status)) {
      updates.status = body.status;
    }
    if (typeof body.current_question_index === 'number' && body.current_question_index >= 0) {
      updates.current_question_index = body.current_question_index;
    }
    if (typeof body.is_locked === 'boolean') {
      updates.is_locked = body.is_locked;
    }
    if (Array.isArray(body.leaderboard)) {
      updates.leaderboard = body.leaderboard;
    }

    const { error: updateErr } = await adminDb
      .from('quiz_rooms')
      .update(updates)
      .eq('id', existing.id);

    if (updateErr) {
      return NextResponse.json({ success: false, error: updateErr.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi cập nhật phòng thi.' }, { status: 500 });
  }
}

// Delete a room (Owner or Admin only)
export async function DELETE(req: NextRequest) {
  try {
    const auth = await verifyApiAuth(req, 'quiz_manager');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }

    const { searchParams } = new URL(req.url);
    const roomPin = (searchParams.get('pin') || '').replace(/\D/g, '').slice(0, 6);
    if (roomPin.length !== 6) {
      return NextResponse.json({ success: false, error: 'Thiếu mã PIN phòng thi.' }, { status: 400 });
    }

    const adminDb = getSupabaseServerClient();
    const { data: existing, error: fetchErr } = await adminDb
      .from('quiz_rooms')
      .select('id, host_id, created_by')
      .eq('room_code', roomPin)
      .maybeSingle();

    if (fetchErr || !existing) {
      return NextResponse.json({ success: false, error: 'Không tìm thấy phòng thi.' }, { status: 404 });
    }

    const isOwner = existing.host_id === auth.user.id || existing.created_by === auth.user.id;
    if (!isOwner && !auth.user.isAdmin) {
      return NextResponse.json({ success: false, error: 'Bạn không có quyền xóa phòng thi này.' }, { status: 403 });
    }

    const { error: deleteErr } = await adminDb.from('quiz_rooms').delete().eq('id', existing.id);
    if (deleteErr) {
      return NextResponse.json({ success: false, error: deleteErr.message }, { status: 500 });
    }

    const res = NextResponse.json({ success: true });
    return applyRefreshedAuthCookies(res, auth.refreshedSession);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err?.message || 'Lỗi xóa phòng thi.' }, { status: 500 });
  }
}
