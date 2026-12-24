'use client';

import { useEffect, useState, useCallback } from 'react';
import { Download, Loader2, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function AllRatingsPage() {
  const [loading, setLoading] = useState(true);
  const [feedbacks, setFeedbacks] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [deptFilter, setDeptFilter] = useState('all');

  const loadRatings = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (deptFilter !== 'all') params.set('department_id', deptFilter);
      const res = await fetch(`/api/admin/feedback?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setFeedbacks(json.data.feedbacks);
        setDepartments(json.data.departments);
      }
    } catch {
      toast.error('Failed to load ratings');
    } finally {
      setLoading(false);
    }
  }, [deptFilter]);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  const exportCsv = () => {
    const headers = [
      'ID',
      'Department',
      'Rating',
      'Type',
      'Status',
      'Patient Name',
      'Patient Phone',
      'Comment',
      'Date',
    ];
    const rows = feedbacks.map((f) => [
      f.id,
      f.department?.name || '',
      f.rating,
      f.type === 'public_redirect' ? 'Google Redirect (4-5★)' : 'Private Feedback (1-3★)',
      f.status,
      f.patient_name || '',
      f.patient_phone || '',
      (f.comment || '').replace(/"/g, '""'),
      new Date(f.created_at).toISOString(),
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sss_hospital_ratings_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Patient Ratings</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Complete log of both 4–5★ Google redirects and 1–3★ private feedback.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <button
            onClick={exportCsv}
            disabled={feedbacks.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-teal-700" />
            Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Department</th>
                <th className="px-4 py-3 font-semibold">Rating</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Comment</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 font-semibold text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-teal-700 mx-auto" />
                  </td>
                </tr>
              ) : feedbacks.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 text-sm">
                    No ratings recorded yet.
                  </td>
                </tr>
              ) : (
                feedbacks.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5 font-semibold text-slate-900">
                      {f.department?.name || 'Unknown'}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= f.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      {f.type === 'public_redirect' ? (
                        <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                          Google Redirect
                        </span>
                      ) : (
                        <span className="text-xs font-semibold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full">
                          Private Inbox
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      {f.comment ? (
                        <p className="text-xs text-slate-700 line-clamp-2" title={f.comment}>
                          {f.comment}
                        </p>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          f.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-700'
                            : f.status === 'in_progress'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {f.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right text-xs text-slate-500">
                      {new Date(f.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
