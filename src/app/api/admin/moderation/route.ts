import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getSupabaseServerClient } from '@/lib/supabaseServer';
import { verifyApiAuth, applyRefreshedAuthCookies } from '@/lib/apiAuth';
import { revalidatePostPaths } from '@/lib/revalidateHelper';
import { sendAuthorApprovalNotice } from '@/lib/emailService';
import { resolveApplicationRole } from '@/lib/roles';

export async function GET(request: NextRequest) {
  try {
    const auth = await verifyApiAuth(request, 'admin');
    if (!auth.authenticated) {
      return auth.response!;
    }
    const supabase = getSupabaseServerClient();
    // 1. Pending Posts
    const { data: pendingPosts } = await supabase
      .from('posts')
      .select('id, slug, title, category, author_id, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    // 2. Pending Library Resources
    const { data: pendingResources } = await supabase
      .from('library_items')
      .select('id, slug, title, author, category, format, file_url, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    // 3. Pending Author Applications
    const { data: pendingApplications } = await supabase
      .from('author_applications')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    // 4. Pending Courses
    const { data: pendingCourses } = await supabase
      .from('courses')
      .select('id, slug, title, category, level, instructor_name, author_id, status, created_at')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    return NextResponse.json({
      posts: pendingPosts || [],
      resources: pendingResources || [],
      applications: pendingApplications || [],
      courses: pendingCourses || []
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await verifyApiAuth(request, 'admin');
    if (!auth.authenticated || !auth.user) {
      return auth.response!;
    }
    const supabase = getSupabaseServerClient();
    const adminId = auth.user.id;

    const body = await request.json();
    const { target_type, target_id, action } = body; // action: 'approve' | 'reject'

    if (!target_type || !target_id || !action) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const newStatus = action === 'approve' ? 'published' : 'rejected';

    if (target_type === 'post') {
      const { data: modPost } = await supabase
        .from('posts')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', target_id)
        .select('slug, title_en')
        .maybeSingle();
      revalidatePostPaths({ slug: modPost?.slug, titleEn: modPost?.title_en });
    } else if (target_type === 'resource') {
      await supabase.from('library_items').update({ status: newStatus, updated_at: new Date().toISOString() }).eq('id', target_id);
      revalidatePath('/thu-vien');
    } else if (target_type === 'course') {
      const courseStatus = action === 'approve' ? 'published' : 'draft';
      const { data: modCourse } = await supabase
        .from('courses')
        .update({
          status: courseStatus,
          published: action === 'approve'
        })
        .eq('id', target_id)
        .select('slug')
        .maybeSingle();
      revalidatePath('/');
      revalidatePath('/en');
      revalidatePath('/khoa-hoc');
      if (modCourse?.slug) revalidatePath(`/khoa-hoc/${modCourse.slug}`);
    } else if (target_type === 'application') {
      const appStatus = action === 'approve' ? 'approved' : 'rejected';
      const { data: app } = await supabase.from('author_applications').update({ 
        status: appStatus, 
        reviewed_by: adminId, 
        updated_at: new Date().toISOString() 
      }).eq('id', target_id).select().single();

      // If approved, upgrade profile role & sync with user_roles table
      if (action === 'approve' && app && app.user_id) {
        const roleMapping = resolveApplicationRole(app.role_applied);

        const { error: profErr } = await supabase
          .from('profiles')
          .update({
            role: roleMapping.profileRole,
            is_verified_author: true,
            bio: app.bio,
            specialty: app.specialty,
            parish: app.parish || undefined,
            diocese: app.diocese || undefined,
            updated_at: new Date().toISOString(),
          })
          .eq('id', app.user_id);

        if (profErr) {
          return NextResponse.json(
            { error: `Không thể cập nhật vai trò hồ sơ: ${profErr.message}` },
            { status: 500 }
          );
        }

        const { error: roleErr } = await supabase.from('user_roles').upsert(
          {
            user_id: app.user_id,
            role_id: roleMapping.roleId,
            is_primary: true,
            granted_at: new Date().toISOString(),
            granted_by: adminId,
          },
          { onConflict: 'user_id,role_id' }
        );

        if (roleErr) {
          return NextResponse.json(
            { error: `Không thể đồng bộ bảng phân quyền: ${roleErr.message}` },
            { status: 500 }
          );
        }
      }

      // Gửi email chúc mừng và thông báo phê duyệt tới tác giả (non-blocking)
      if (action === 'approve' && app && app.email) {
        sendAuthorApprovalNotice({
          id: app.id,
          full_name: app.full_name,
          christian_name: app.christian_name,
          email: app.email,
          phone: app.phone,
          diocese: app.diocese,
          parish: app.parish,
          role_applied: app.role_applied,
          bio: app.bio,
          specialty: app.specialty,
          sample_work_url: app.sample_work_url
        }).catch(err => console.error('[API moderation] Lỗi gửi email phê duyệt tới tác giả:', err));
      }
    }

    const response = NextResponse.json({ success: true, message: `Thao tác ${action} thành công!` });
    return applyRefreshedAuthCookies(response, auth.refreshedSession);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
