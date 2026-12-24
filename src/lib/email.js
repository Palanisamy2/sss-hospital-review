import nodemailer from 'nodemailer';

function createTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    auth: { user, pass },
  });
}

export async function sendPrivateFeedbackAlert({
  hospitalName,
  alertEmail,
  departmentName,
  rating,
  comment,
  patientName,
  patientPhone,
  patientEmail,
  feedbackId,
  departmentBreakdown = [],
}) {
  if (!alertEmail) {
    return { sent: false, reason: 'No alert email configured' };
  }

  const transporter = createTransporter();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3030';
  const inboxUrl = `${appUrl}/admin/inbox`;

  if (!transporter) {
    console.warn(
      `[Email Alert Skipped - SMTP not configured] To: ${alertEmail} | Overall: ${rating}★ | Comment: ${comment}`
    );
    return { sent: false, reason: 'SMTP credentials not configured in .env' };
  }

  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const subject = departmentName
    ? `[${hospitalName} Alert] New ${rating}★ Feedback — ${departmentName}`
    : `[${hospitalName} Alert] New ${rating}★ Overall Patient Feedback`;

  const breakdownRows = departmentBreakdown
    .map(
      (d) => `
      <tr>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; color: #334155;">${d.departmentName}</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; color: #f59e0b; font-weight: 600;">${'★'.repeat(d.rating)}${'☆'.repeat(5 - d.rating)} (${d.rating}/5)</td>
        <td style="padding: 6px 8px; border-bottom: 1px solid #e2e8f0; color: #64748b; font-size: 12px;">${d.comment || '—'}</td>
      </tr>`
    )
    .join('');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 620px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #0f766e; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 18px;">${hospitalName} — Private Patient Feedback Alert</h2>
        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Overall rating of ${rating}/5 requires management attention</p>
      </div>
      <div style="padding: 24px; background-color: #ffffff; color: #1e293b;">
        <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 14px 16px; border-radius: 6px; margin-bottom: 18px;">
          <div style="font-size: 18px; color: #f59e0b; margin-bottom: 6px;">${stars} <span style="font-size: 14px; color: #991b1b; font-weight: 600;">Overall (${rating} / 5)</span></div>
          <p style="margin: 0; font-size: 14px; color: #334155; white-space: pre-wrap;">${comment || 'No comment provided.'}</p>
        </div>

        ${
          breakdownRows
            ? `
        <h3 style="margin: 0 0 8px; font-size: 14px; color: #0f172a;">Department-Wise Ratings</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f8fafc;">
              <th style="text-align: left; padding: 6px 8px; color: #64748b;">Department</th>
              <th style="text-align: left; padding: 6px 8px; color: #64748b;">Rating</th>
              <th style="text-align: left; padding: 6px 8px; color: #64748b;">Note</th>
            </tr>
          </thead>
          <tbody>${breakdownRows}</tbody>
        </table>`
            : ''
        }

        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 20px;">
          <tr>
            <td style="padding: 5px 0; color: #64748b; width: 130px;">Submission ID</td>
            <td style="padding: 5px 0; font-weight: 600;">#${feedbackId}</td>
          </tr>
          ${patientName ? `<tr><td style="padding: 5px 0; color: #64748b;">Patient Name</td><td style="padding: 5px 0;">${patientName}</td></tr>` : ''}
          ${patientPhone ? `<tr><td style="padding: 5px 0; color: #64748b;">Patient Phone</td><td style="padding: 5px 0;">${patientPhone}</td></tr>` : ''}
          ${patientEmail ? `<tr><td style="padding: 5px 0; color: #64748b;">Patient Email</td><td style="padding: 5px 0;">${patientEmail}</td></tr>` : ''}
        </table>
        <a href="${inboxUrl}" style="display: inline-block; background-color: #0f766e; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-size: 14px; font-weight: 600;">
          Open Complaint Inbox
        </a>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: alertEmail,
      subject,
      html,
    });
    return { sent: true };
  } catch (error) {
    console.error('Failed to send email alert:', error);
    return { sent: false, reason: error.message };
  }
}

export async function sendTestEmail({ hospitalName, alertEmail }) {
  const transporter = createTransporter();
  if (!transporter) {
    return { sent: false, reason: 'SMTP_USER or SMTP_PASS is not configured in .env' };
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: alertEmail,
      subject: `[${hospitalName}] Test Feedback Alert Email`,
      html: `<p>This is a test alert from <strong>${hospitalName}</strong> Patient Feedback System. Email alerts for 1–3★ complaints are configured properly.</p>`,
    });
    return { sent: true };
  } catch (error) {
    return { sent: false, reason: error.message };
  }
}
