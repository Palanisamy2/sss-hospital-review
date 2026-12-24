import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import {
  ensureDbReady,
  SurveySubmission,
  Feedback,
  Department,
} from '@/lib/db/models/index.js';

const ALLOWED_STATUSES = ['new', 'in_progress', 'resolved'];

export async function PATCH(request, { params }) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const { id } = await params;
    const body = await request.json();
    const { status, admin_notes } = body;

    const submission = await SurveySubmission.findByPk(id, {
      include: [
        {
          model: Feedback,
          as: 'department_ratings',
          include: [
            { model: Department, as: 'department', attributes: ['id', 'name'] },
          ],
        },
      ],
    });

    if (!submission) {
      return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
    }

    const updates = {};
    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      updates.status = status;
      updates.resolved_at = status === 'resolved' ? new Date() : null;
    }

    if (admin_notes !== undefined) {
      updates.admin_notes = admin_notes;
    }

    await submission.update(updates);

    if (updates.status) {
      await Feedback.update(
        { status: updates.status, resolved_at: updates.resolved_at },
        { where: { submission_id: submission.id } }
      );
    }

    return NextResponse.json({
      success: true,
      data: submission,
    });
  } catch (error) {
    console.error('Update submission error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
