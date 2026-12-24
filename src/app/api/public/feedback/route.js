import { NextResponse } from 'next/server';
import {
  ensureDbReady,
  Feedback,
  Department,
  HospitalSettings,
} from '@/lib/db/models/index.js';
import { sendPrivateFeedbackAlert } from '@/lib/email.js';

export async function POST(request) {
  try {
    await ensureDbReady();
    const body = await request.json();
    const {
      department_id,
      rating,
      comment,
      patient_name,
      patient_phone,
      patient_email,
    } = body;

    const numericRating = Number(rating);
    if (!department_id || !numericRating || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { error: 'Valid department_id and rating (1-5) are required' },
        { status: 400 }
      );
    }

    const department = await Department.findByPk(department_id);
    if (!department || !department.is_active) {
      return NextResponse.json(
        { error: 'Department not found or inactive' },
        { status: 404 }
      );
    }

    const isPositive = numericRating >= 4;
    if (!isPositive && (!comment || !comment.trim())) {
      return NextResponse.json(
        { error: 'Please describe what went wrong so we can assist you.' },
        { status: 400 }
      );
    }

    const ip_address =
      request.headers.get('x-forwarded-for') ||
      request.headers.get('x-real-ip') ||
      'unknown';

    const feedback = await Feedback.create({
      department_id: department.id,
      rating: numericRating,
      type: isPositive ? 'public_redirect' : 'private_feedback',
      comment: comment ? comment.trim() : null,
      patient_name: patient_name ? patient_name.trim() : null,
      patient_phone: patient_phone ? patient_phone.trim() : null,
      patient_email: patient_email ? patient_email.trim() : null,
      status: isPositive ? 'resolved' : 'new',
      resolved_at: isPositive ? new Date() : null,
      ip_address,
    });

    const hospital = await HospitalSettings.findByPk(1);

    // Send email alert to hospital admin for 1-3 star private feedback
    if (!isPositive && hospital?.alert_email) {
      const alertResult = await sendPrivateFeedbackAlert({
        hospitalName: hospital.hospital_name || 'SSS Hospital',
        alertEmail: hospital.alert_email,
        departmentName: department.name,
        rating: numericRating,
        comment: feedback.comment,
        patientName: feedback.patient_name,
        patientPhone: feedback.patient_phone,
        patientEmail: feedback.patient_email,
        feedbackId: feedback.id,
      });

      if (alertResult.sent) {
        await feedback.update({ email_alert_sent: true });
      }
    }

    return NextResponse.json({
      success: true,
      data: {
        id: feedback.id,
        type: feedback.type,
        rating: feedback.rating,
        redirect_url: isPositive ? hospital?.google_review_url || null : null,
      },
    });
  } catch (error) {
    console.error('Error submitting feedback:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
