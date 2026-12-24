'use client';

import { useEffect, useState } from 'react';
import { Loader2, Mail, Plus, Save, Upload } from 'lucide-react';
import { toast } from 'sonner';

export default function HospitalSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [hospitalName, setHospitalName] = useState('SSS Hospital');
  const [logoUrl, setLogoUrl] = useState('');
  const [googleReviewUrl, setGoogleReviewUrl] = useState('');
  const [alertEmail, setAlertEmail] = useState('');
  const [themeColor, setThemeColor] = useState('#0f766e');

  const [departments, setDepartments] = useState([]);
  const [newDeptName, setNewDeptName] = useState('');
  const [newDeptDesc, setNewDeptDesc] = useState('');
  const [addingDept, setAddingDept] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch('/api/admin/settings').then((r) => r.json()),
      fetch('/api/admin/departments').then((r) => r.json()),
    ])
      .then(([settingsRes, deptRes]) => {
        if (settingsRes.success && settingsRes.data) {
          const s = settingsRes.data;
          setHospitalName(s.hospital_name || 'SSS Hospital');
          setLogoUrl(s.logo_url || '');
          setGoogleReviewUrl(s.google_review_url || '');
          setAlertEmail(s.alert_email || '');
          setThemeColor(s.theme_color || '#0f766e');
        }
        if (deptRes.success && deptRes.data) {
          setDepartments(deptRes.data.departments || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (res.ok && json.url) {
        setLogoUrl(json.url);
        toast.success('Logo uploaded! Click Save Settings to apply.');
      } else {
        toast.error(json.error || 'Upload failed');
      }
    } catch {
      toast.error('Upload error');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hospital_name: hospitalName,
          logo_url: logoUrl || null,
          google_review_url: googleReviewUrl,
          alert_email: alertEmail,
          theme_color: themeColor,
        }),
      });
      if (res.ok) {
        toast.success('Hospital settings saved');
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setSaving(false);
    }
  };

  const handleTestEmail = async () => {
    setTestingEmail(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alert_email: alertEmail }),
      });
      const json = await res.json();
      if (res.ok) {
        toast.success('Test alert email sent!');
      } else {
        toast.error(json.error || 'Failed to send test email');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setTestingEmail(false);
    }
  };

  const toggleDepartment = async (dept) => {
    try {
      const res = await fetch(`/api/admin/departments/${dept.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: !dept.is_active }),
      });
      const json = await res.json();
      if (res.ok) {
        setDepartments((prev) =>
          prev.map((d) => (d.id === dept.id ? json.data : d))
        );
        toast.success(
          `${dept.name} ${json.data.is_active ? 'activated' : 'deactivated'}`
        );
      }
    } catch {
      toast.error('Failed to update department');
    }
  };

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    setAddingDept(true);
    try {
      const res = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDeptName,
          description: newDeptDesc,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setDepartments((prev) => [...prev, json.data]);
        setNewDeptName('');
        setNewDeptDesc('');
        toast.success('Department added');
      } else {
        toast.error(json.error || 'Failed to add department');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setAddingDept(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hospital Settings</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Configure SSS Hospital branding, Google Review link, email alerts, and departments.
        </p>
      </div>

      {/* Hospital Branding & Routing */}
      <form
        onSubmit={handleSaveSettings}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs"
      >
        <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
          Branding &amp; Review Routing
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Hospital Name
            </label>
            <input
              type="text"
              required
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Brand Accent Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="h-9 w-12 rounded-lg border border-slate-300 cursor-pointer"
              />
              <input
                type="text"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Hospital Logo
          </label>
          <div className="flex flex-wrap items-center gap-4">
            {logoUrl && (
              <img
                src={logoUrl}
                alt="Hospital Logo"
                className="h-14 w-auto rounded-xl border border-slate-200 p-1.5 bg-white object-contain"
              />
            )}
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload Logo Image'}
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Google Review URL (Used for 4★ and 5★ ratings)
          </label>
          <input
            type="url"
            required
            value={googleReviewUrl}
            onChange={(e) => setGoogleReviewUrl(e.target.value)}
            placeholder="https://g.page/r/your-hospital-id/review"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Admin Alert Email (Notified on 1–3★ private feedback)
          </label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={alertEmail}
              onChange={(e) => setAlertEmail(e.target.value)}
              placeholder="admin@ssshospital.com"
              className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="button"
              onClick={handleTestEmail}
              disabled={testingEmail}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Mail className="w-3.5 h-3.5" />
              {testingEmail ? 'Sending...' : 'Send Test Email'}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">
            Configure SMTP_USER and SMTP_PASS in .env to enable live email delivery.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>

      {/* Department Management */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 shadow-xs">
        <h2 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
          Hospital Departments ({departments.length})
        </h2>

        <div className="divide-y divide-slate-100">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="py-3 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">{dept.name}</p>
                <p className="text-xs text-slate-400 font-mono">
                  /review/{dept.qr_code}
                </p>
              </div>
              <button
                onClick={() => toggleDepartment(dept)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  dept.is_active
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {dept.is_active ? 'Active' : 'Inactive'}
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAddDepartment}
          className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={newDeptName}
            onChange={(e) => setNewDeptName(e.target.value)}
            placeholder="New department name..."
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <input
            type="text"
            value={newDeptDesc}
            onChange={(e) => setNewDeptDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={addingDept}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" />
            Add Department
          </button>
        </form>
      </div>
    </div>
  );
}
