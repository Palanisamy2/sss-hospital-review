import { NextResponse } from 'next/server';
import { Op } from 'sequelize';
import { getAuthUser } from '@/lib/auth.js';
import {
  ensureDbReady,
  SurveySubmission,
  Feedback,
  Department,
} from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const sp = request.nextUrl.searchParams;
    const type = sp.get('type'); // 'private_feedback' | 'public_redirect' | null
    const departmentId = sp.get('department_id');
    const status = sp.get('status');
    const search = sp.get('search')?.trim();

    const where = {};
    if (type) where.type = type;
    if (status && status !== 'all') where.status = status;

    if (search) {
      where[Op.or] = [
        { comment: { [Op.like]: `%${search}%` } },
        { patient_name: { [Op.like]: `%${search}%` } },
        { patient_phone: { [Op.like]: `%${search}%` } },
      ];
    }

    const [submissions, departments] = await Promise.all([
      SurveySubmission.findAll({
        where,
        include: [
          {
            model: Feedback,
            as: 'department_ratings',
            include: [
              { model: Department, as: 'department', attributes: ['id', 'name'] },
            ],
          },
        ],
        order: [['created_at', 'DESC']],
      }),
      Department.findAll({
        order: [['display_order', 'ASC'], ['id', 'ASC']],
        attributes: ['id', 'name'],
      }),
    ]);

    const filtered =
      departmentId && departmentId !== 'all'
        ? submissions.filter((s) =>
            (s.department_ratings || []).some(
              (dr) => dr.department_id === Number(departmentId)
            )
          )
        : submissions;

    return NextResponse.json({
      success: true,
      data: {
        submissions: filtered,
        departments,
      },
    });
  } catch (error) {
    console.error('Feedback list error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
