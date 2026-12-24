'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  Search,
  Loader2,
  MailCheck,
  Phone,
  User,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

const STATUS_META = {
  new: {
    label: 'New',
    badge: 'bg-red-100 text-red-700 border-red-200',
    icon: AlertCircle,
  },
  in_progress: {
    label: 'In Progress',
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    icon: Clock,
  },
  resolved: {
    label: 'Resolved',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
  },
};

export default function PrivateInboxPage() {
  const [loading, setLoading] = useState(true);
  const [submissions, setSubmissions] = useState([]);
  const [departments, setDepartments] = useState([]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [deptFilter, setDeptFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [selected, setSelected] = useState(null);
  const [modalStatus, setModalStatus] = useState('new');
  const [modalNotes, setModalNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: 'private_feedback' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (deptFilter !== 'all') params.set('department_id', deptFilter);
      if (search.trim()) params.set('search', search.trim());

      const res = await fetch(`/api/admin/feedback?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setSubmissions(json.data.submissions || []);
        setDepartments(json.data.departments || []);
      }
    } catch {
      toast.error('Failed to load private feedback inbox');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, deptFilter, search]);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  const openComplaint = (item) => {
    setSelected(item);
    setModalStatus(item.status);
    setModalNotes(item.admin_notes || '');
  };

  const quickUpdateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success(`Marked as ${STATUS_META[newStatus].label}`);
        setSubmissions((prev) =>
          prev.map((s) => (s.id === id ? { ...s, ...json.data } : s))
        );
      } else {
        toast.error(json.error || 'Update failed');
      }
    } catch {
      toast.error('Network error');
    }
  };

  const handleSaveModal = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/feedback/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: modalStatus, admin_notes: modalNotes }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success('Complaint updated');
        setSubmissions((prev) =>
          prev.map((s) => (s.id === selected.id ? { ...s, ...json.data } : s))
        );
        setSelected(null);
      } else {
        toast.error(json.error || 'Failed to update');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Private Complaint Inbox (Overall 1–3★)
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          View each patient&apos;s complaint alongside their department-by-department ratings and track resolution.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: 'all', label: 'All' },
            { key: 'new', label: 'New' },
            { key: 'in_progress', label: 'In Progress' },
            { key: 'resolved', label: 'Resolved' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            <option value="all">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search comment or patient..."
              className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>
      </div>

      {/* Complaints List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-teal-700" />
        </div>
      ) : submissions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">No complaints found</p>
          <p className="text-xs text-slate-400 mt-1">
            Try changing your filters or check back later.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((item) => {
            const meta = STATUS_META[item.status] || STATUS_META.new;
            const StatusIcon = meta.icon;

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-teal-300 transition shadow-xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                        Overall: {item.overall_rating}★
                      </span>
                      <span className="text-sm font-bold text-amber-500">
                        {'★'.repeat(item.overall_rating)}
                        {'☆'.repeat(5 - item.overall_rating)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${meta.badge}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {meta.label}
                      </span>
                      {item.email_alert_sent && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                          <MailCheck className="w-3 h-3 text-emerald-600" />
                          Alert Sent
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {item.comment || 'No written comment.'}
                    </p>

                    {/* Department-by-department ratings */}
                    {item.department_ratings?.length > 0 && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                          Department-Wise Ratings
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {item.department_ratings.map((dr) => (
                            <div
                              key={dr.id}
                              className={`rounded-lg px-2.5 py-1.5 text-xs border ${
                                dr.rating <= 3
                                  ? 'bg-red-50/70 border-red-200 text-red-900'
                                  : 'bg-white border-slate-200 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 font-semibold">
                                <span className="truncate">
                                  {dr.department?.name || 'Department'}
                                </span>
                                <span className="text-amber-500 shrink-0">
                                  {'★'.repeat(dr.rating)}
                                  {'☆'.repeat(5 - dr.rating)}
                                </span>
                              </div>
                              {dr.comment && (
                                <p className="text-[11px] text-slate-600 mt-0.5 italic">
                                  &ldquo;{dr.comment}&rdquo;
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        {item.patient_name || 'Anonymous'}
                      </span>
                      {item.patient_phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" />
                          {item.patient_phone}
                        </span>
                      )}
                      <span>{new Date(item.created_at).toLocaleString()}</span>
                    </div>

                    {item.admin_notes && (
                      <div className="mt-2 bg-teal-50/60 border border-teal-200 rounded-xl p-3 text-xs text-slate-700">
                        <span className="font-semibold text-teal-900">
                          Resolution Notes:{' '}
                        </span>
                        {item.admin_notes}
                      </div>
                    )}
                  </div>

                  {/* Quick Actions */}
                  <div className="flex flex-wrap lg:flex-col items-center lg:items-end gap-2 shrink-0">
                    <select
                      value={item.status}
                      onChange={(e) => quickUpdateStatus(item.id, e.target.value)}
                      className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <button
                      onClick={() => openComplaint(item)}
                      className="text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-xl transition"
                    >
                      Add Notes / Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail / Notes Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Complaint #{selected.id}
                </h2>
                <p className="text-xs text-slate-500">
                  Overall {selected.overall_rating}★ •{' '}
                  {selected.patient_name || 'Anonymous'}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 text-sm text-slate-800 mb-4 border border-slate-200">
              {selected.comment}
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Status
                </label>
                <select
                  value={modalStatus}
                  onChange={(e) => setModalStatus(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Internal Resolution Notes
                </label>
                <textarea
                  rows={4}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="Record actions taken, department head contacted, or resolution..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
