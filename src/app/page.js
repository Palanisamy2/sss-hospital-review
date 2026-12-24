import Link from 'next/link';
import {
  Stethoscope,
  QrCode,
  ShieldCheck,
  MessageSquareHeart,
  ArrowRight,
  Star,
} from 'lucide-react';
import { ensureDbReady, Department, HospitalSettings } from '@/lib/db/models/index.js';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  await ensureDbReady();
  const [hospital, departments] = await Promise.all([
    HospitalSettings.findByPk(1),
    Department.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC'], ['id', 'ASC']],
    }),
  ]);

  const hospitalName = hospital?.hospital_name || 'SSS Hospital';

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50/70 via-white to-slate-50">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {hospital?.logo_url ? (
              <img
                src={hospital.logo_url}
                alt={hospitalName}
                className="h-9 w-auto object-contain"
              />
            ) : (
              <div className="h-9 w-9 rounded-xl bg-teal-700 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                S
              </div>
            )}
            <div>
              <span className="font-bold text-slate-900 text-base sm:text-lg block leading-tight">
                {hospitalName}
              </span>
              <span className="text-xs text-slate-500 block">
                Department-Wise Patient Feedback
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/review"
              className="text-sm font-medium text-teal-700 hover:text-teal-800 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition"
            >
              Give Feedback
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold bg-teal-700 text-white px-4 py-2 rounded-lg hover:bg-teal-800 transition shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold mb-4">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            Under 1 Minute • No App • No Login Required
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Your Voice Helps {hospitalName} Serve You Better
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mb-8">
            Select the department you visited today to share your experience. Happy patients can share on Google, while any concern goes directly to hospital management for quick resolution.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/review"
              className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-6 py-3 rounded-xl hover:bg-teal-800 transition shadow-md"
            >
              <Star className="w-4 h-4 fill-current" />
              Rate a Department
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-white text-slate-700 font-semibold px-6 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
            >
              Hospital Dashboard
            </Link>
          </div>
        </div>

        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-700" />
              Hospital Departments
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {departments.length} active departments
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => (
              <Link
                key={dept.id}
                href={`/review/${dept.qr_code}?preview=1`}
                className="group bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-500 hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-slate-900 group-hover:text-teal-700 transition">
                      {dept.name}
                    </h3>
                    <QrCode className="w-5 h-5 text-slate-400 group-hover:text-teal-600 shrink-0" />
                  </div>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    {dept.description || 'Share your feedback for this department.'}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-teal-700">
                  <span>Open Department Review</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
