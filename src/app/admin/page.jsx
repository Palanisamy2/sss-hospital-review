'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  QrCode,
  Star,
  AlertTriangle,
  TrendingUp,
  Loader2,
  ArrowRight,
  ClipboardCheck,
} from 'lucide-react';
import { toast } from 'sonner';

const STATUS_BADGE = {
  new: 'bg-red-100 text-red-700',
  in_progress: 'bg-amber-100 text-amber-800',
  resolved: 'bg-emerald-100 text-emerald-700',
};

const STATUS_LABEL = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

export default function AdminOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch('/api/admin/overview')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setData(json.data);
        } else {
          toast.error('Failed to load dashboard metrics');
        }
      })
      .catch(() => toast.error('Network error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const departments = data?.departments || [];
  const recentComplaints = data?.recent_complaints || [];

  const kpis = [
    {
      label: 'Hospital QR Scans',
      value: summary.total_scans ?? 0,
      icon: QrCode,
      color: 'text-teal-700 bg-teal-50',
    },
    {
      label: 'Completed Reviews',
      value: summary.total_surveys ?? 0,
      icon: ClipboardCheck,
      color: 'text-indigo-700 bg-indigo-50',
    },
    {
      label: 'Avg Overall Rating',
      value: summary.avg_rating ? `${summary.avg_rating} ★` : '—',
      icon: Star,
      color: 'text-amber-600 bg-amber-50',
    },
    {
      label: 'Google Redirects (4–5★)',
      value: summary.google_redirects ?? 0,
      icon: TrendingUp,
      color: 'text-emerald-700 bg-emerald-50',
    },
    {
      label: 'Open Complaints (1–3★)',
      value: summary.open_complaints ?? 0,
      icon: AlertTriangle,
      color: 'text-red-600 bg-red-50',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Hospital Feedback Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track overall hospital ratings and individual department scores collected from the single QR flow.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/qrcodes"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <QrCode className="w-4 h-4 text-teal-700" />
            Hospital QR Card
          </Link>
          <Link
            href="/admin/inbox"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition shadow-sm"
          >
            Private Inbox
            {summary.new_complaints > 0 && (
              <span className="bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                {summary.new_complaints}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  {kpi.label}
                </span>
                <div className={`p-2 rounded-xl ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {kpi.value}
              </div>
            </div>
          );
        })}
      </div>

      {/* Department-Wise Ratings Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Department-Wise Ratings</h2>
            <p className="text-xs text-slate-500">
              Scores given to each department during the step-by-step patient review
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {departments.length} departments
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold text-center">Total Ratings</th>
                <th className="px-4 py-3 font-semibold text-center">Avg Rating</th>
                <th className="px-4 py-3 font-semibold text-center">4–5★ Positive</th>
                <th className="px-4 py-3 font-semibold text-center">1–3★ Needs Attention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {departments.map((dept) => (
                <tr key={dept.id} className="hover:bg-slate-50/70 transition">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {dept.name}
                    {!dept.is_active && (
                      <span className="ml-2 text-[11px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center text-slate-700 font-medium">
                    {dept.total_ratings}
                  </td>
                  <td className="px-4 py-4 text-center">
                    {dept.avg_rating > 0 ? (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                        {dept.avg_rating}
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                      {dept.positive_count}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-center">
                    {dept.low_count > 0 ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                        {dept.low_count}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">0</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Private Feedback */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-slate-900">
              Recent Private Complaints (Overall 1–3★)
            </h2>
            <p className="text-xs text-slate-500">
              Includes each patient&apos;s department-wise star breakdown
            </p>
          </div>
          <Link
            href="/admin/inbox"
            className="text-xs font-semibold text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
          >
            View All Inbox
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentComplaints.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No private complaints submitted yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentComplaints.map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Overall:
                    </span>
                    <span className="text-xs font-bold text-amber-500">
                      {'★'.repeat(item.overall_rating)}
                      {'☆'.repeat(5 - item.overall_rating)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {STATUS_LABEL[item.status] || item.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-800 line-clamp-2">
                    &ldquo;{item.comment}&rdquo;
                  </p>

                  {item.department_ratings?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {item.department_ratings.map((dr, idx) => (
                        <span
                          key={idx}
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                            dr.rating <= 3
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {dr.department_name}: {dr.rating}★
                        </span>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-slate-400">
                    {item.patient_name || 'Anonymous patient'} •{' '}
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>

                <Link
                  href="/admin/inbox"
                  className="shrink-0 text-xs font-semibold text-teal-700 hover:text-teal-900 border border-teal-200 bg-teal-50/60 px-3 py-1.5 rounded-lg text-center"
                >
                  Manage
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
