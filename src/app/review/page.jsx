'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  SkipForward,
  Star,
} from 'lucide-react';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Very Good',
  5: 'Excellent',
};

function SurveyWizardContent() {
  const searchParams = useSearchParams();
  const isPreview = searchParams.get('preview') === '1';

  const [loading, setLoading] = useState(true);
  const [hospital, setHospital] = useState(null);
  const [departments, setDepartments] = useState([]);

  // stepIndex: 0 .. departments.length - 1 = department pages
  // stepIndex === departments.length = final overall review page
  const [stepIndex, setStepIndex] = useState(0);
  const [done, setDone] = useState(false);

  // { [departmentId]: { rating: number, comment: string } }
  const [deptResponses, setDeptResponses] = useState({});
  const [hoverStar, setHoverStar] = useState(0);

  // Final overall state
  const [overallRating, setOverallRating] = useState(0);
  const [overallHover, setOverallHover] = useState(0);
  const [overallComment, setOverallComment] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const query = isPreview ? '?preview=1' : '';
    fetch(`/api/public/departments${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setHospital(json.data.hospital);
          setDepartments(json.data.departments || []);
        }
      })
      .finally(() => setLoading(false));
  }, [isPreview]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
      </div>
    );
  }

  const hospitalName = hospital?.hospital_name || 'SSS Hospital';
  const accentColor = hospital?.theme_color || '#0f766e';
  const totalSteps = departments.length + 1;
  const isOverallStep = stepIndex >= departments.length;
  const currentDept = !isOverallStep ? departments[stepIndex] : null;
  const currentDeptResp = currentDept
    ? deptResponses[currentDept.id] || { rating: 0, comment: '' }
    : { rating: 0, comment: '' };

  const progressPct = done
    ? 100
    : Math.round(((stepIndex + 1) / totalSteps) * 100);

  const setDeptRating = (deptId, rating) => {
    setDeptResponses((prev) => ({
      ...prev,
      [deptId]: { ...(prev[deptId] || { comment: '' }), rating },
    }));
  };

  const setDeptComment = (deptId, comment) => {
    setDeptResponses((prev) => ({
      ...prev,
      [deptId]: { ...(prev[deptId] || { rating: 0 }), comment },
    }));
  };

  const handleNextDept = () => {
    setHoverStar(0);
    setStepIndex((prev) => Math.min(prev + 1, departments.length));
  };

  const handleSkipDept = () => {
    if (currentDept) {
      setDeptResponses((prev) => {
        const copy = { ...prev };
        delete copy[currentDept.id];
        return copy;
      });
    }
    handleNextDept();
  };

  const handleBack = () => {
    setHoverStar(0);
    setErrorMsg('');
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const buildDepartmentPayload = () =>
    departments
      .map((d) => {
        const resp = deptResponses[d.id];
        if (!resp || !resp.rating) return null;
        return {
          department_id: d.id,
          rating: resp.rating,
          comment: resp.comment || '',
        };
      })
      .filter(Boolean);

  const handleOverallStarClick = async (value) => {
    if (isRedirecting || submitting) return;
    setOverallRating(value);
    setErrorMsg('');

    if (value >= 4) {
      setIsRedirecting(true);
      const googleUrl = hospital?.google_review_url;

      // Open in a new tab synchronously on click so mobile/desktop browsers don't block the popup
      if (googleUrl) {
        window.open(googleUrl, '_blank', 'noopener,noreferrer');
      }

      try {
        await fetch('/api/public/survey', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            overall_rating: value,
            department_ratings: buildDepartmentPayload(),
          }),
        });
      } catch {
        // ignore network errors after opening review tab
      } finally {
        setIsRedirecting(false);
        setDone(true);
      }
    }
  };

  const handlePrivateSubmit = async (e) => {
    e.preventDefault();
    if (!overallComment.trim()) {
      setErrorMsg('Please share what went wrong so management can resolve it.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/public/survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          overall_rating: overallRating,
          comment: overallComment,
          patient_name: patientName,
          patient_phone: patientPhone,
          department_ratings: buildDepartmentPayload(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Failed to submit feedback. Please try again.');
      } else {
        setDone(true);
      }
    } catch {
      setErrorMsg('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-teal-50/90 via-slate-50 to-slate-100 flex flex-col items-center justify-center px-3 sm:px-4 py-5 sm:py-8">
      <div className="w-full max-w-md bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 overflow-hidden">
        {/* Hospital Header */}
        <div
          className="px-4 sm:px-6 py-4 sm:py-5 text-center text-white"
          style={{ backgroundColor: accentColor }}
        >
          {hospital?.logo_url ? (
            <div className="bg-white rounded-xl p-1.5 sm:p-2 inline-block mb-2 shadow-sm">
              <img
                src={hospital.logo_url}
                alt={hospitalName}
                className="h-10 sm:h-11 w-auto object-contain mx-auto"
              />
            </div>
          ) : (
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mx-auto mb-1.5 font-extrabold text-lg">
              {hospitalName.charAt(0)}
            </div>
          )}
          <h1 className="text-base sm:text-lg font-bold tracking-tight">{hospitalName}</h1>
          <p className="text-[11px] sm:text-xs opacity-90 mt-0.5">
            Patient Experience Feedback
          </p>
        </div>

        {/* Progress Bar */}
        {!done && (
          <div className="px-4 sm:px-6 pt-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
              <span>
                {isOverallStep
                  ? `Final Step (${totalSteps} of ${totalSteps})`
                  : `Page ${stepIndex + 1} of ${totalSteps}`}
              </span>
              <span>{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPct}%`,
                  backgroundColor: accentColor,
                }}
              />
            </div>
          </div>
        )}

        {/* Department Steps (Page 1 .. N) */}
        {!done && !isOverallStep && currentDept && (
          <div className="px-4 sm:px-6 py-6 sm:py-7">
            <div className="text-center mb-5 sm:mb-6">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full mb-2">
                Department {stepIndex + 1} of {departments.length}
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {currentDept.name}
              </h2>
              {currentDept.description && (
                <p className="text-xs text-slate-500 mt-1">
                  {currentDept.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-2">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const active =
                  starValue <= (hoverStar || currentDeptResp.rating);
                return (
                  <button
                    key={starValue}
                    type="button"
                    onClick={() => setDeptRating(currentDept.id, starValue)}
                    onMouseEnter={() => setHoverStar(starValue)}
                    onMouseLeave={() => setHoverStar(0)}
                    aria-label={`Rate ${currentDept.name} ${starValue} out of 5`}
                    className="p-1.5 rounded-xl transition-transform duration-150 hover:scale-110 active:scale-95 touch-manipulation"
                  >
                    <Star
                      className={`w-9 h-9 sm:w-10 sm:h-10 transition-colors ${
                        active
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <p className="text-center text-xs font-semibold text-amber-600 h-5 mb-5">
              {currentDeptResp.rating > 0
                ? `${currentDeptResp.rating} / 5 — ${RATING_LABELS[currentDeptResp.rating]}`
                : 'Tap a star to rate this department'}
            </p>

            <div className="mb-5 sm:mb-6">
              <input
                type="text"
                value={currentDeptResp.comment}
                onChange={(e) => setDeptComment(currentDept.id, e.target.value)}
                placeholder={`Optional note for ${currentDept.name}...`}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 touch-manipulation"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSkipDept}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 touch-manipulation"
                >
                  Skip
                  <SkipForward className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleNextDept}
                  disabled={!currentDeptResp.rating}
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-xl text-white text-xs font-bold hover:opacity-95 transition disabled:opacity-40 touch-manipulation"
                >
                  {stepIndex === departments.length - 1
                    ? 'Final Review'
                    : 'Next'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Final Step: Overall Hospital Rating */}
        {!done && isOverallStep && (
          <div className="px-4 sm:px-6 py-5 sm:py-7">
            <div className="text-center mb-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
                Overall Experience
              </span>
            </div>

            {/* Compact Department Ratings Summary */}
            {Object.keys(deptResponses).length > 0 && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 mb-5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Your Department Ratings
                </p>
                <div className="space-y-1.5">
                  {departments.map((d, idx) => {
                    const r = deptResponses[d.id]?.rating;
                    if (!r) return null;
                    return (
                      <div
                        key={d.id}
                        className="flex items-center justify-between text-xs gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => setStepIndex(idx)}
                          className="text-slate-700 hover:text-teal-700 font-medium text-left truncate"
                        >
                          {d.name}
                        </button>
                        <span className="text-amber-500 font-bold shrink-0">
                          {'★'.repeat(r)}
                          {'☆'.repeat(5 - r)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Question placed directly above the overall star selector */}
            <div className="text-center mb-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                Overall, how was your visit to {hospitalName}?
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Select your overall star rating below
              </p>
            </div>

            {/* Overall 1-5 Star Selector */}
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 mb-3">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const active = starValue <= (overallHover || overallRating);
                return (
                  <button
                    key={starValue}
                    type="button"
                    disabled={isRedirecting || submitting}
                    onClick={() => handleOverallStarClick(starValue)}
                    onMouseEnter={() =>
                      !isRedirecting && setOverallHover(starValue)
                    }
                    onMouseLeave={() => !isRedirecting && setOverallHover(0)}
                    aria-label={`Overall rating ${starValue} out of 5`}
                    className="p-1.5 rounded-xl transition-transform duration-150 hover:scale-110 active:scale-95 touch-manipulation"
                  >
                    <Star
                      className={`w-10 h-10 sm:w-11 sm:h-11 transition-colors ${
                        active
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-200 fill-slate-100'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {isRedirecting && (
              <div className="py-4 flex items-center justify-center gap-2 text-sm font-semibold text-teal-800">
                <Loader2 className="w-4 h-4 animate-spin" />
                Thank you! Opening Google Reviews...
              </div>
            )}

            {/* 1-3 Stars: Private Feedback Form */}
            {!isRedirecting && overallRating > 0 && overallRating <= 3 && (
              <form onSubmit={handlePrivateSubmit} className="mt-5 space-y-3.5">
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 text-xs text-amber-900">
                  We&apos;re sorry your experience wasn&apos;t great. Please share
                  what went wrong so our hospital admin can resolve it right away.
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    What went wrong? <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={overallComment}
                    onChange={(e) => setOverallComment(e.target.value)}
                    disabled={submitting}
                    placeholder="Please describe your concern..."
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    disabled={submitting}
                    placeholder="Your Name (Optional)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    disabled={submitting}
                    placeholder="Phone (Optional)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: accentColor }}
                  className="w-full py-3 rounded-xl text-white font-semibold text-sm hover:opacity-95 transition disabled:opacity-60 flex items-center justify-center gap-2 touch-manipulation"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {submitting ? 'Submitting...' : 'Submit Private Feedback'}
                </button>
              </form>
            )}

            {!isRedirecting && (
              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-start">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 touch-manipulation"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Departments
                </button>
              </div>
            )}
          </div>
        )}

        {/* Confirmation Screen */}
        {done && (
          <div className="px-5 sm:px-6 py-10 sm:py-12 text-center">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Thank You!
            </h2>
            <p className="text-sm text-slate-600 max-w-xs mx-auto leading-relaxed">
              {overallRating >= 4
                ? `We truly appreciate your ${overallRating}-star overall rating for ${hospitalName}!`
                : `Your feedback has been sent directly to ${hospitalName} management along with your department ratings. We will look into it promptly.`}
            </p>
          </div>
        )}
      </div>

      <p className="mt-5 text-xs text-slate-400 text-center">
        {hospitalName} • Patient Experience &amp; Quality Care
      </p>
    </div>
  );
}

export default function UnifiedReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50">
          <Loader2 className="w-8 h-8 animate-spin text-teal-700" />
        </div>
      }
    >
      <SurveyWizardContent />
    </Suspense>
  );
}
