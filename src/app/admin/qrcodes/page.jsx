'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import {
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Printer,
  QrCode as QrIcon,
} from 'lucide-react';
import { toast } from 'sonner';

export default function UnifiedQRCardPage() {
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [reviewUrl, setReviewUrl] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/departments');
        const json = await res.json();
        if (!json.success) {
          toast.error('Failed to load hospital settings');
          return;
        }
        setHospital(json.data.hospital);
        setDepartments(
          (json.data.departments || []).filter((d) => d.is_active)
        );

        const url = `${window.location.origin}/review`;
        setReviewUrl(url);
        const generated = await QRCode.toDataURL(url, {
          width: 600,
          margin: 2,
          color: { dark: '#0f172a', light: '#ffffff' },
        });
        setQrDataUrl(generated);
      } catch {
        toast.error('Error generating QR code');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const copyLink = () => {
    navigator.clipboard.writeText(reviewUrl);
    toast.success('Review link copied!');
  };

  const downloadBrandedCard = async () => {
    try {
      if (!qrDataUrl) return;
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1240;
      const ctx = canvas.getContext('2d');

      const accent = hospital?.theme_color || '#0f766e';
      const hospitalName = hospital?.hospital_name || 'SSS Hospital';

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header band
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, canvas.width, 260);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 46px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hospitalName, canvas.width / 2, 120);

      ctx.font = '600 24px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText('PATIENT EXPERIENCE FEEDBACK', canvas.width / 2, 175);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText('We Value Your Feedback', canvas.width / 2, 345);

      const qrImg = new Image();
      qrImg.src = qrDataUrl;
      await new Promise((resolve) => {
        qrImg.onload = resolve;
      });
      ctx.drawImage(qrImg, 180, 390, 540, 540);

      ctx.fillStyle = '#334155';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('Scan to Rate Your Visit', canvas.width / 2, 1005);

      ctx.fillStyle = '#64748b';
      ctx.font = '24px sans-serif';
      ctx.fillText(
        'Takes under 1 minute • No app or login required',
        canvas.width / 2,
        1055
      );
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 40px sans-serif';
      ctx.fillText('★★★★★', canvas.width / 2, 1130);

      const link = document.createElement('a');
      link.download = `${hospitalName.replace(/\s+/g, '_')}_Feedback_QR_Card.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success('Downloaded print-ready QR card');
    } catch {
      toast.error('Failed to download QR card');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
      </div>
    );
  }

  const hospitalName = hospital?.hospital_name || 'SSS Hospital';
  const accentColor = hospital?.theme_color || '#0f766e';

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Hospital Feedback QR Card
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            One unified QR code that opens the step-by-step department &amp; overall review flow.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={downloadBrandedCard}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-4 h-4 text-teal-700" />
            Download PNG
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Print-Ready Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden print-card max-w-md mx-auto w-full">
          <div
            className="px-6 py-6 text-center text-white"
            style={{ backgroundColor: accentColor }}
          >
            {hospital?.logo_url && (
              <div className="bg-white rounded-xl p-2 inline-block mb-2 shadow-sm">
                <img
                  src={hospital.logo_url}
                  alt={hospitalName}
                  className="h-11 w-auto object-contain mx-auto"
                />
              </div>
            )}
            <h2 className="font-extrabold text-xl tracking-tight">
              {hospitalName}
            </h2>
            <p className="text-xs uppercase tracking-widest opacity-90 mt-0.5">
              Patient Experience Feedback
            </p>
          </div>

          <div className="p-7 text-center flex flex-col items-center">
            <h3 className="text-lg font-bold text-slate-900">
              How was your visit today?
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Scan to share quick department-wise feedback
            </p>

            <div className="my-5 p-3.5 bg-white border-2 border-slate-100 rounded-2xl shadow-xs">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`Feedback QR for ${hospitalName}`}
                  className="w-56 h-56 object-contain"
                />
              ) : (
                <div className="w-56 h-56 flex items-center justify-center bg-slate-50 rounded-xl">
                  <QrIcon className="w-12 h-12 text-slate-300" />
                </div>
              )}
            </div>

            <p className="text-amber-400 text-xl tracking-widest mb-1">★★★★★</p>
            <p className="text-xs text-slate-500">
              Takes under 1 minute • No app • No login
            </p>
          </div>
        </div>

        {/* Details & Live Stats */}
        <div className="space-y-4 no-print">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">QR Code Details</h3>
            <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3.5 py-2.5 border border-slate-200">
              <span className="text-slate-500">Total QR Scans</span>
              <span className="font-bold text-teal-800 text-sm">
                {hospital?.total_scans ?? 0}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Direct Review URL
              </label>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={reviewUrl}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700"
                />
                <button
                  onClick={copyLink}
                  className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600"
                  title="Copy URL"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <Link
                  href="/review?preview=1"
                  target="_blank"
                  className="p-2 rounded-xl bg-teal-700 text-white hover:bg-teal-800"
                  title="Preview Review Flow"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="font-bold text-slate-900 text-sm mb-2">
              Steps Included in This QR ({departments.length + 1} Pages)
            </h3>
            <ol className="space-y-1.5 text-xs text-slate-600">
              {departments.map((d, idx) => (
                <li key={d.id} className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 font-bold flex items-center justify-center text-[11px]">
                    {idx + 1}
                  </span>
                  <span>{d.name}</span>
                </li>
              ))}
              <li className="flex items-center gap-2 pt-1 font-semibold text-emerald-700">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-[11px]">
                  {departments.length + 1}
                </span>
                <span>Final Overall Rating (4–5★ Google / 1–3★ Admin Email)</span>
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
