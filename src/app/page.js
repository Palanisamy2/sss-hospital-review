import Link from 'next/link';
import {
  Stethoscope,
  ShieldCheck,
  MessageSquareHeart,
  ArrowRight,
  Star,
  CheckCircle2,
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
                Patient Feedback Portal
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/review?preview=1"
              className="hidden sm:inline-block text-sm font-medium text-teal-700 hover:text-teal-800 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition"
            >
              Start Review
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold bg-teal-700 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-teal-800 transition shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100/80 text-teal-800 text-xs font-semibold mb-4">
            <MessageSquareHeart className="w-3.5 h-3.5" />
            One QR • Under 1 Minute • No Login Required
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
            Share Your Experience at {hospitalName}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 mb-8">
            Rate each hospital department step-by-step and finish with your overall rating. Happy patients are invited to share on Google, while any concern goes privately to hospital management.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/review"
              className="inline-flex items-center gap-2 bg-teal-700 text-white font-semibold px-7 py-3.5 rounded-xl hover:bg-teal-800 transition shadow-md"
            >
              <Star className="w-4 h-4 fill-current" />
              Start Patient Feedback
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 bg-white text-slate-700 font-semibold px-6 py-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition"
            >
              Admin Dashboard
            </Link>
          </div>
        </div>

        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-teal-700" />
              Departments Covered in the Feedback Flow
            </h2>
            <span className="text-xs font-medium text-slate-500">
              {departments.length} steps + Overall Review
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {departments.map((dept, index) => (
              <div
                key={dept.id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-teal-700 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">{dept.name}</h3>
                  {dept.description && (
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                      {dept.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Final Overall 4–5★ → Google Review • 1–3★ → Private Hospital Admin Alert
            </span>
            <Link
              href="/review"
              className="font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
            >
              Open Feedback Flow <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
