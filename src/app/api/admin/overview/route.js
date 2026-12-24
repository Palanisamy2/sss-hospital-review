import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import { ensureDbReady, Department, Feedback } from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();

    const [departments, feedbacks] = await Promise.all([
      Department.findAll({
        order: [['display_order', 'ASC'], ['id', 'ASC']],
      }),
      Feedback.findAll({
        include: [{ model: Department, as: 'department', attributes: ['id', 'name', 'slug'] }],
        order: [['created_at', 'DESC']],
      }),
    ]);

    const totalScans = departments.reduce((sum, d) => sum + (d.scan_count || 0), 0);
    const totalRatings = feedbacks.length;
    const avgRating =
      totalRatings > 0
        ? Number(
            (
              feedbacks.reduce((sum, f) => sum + f.rating, 0) / totalRatings
            ).toFixed(2)
          )
        : 0;

    const googleRedirects = feedbacks.filter((f) => f.type === 'public_redirect').length;
    const privateFeedbacks = feedbacks.filter((f) => f.type === 'private_feedback');
    const openComplaints = privateFeedbacks.filter(
      (f) => f.status === 'new' || f.status === 'in_progress'
    ).length;
    const newComplaints = privateFeedbacks.filter((f) => f.status === 'new').length;

    const departmentStats = departments.map((dept) => {
      const deptFeedbacks = feedbacks.filter((f) => f.department_id === dept.id);
      const count = deptFeedbacks.length;
      const avg =
        count > 0
          ? Number(
              (
                deptFeedbacks.reduce((sum, f) => sum + f.rating, 0) / count
              ).toFixed(2)
            )
          : 0;
      const redirects = deptFeedbacks.filter((f) => f.type === 'public_redirect').length;
      const complaints = deptFeedbacks.filter((f) => f.type === 'private_feedback');
      const open = complaints.filter(
        (f) => f.status === 'new' || f.status === 'in_progress'
      ).length;

      return {
        id: dept.id,
        name: dept.name,
        slug: dept.slug,
        qr_code: dept.qr_code,
        is_active: dept.is_active,
        scan_count: dept.scan_count || 0,
        total_ratings: count,
        avg_rating: avg,
        google_redirects: redirects,
        private_count: complaints.length,
        open_complaints: open,
      };
    });

    const recentComplaints = privateFeedbacks.slice(0, 6).map((f) => ({
      id: f.id,
      department_id: f.department_id,
      department_name: f.department?.name || 'Department',
      rating: f.rating,
      comment: f.comment,
      patient_name: f.patient_name,
      status: f.status,
      created_at: f.created_at,
    }));

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          total_scans: totalScans,
          total_ratings: totalRatings,
          avg_rating: avgRating,
          google_redirects: googleRedirects,
          private_complaints: privateFeedbacks.length,
          open_complaints: openComplaints,
          new_complaints: newComplaints,
        },
        departments: departmentStats,
        recent_complaints: recentComplaints,
      },
    });
  } catch (error) {
    console.error('Overview API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
