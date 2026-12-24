import { redirect } from 'next/navigation';
import { getAuthUser } from '@/lib/auth.js';
import {
  ensureDbReady,
  HospitalSettings,
  SurveySubmission,
} from '@/lib/db/models/index.js';
import AdminShell from '@/components/AdminShell.jsx';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }) {
  const user = await getAuthUser();
  if (!user) {
    redirect('/login');
  }

  await ensureDbReady();
  const [hospital, newComplaintsCount] = await Promise.all([
    HospitalSettings.findByPk(1),
    SurveySubmission.count({
      where: { type: 'private_feedback', status: 'new' },
    }),
  ]);

  return (
    <AdminShell
      hospitalName={hospital?.hospital_name || 'SSS Hospital'}
      logoUrl={hospital?.logo_url || null}
      newComplaintsCount={newComplaintsCount}
      user={user}
    >
      {children}
    </AdminShell>
  );
}
