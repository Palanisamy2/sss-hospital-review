'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { Download, ExternalLink, Loader2, Printer, QrCode as QrIcon } from 'lucide-react';
import { toast } from 'sonner';

export default function QRCodesPrintPage() {
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState([]);
  const [hospital, setHospital] = useState(null);
  const [qrMap, setQrMap] = useState({});

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/departments');
        const json = await res.json();
        if (!json.success) {
          toast.error('Failed to load departments');
          return;
        }
        const depts = json.data.departments || [];
        setDepartments(depts);
        setHospital(json.data.hospital);

        const origin = window.location.origin;
        const generated = {};
        for (const dept of depts) {
          const url = `${origin}/review/${dept.qr_code}`;
          generated[dept.id] = await QRCode.toDataURL(url, {
            width: 500,
            margin: 2,
            color: { dark: '#0f172a', light: '#ffffff' },
          });
        }
        setQrMap(generated);
      } catch {
        toast.error('Error generating QR codes');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const downloadBrandedCard = async (dept) => {
    try {
      const qrDataUrl = qrMap[dept.id];
      if (!qrDataUrl) return;

      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');

      const accent = hospital?.theme_color || '#0f766e';
      const hospitalName = hospital?.hospital_name || 'SSS Hospital';

      // White card background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header band
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, canvas.width, 250);

      // Hospital Name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 42px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hospitalName, canvas.width / 2, 110);

      // Subtitle
      ctx.font = '600 24px sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText('PATIENT FEEDBACK', canvas.width / 2, 160);

      // Department Name
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 38px sans-serif';
      ctx.fillText(dept.name, canvas.width / 2, 340);

      // QR Image
      const qrImg = new Image();
      qrImg.src = qrDataUrl;
      await new Promise((resolve) => {
        qrImg.onload = resolve;
      });
      ctx.drawImage(qrImg, 200, 390, 500, 500);

      // Footer instructions
      ctx.fillStyle = '#334155';
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText('How was your visit?', canvas.width / 2, 965);

      ctx.fillStyle = '#64748b';
      ctx.font = '24px sans-serif';
      ctx.fillText(
        'Scan this QR code to rate in under 1 minute',
        canvas.width / 2,
        1015
      );
      ctx.fillText('★★★★★', canvas.width / 2, 1075);

      const link = document.createElement('a');
      link.download = `QR_Card_${dept.slug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      toast.success(`Downloaded ${dept.name} QR card`);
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Print-Ready Department QR Cards
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Print all cards at once or download individual PNGs to place at each department desk.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800 transition shadow-sm"
        >
          <Printer className="w-4 h-4" />
          Print All / Save PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 print-grid">
        {departments.map((dept) => (
          <div
            key={dept.id}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col print-card"
          >
            {/* Card Header */}
            <div
              className="px-6 py-5 text-center text-white"
              style={{ backgroundColor: accentColor }}
            >
              {hospital?.logo_url && (
                <div className="bg-white rounded-lg p-1.5 inline-block mb-2">
                  <img
                    src={hospital.logo_url}
                    alt={hospitalName}
                    className="h-9 w-auto object-contain mx-auto"
                  />
                </div>
              )}
              <h2 className="font-bold text-base tracking-tight">{hospitalName}</h2>
              <p className="text-[11px] uppercase tracking-widest opacity-85 mt-0.5">
                Patient Experience
              </p>
            </div>

            {/* Card Body */}
            <div className="p-6 text-center flex-1 flex flex-col items-center justify-between">
              <div>
                <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-3">
                  Department
                </span>
                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                  {dept.name}
                </h3>
              </div>

              <div className="my-5 p-3 bg-white border border-slate-200 rounded-2xl">
                {qrMap[dept.id] ? (
                  <img
                    src={qrMap[dept.id]}
                    alt={`QR Code for ${dept.name}`}
                    className="w-44 h-44 object-contain"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center bg-slate-50 rounded-xl">
                    <QrIcon className="w-10 h-10 text-slate-300" />
                  </div>
                )}
              </div>

              <div>
                <p className="text-sm font-bold text-slate-800">
                  How was your visit?
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scan to rate in under 1 minute • No login required
                </p>
                <p className="text-amber-400 text-base mt-1 tracking-widest">
                  ★★★★★
                </p>
              </div>
            </div>

            {/* Admin Actions (hidden when printing) */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs no-print">
              <span className="font-semibold text-slate-600">
                {dept.scan_count || 0} scans
              </span>
              <div className="flex items-center gap-2">
                <Link
                  href={`/review/${dept.qr_code}?preview=1`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-slate-600 hover:text-teal-700 font-medium px-2 py-1 rounded-lg hover:bg-slate-200/60"
                >
                  Preview
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <button
                  onClick={() => downloadBrandedCard(dept)}
                  className="inline-flex items-center gap-1 bg-teal-700 text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-teal-800 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  PNG
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
