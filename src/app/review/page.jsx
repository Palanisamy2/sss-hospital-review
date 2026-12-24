'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, Loader2 } from 'lucide-react';

export default function SelectDepartmentPage() {
  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetch('/api/public/departments')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setHospital(json.data.hospital);
          setDepartments(json.data.departments);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-7 h-7 animate-spin text-teal-700" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 via-white to-slate-50 px-4 py-10">
      <div className="max-w-xl mx-auto">
        <div className="text-center mb-8">
          {hospital?.logo_url ? (
            <img
              src={hospital.logo_url}
              alt={hospital.hospital_name}
              className="h-14 mx-auto mb-3 object-contain"
            />
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-teal-700 text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
              <Building2 className="w-6 h-6" />
            </div>
          )}
          <h1 className="text-2xl font-bold text-slate-900">
            {hospital?.hospital_name || 'SSS Hospital'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Which department would you like to review?
          </p>
        </div>

        <div className="space-y-3">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/review/${dept.qr_code}`}
              className="flex items-center justify-between bg-white border border-slate-200 rounded-2xl p-4 hover:border-teal-600 hover:shadow-sm transition group"
            >
              <div>
                <h2 className="font-semibold text-slate-900 group-hover:text-teal-700">
                  {dept.name}
                </h2>
                {dept.description && (
                  <p className="text-xs text-slate-500 mt-0.5">{dept.description}</p>
                )}
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
