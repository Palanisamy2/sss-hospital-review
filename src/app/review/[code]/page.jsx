'use client';

import { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldAlert, Star } from 'lucide-react';

export default function DepartmentReviewPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const code = params.code;
  const isPreview = searchParams.get('preview') === '1';

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [department, setDepartment] = useState(null);
  const [hospital, setHospital] = useState(null);

  // 'stars' | 'form' | 'success'
  const [step, setStep] = useState('stars');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [isRedirecting, setIsRedirecting] = useState(false);

  const [comment, setComment] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const query = isPreview ? '?preview=1' : '';
        const res = await fetch(`/api/public/review/${code}${query}`);
        if (!res.ok) {
          setNotFound(true);
          return;
        }
        const json = await res.json();
        setDepartment(json.data.department);
        setHospital(json.data.hospital);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    }

    if (code) loadData();
  }, [code, isPreview]);

  const handleStarSelect = (value) => {
    if (isRedirecting) return;
    setRating(value);
    setErrorMsg('');

    if (value >= 4) {
      setIsRedirecting(true);
      setTimeout(async () => {
        let redirectUrl = hospital?.google_review_url;
        try {
          const res = await fetch('/api/public/feedback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              department_id: department.id,
              rating: value,
            }),
          });
          const json = await res.json();
          if (json?.data?.redirect_url) {
            redirectUrl = json.data.redirect_url;
          }
        } catch {
          // still redirect if google_review_url exists
        }

        if (redirectUrl) {
          window.location.href = redirectUrl;
        } else {
          setIsRedirecting(false);
          setStep('success');
        }
      }, 650);
    } else {
      setIsRedirecting(true);
      setTimeout(() => {
        setIsRedirecting(false);
        setStep('form');
      }, 350);
    }
  };

  const handlePrivateSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setErrorMsg('Please share what went wrong so we can help.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/public/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department_id: department.id,
          rating,
          comment,
          patient_name: patientName,
          patient_phone: patientPhone,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Failed to submit feedback. Please try again.');
      } else {
        setStep('success');
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
      </div>
    );
  }

  if (notFound || !department) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
          <ShieldAlert className="w-10 h-10 text-red-500 mx-auto mb-3" />
          <h1 className="text-lg font-bold text-slate-900 mb-1">
            Department QR Not Found
          </h1>
          <p className="text-sm text-slate-500">
            This QR code may be inactive or invalid. Please contact the hospital reception.
          </p>
        </div>
      </div>
    );
  }

  const hospitalName = hospital?.hospital_name || 'SSS Hospital';
  const accentColor = hospital?.theme_color || '#0f766e';

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50/90 via-slate-50 to-slate-100 flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 overflow-hidden">
        {/* Top Hospital Header */}
        <div
          className="px-6 py-6 text-center text-white"
          style={{ backgroundColor: accentColor }}
        >
          {hospital?.logo_url ? (
            <div className="bg-white rounded-xl p-2 inline-block mb-3 shadow-sm">
              <img
                src={hospital.logo_url}
                alt={hospitalName}
                className="h-12 w-auto object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mx-auto mb-2 font-extrabold text-xl">
              {hospitalName.charAt(0)}
            </div>
          )}
          <h1 className="text-lg font-bold tracking-tight">{hospitalName}</h1>
          <div className="mt-2 inline-block bg-white/20 backdrop-blur-sm px-3.5 py-1 rounded-full text-xs font-semibold">
            Department: {department.name}
          </div>
        </div>

        {/* Step 1: Star Rating */}
        {step === 'stars' && (
          <div className="px-6 py-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              How was your experience?
            </h2>
            <p className="text-sm text-slate-500 mb-8">
              Tap a star to rate <strong>{department.name}</strong>
            </p>

            <div className="flex items-center justify-center gap-2 sm:gap-3 mb-6">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const active = starValue <= (hover || rating);
                return (
                  <button
                    key={starValue}
                    type="button"
                    disabled={isRedirecting}
                    onClick={() => handleStarSelect(starValue)}
                    onMouseEnter={() => !isRedirecting && setHover(starValue)}
                    onMouseLeave={() => !isRedirecting && setHover(0)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className={`p-1.5 rounded-xl transition-transform duration-150 ${
                      isRedirecting ? 'opacity-75' : 'hover:scale-110 active:scale-95'
                    }`}
                  >
                    <Star
                      className={`w-10 h-10 sm:w-12 sm:h-12 transition-colors ${
                        active
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="h-12 flex items-center justify-center">
              {isRedirecting ? (
                <div className="flex items-center gap-2 text-sm font-medium text-teal-800">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  {rating >= 4
                    ? 'Thank you! Taking you to Google Reviews...'
                    : 'Opening private feedback form...'}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Takes less than 1 minute • No login needed
                </p>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Private Feedback Form (1-3 Stars) */}
        {step === 'form' && (
          <form onSubmit={handlePrivateSubmit} className="px-6 py-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                We&apos;re sorry it wasn&apos;t great
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Your feedback goes privately to {hospitalName} management so we can fix this quickly.
              </p>

              <div className="flex items-center justify-center gap-1.5 mt-4">
                {[1, 2, 3, 4, 5].map((starValue) => (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => handleStarSelect(starValue)}
                    className="p-0.5"
                    title={`Change rating to ${starValue} stars`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        starValue <= rating
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  What went wrong? <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  disabled={submitting}
                  placeholder={`Please describe your experience with ${department.name}...`}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Your Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    disabled={submitting}
                    placeholder="e.g. Rajesh K."
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Phone Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    disabled={submitting}
                    placeholder="For follow-up"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>
              </div>

              {errorMsg && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                style={{ backgroundColor: accentColor }}
                className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm hover:opacity-95 transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {submitting ? 'Submitting Feedback...' : 'Submit Private Feedback'}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation */}
        {step === 'success' && (
          <div className="px-6 py-12 text-center">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Thank You!
            </h2>
            <p className="text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
              {rating >= 4
                ? `We truly appreciate your ${rating}-star rating for ${department.name}!`
                : `Your feedback for ${department.name} has been sent privately to ${hospitalName} management. We will review and act on it promptly.`}
            </p>
          </div>
        )}
      </div>

      <p className="mt-6 text-xs text-slate-400">
        {hospitalName} • Patient Experience & Quality Care
      </p>
    </div>
  );
}
