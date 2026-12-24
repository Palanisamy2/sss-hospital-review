import { NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth.js';
import { ensureDbReady, HospitalSettings } from '@/lib/db/models/index.js';
import { sendTestEmail } from '@/lib/email.js';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await ensureDbReady();
  const hospital = await HospitalSettings.findByPk(1);
  return NextResponse.json({ success: true, data: hospital });
}

export async function PUT(request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const body = await request.json();
    const hospital = await HospitalSettings.findByPk(1);

    const payload = {
      hospital_name: body.hospital_name?.trim() || 'SSS Hospital',
      logo_url: body.logo_url || null,
      google_review_url: body.google_review_url?.trim() || null,
      alert_email: body.alert_email?.trim() || null,
      theme_color: body.theme_color?.trim() || '#0f766e',
    };

    if (hospital) {
      await hospital.update(payload);
    } else {
      await HospitalSettings.create({ id: 1, ...payload });
    }

    const updated = await HospitalSettings.findByPk(1);
    return NextResponse.json({ success: true, data: updated });
  } catch (error) {
    console.error('Settings PUT error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request) {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await ensureDbReady();
    const body = await request.json();
    const hospital = await HospitalSettings.findByPk(1);
    const alertEmail = body.alert_email?.trim() || hospital?.alert_email;

    if (!alertEmail) {
      return NextResponse.json(
        { error: 'Please enter an alert email address first.' },
        { status: 400 }
      );
    }

    const result = await sendTestEmail({
      hospitalName: hospital?.hospital_name || 'SSS Hospital',
      alertEmail,
    });

    if (!result.sent) {
      return NextResponse.json(
        { error: result.reason || 'Failed to send test email' },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Test email error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
