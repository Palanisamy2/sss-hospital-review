import { NextResponse } from 'next/server';
import {
  ensureDbReady,
  Department,
  Feedback,
  SurveySubmission,
  HospitalSettings,
} from '@/lib/db/models/index.js';
import { sendPrivateFeedbackAlert } from '@/lib/email.js';

export async function POST(request) {
  try {
    await ensureDbReady();
    const body = await request.json();
    const {
      overall_rating,
      comment,
      patient_name,
      patient_phone,
      patient_email,
      department_ratings = [],
    } = body;

    const numericOverall = Number(overall_rating);
    if (!numericOverall || numericOverall < 1 || numericOverall > 5) {
      return NextResponse.json(
        { error: 'Please select an overall star rating (1–5).' },
        { status: 400 }
      );
    }

    const isPositive = numericOverall >= 4;
    if (!isPositive && (!comment || !comment.trim())) {
      return NextResponse.json(
        { error: 'Please tell us what went wrong so hospital management can help.' },
        { status: 400 }
      );
    }

    const ip_address =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const submission = await SurveySubmission.create({
      overall_rating: numericOverall,
      type: isPositive ? 'public_redirect' : 'private_feedback',
      comment: comment ? comment.trim() : null,
      patient_name: patient_name ? patient_name.trim() : null,
      patient_phone: patient_phone ? patient_phone.trim() : null,
      patient_email: patient_email ? patient_email.trim() : null,
      status: isPositive ? 'resolved' : 'new',
      resolved_at: isPositive ? new Date() : null,
      ip_address,
    });

    // Save each department's individual rating
    const activeDepts = await Department.findAll();
    const deptById = new Map(activeDepts.map((d) => [d.id, d]));
    const breakdownForEmail = [];

    for (const item of department_ratings) {
      const deptId = Number(item.department_id);
      const deptRating = Number(item.rating);
      if (!deptId || !deptRating || deptRating < 1 || deptRating > 5) continue;
      const dept = deptById.get(deptId);
      if (!dept) continue;

      await Feedback.create({
        submission_id: submission.id,
        department_id: deptId,
        rating: deptRating,
        type: deptRating >= 4 ? 'public_redirect' : 'private_feedback',
        comment: item.comment ? item.comment.trim() : null,
        patient_name: submission.patient_name,
        patient_phone: submission.patient_phone,
        patient_email: submission.patient_email,
        status: isPositive ? 'resolved' : 'new',
        resolved_at: isPositive ? new Date() : null,
        ip_address,
      });

      breakdownForEmail.push({
        departmentName: dept.name,
        rating: deptRating,
        comment: item.comment ? item.comment.trim() : null,
      });
    }

    const hospital = await HospitalSettings.findByPk(1);

    // Send email alert to hospital admin if overall rating is 1-3 stars
    if (!isPositive && hospital?.alert_email) {
      const alertResult = await sendPrivateFeedbackAlert({
        hospitalName: hospital.hospital_name || 'SSS Hospital',
        alertEmail: hospital.alert_email,
        rating: numericOverall,
        comment: submission.comment,
        patientName: submission.patient_name,
        patientPhone: submission.patient_phone,
        patientEmail: submission.patient_email,
        feedbackId: submission.id,
        departmentBreakdown: breakdownForEmail,
      });

      if (alertResult.sent) {
        await submission.update({ email_alert_sent: true });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: submission.id,
        type: submission.type,
        overall_rating: submission.overall_rating,
        redirect_url: isPositive ? hospital?.google_review_url || null : null,
      },
    });
  } catch (error) {
    console.error('Survey submit error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
