import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import {
  ensureDbReady,
  HospitalSettings,
  Department,
  Feedback,
  SurveySubmission,
} from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();

    const [hospital, departments, deptFeedbacks, submissions] = await Promise.all([
      HospitalSettings.findByPk(1),
      Department.findAll({
        order: [['display_order', 'ASC'], ['id', 'ASC']],
      }),
      Feedback.findAll({
        include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }],
      }),
      SurveySubmission.findAll({
        include: [
          {
            model: Feedback,
            as: 'department_ratings',
            include: [{ model: Department, as: 'department', attributes: ['id', 'name'] }],
          },
        ],
        order: [['created_at', 'DESC']],
      }),
    ]);

    const totalScans = hospital?.total_scans || 0;
    const totalSurveys = submissions.length;
    const avgOverallRating =
      totalSurveys > 0
        ? Number(
            (
              submissions.reduce((sum, s) => sum + s.overall_rating, 0) /
              totalSurveys
            ).toFixed(2)
          )
        : 0;

    const googleRedirects = submissions.filter(
      (s) => s.type === 'public_redirect'
    ).length;
    const privateSubmissions = submissions.filter(
      (s) => s.type === 'private_feedback'
    );
    const openComplaints = privateSubmissions.filter(
      (s) => s.status === 'new' || s.status === 'in_progress'
    ).length;
    const newComplaints = privateSubmissions.filter(
      (s) => s.status === 'new'
    ).length;

    const departmentStats = departments.map((dept) => {
      const ratings = deptFeedbacks.filter((f) => f.department_id === dept.id);
      const count = ratings.length;
      const avg =
        count > 0
          ? Number(
              (
                ratings.reduce((sum, f) => sum + f.rating, 0) / count
              ).toFixed(2)
            )
          : 0;
      const positiveCount = ratings.filter((f) => f.rating >= 4).length;
      const lowCount = ratings.filter((f) => f.rating <= 3).length;

      return {
        id: dept.id,
        name: dept.name,
        slug: dept.slug,
        is_active: dept.is_active,
        total_ratings: count,
        avg_rating: avg,
        positive_count: positiveCount,
        low_count: lowCount,
      };
    });

    const recentComplaints = privateSubmissions.slice(0, 6).map((s) => ({
      id: s.id,
      overall_rating: s.overall_rating,
      comment: s.comment,
      patient_name: s.patient_name,
      status: s.status,
      created_at: s.created_at,
      department_ratings: (s.department_ratings || []).map((dr) => ({
        department_name: dr.department?.name || 'Department',
        rating: dr.rating,
        comment: dr.comment,
      })),
    }));

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          total_scans: totalScans,
          total_surveys: totalSurveys,
          avg_rating: avgOverallRating,
          google_redirects: googleRedirects,
          private_complaints: privateSubmissions.length,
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
