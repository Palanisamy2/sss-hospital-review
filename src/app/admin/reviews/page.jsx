'use client';

import { useEffect, useState, useCallback } from 'react';
import { Download, Loader2, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function AllRatingsPage() {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [departments, setDepartments] = useState([]);

  const loadRatings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/feedback');
      const json = await res.json();
      if (json.success) {
        setSubmissions(json.data.submissions || []);
        setDepartments(json.data.departments || []);
      }
    } catch {
      toast.error('Failed to load ratings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRatings();
  }, [loadRatings]);

  const exportCsv = () => {
    const headers = [
      'ID',
      'Overall Rating',
      'Route',
      'Status',
      ...departments.map((d) => d.name),
      'Patient Name',
      'Patient Phone',
      'Overall Comment',
      'Date',
    ];

    const rows = submissions.map((s) => {
      const ratingMap = new Map(
        (s.department_ratings || []).map((dr) => [dr.department_id, dr.rating])
      );
      return [
        s.id,
        s.overall_rating,
        s.type === 'public_redirect' ? 'Google Redirect (4-5★)' : 'Private Inbox (1-3★)',
        s.status,
        ...departments.map((d) => ratingMap.get(d.id) ?? ''),
        s.patient_name || '',
        s.patient_phone || '',
        (s.comment || '').replace(/"/g, '""'),
        new Date(s.created_at).toISOString(),
      ];
    });

    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sss_hospital_reviews_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Patient Reviews</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Every completed review with its overall score and department-by-department ratings.
          </p>
        </div>

        <button
          onClick={exportCsv}
          disabled={submissions.length === 0}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <Download className="w-4 h-4 text-teal-700" />
          Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">Overall</th>
                <th className="px-4 py-3 font-semibold">Route</th>
                <th className="px-4 py-3 font-semibold">Department Ratings</th>
                <th className="px-4 py-3 font-semibold">Comment</th>
                <th className="px-6 py-3 font-semibold text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <Loader2 className="w-6 h-6 animate-spin text-teal-700 mx-auto" />
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 text-sm">
                    No patient reviews submitted yet.
                  </td>
                </tr>
              ) : (
                submissions.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= s.overall_rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-0.5 block">
                        {s.patient_name || 'Anonymous'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {s.type === 'public_redirect' ? (
                        <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full">
                          Google Redirect
                        </span>
                      ) : (
                        <span className="text-xs font-semibold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded-full">
                          Private Inbox
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1.5 max-w-md">
                        {(s.department_ratings || []).map((dr) => (
                          <span
                            key={dr.id}
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                              dr.rating <= 3
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {dr.department?.name}: {dr.rating}★
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-4 max-w-xs">
                      {s.comment ? (
                        <p className="text-xs text-slate-700 line-clamp-2" title={s.comment}>
                          {s.comment}
                        </p>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right text-xs text-slate-500 whitespace-nowrap">
                      {new Date(s.created_at).toLocaleDateString()}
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
