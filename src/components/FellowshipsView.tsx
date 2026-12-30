import { useEffect, useMemo, useState } from 'react';
import { KARUNYA_SLABS, NATIONAL_SCHEMES, formatINR } from '../data/datasets';
import type { CityId, Institute } from '../types';
import { getCityTheme } from '../utils/theme';

interface FellowshipsViewProps {
  city: CityId;
  institutes: Institute[];
}

type CandidateMode = 'both' | 'exam' | 'non-exam';
type SchemeOption = 'national_jrf' | 'merit_cmrf' | 'inst_exam' | 'inst_nonexam' | 'self';

export function FellowshipsView({ city, institutes }: FellowshipsViewProps) {
  const [candidateMode, setCandidateMode] = useState<CandidateMode>('both');
  const [selectedInstId, setSelectedInstId] = useState<string>(institutes[0]?.id || '');
  const [studyMode, setStudyMode] = useState<'ft' | 'pt'>('ft');
  const [scheme, setScheme] = useState<SchemeOption>('national_jrf');
  const [years, setYears] = useState<3 | 4>(3);

  useEffect(() => {
    if (!institutes.some((i) => i.id === selectedInstId) && institutes[0]) {
      setSelectedInstId(institutes[0].id);
    }
  }, [institutes, selectedInstId]);

  const selectedInst = useMemo(
    () => institutes.find((i) => i.id === selectedInstId) || institutes[0],
    [institutes, selectedInstId]
  );

  const estimate = useMemo(() => {
    if (!selectedInst) return { gross: 0, tuition: 0, net: 0, months: 36 };
    const months = years * 12;
    let gross = 0;

    if (studyMode === 'ft') {
      if (scheme === 'national_jrf') {
        gross = 37000 * 24 + 42000 * Math.max(0, months - 24);
      } else if (scheme === 'merit_cmrf') {
        gross = 25000 * months;
      } else if (scheme === 'inst_exam') {
        gross = selectedInst.examY12 * 24 + selectedInst.examY3 * Math.max(0, months - 24);
      } else if (scheme === 'inst_nonexam') {
        gross = selectedInst.nonExamY12 * 24 + selectedInst.nonExamY3 * Math.max(0, months - 24);
      }
    }

    const tuition = selectedInst.annualFee * years;
    return {
      gross,
      tuition,
      net: gross - tuition,
      months,
    };
  }, [selectedInst, studyMode, scheme, years]);

  const maxBarVal = Math.max(1, estimate.gross, estimate.tuition);
  const grossBarPct = Math.round((estimate.gross / maxBarVal) * 100);
  const tuitionBarPct = Math.round((estimate.tuition / maxBarVal) * 100);

  const showExam = candidateMode === 'both' || candidateMode === 'exam';
  const showNonExam = candidateMode === 'both' || candidateMode === 'non-exam';

  return (
    <div className="space-y-9">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink">
            Fellowships, Stipends &amp; 3–4 Year Estimator
          </h2>
          <p className="text-sm text-ink-muted">
            Compare <span className="font-semibold text-emerald-700">Exam-Passed</span> and{' '}
            <span className="font-semibold text-amber-800">Not Exam-Passed</span> funding across {institutes.length} institutions
            {city !== 'all' ? ` in ${city.charAt(0).toUpperCase() + city.slice(1)}` : ''}.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-xl bg-surface-subtle p-1">
          <button
            type="button"
            onClick={() => setCandidateMode('both')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              candidateMode === 'both'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Compare Both
          </button>
          <button
            type="button"
            onClick={() => setCandidateMode('exam')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              candidateMode === 'exam'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Exam-Passed
          </button>
          <button
            type="button"
            onClick={() => setCandidateMode('non-exam')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              candidateMode === 'non-exam'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Not Exam-Passed
          </button>
        </div>
      </div>

      {/* Interactive Stipend & Net Balance Estimator */}
      <section className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-sm">
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
        />
        <div className="p-6">
          <div className="mb-5">
            <h3 className="font-serif text-lg font-semibold text-ink">
              Interactive Stipend &amp; Net Balance Estimator
            </h3>
            <p className="text-xs text-ink-muted">
              Choose your college, mode, and fellowship to instantly see whether your stipend covers full tuition (excludes living costs &amp; HRA).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
            <div>
              <label
                htmlFor="est-inst"
                className="block text-xs font-semibold text-ink-muted mb-1.5"
              >
                Institution
              </label>
              <select
                id="est-inst"
                value={selectedInstId}
                onChange={(e) => setSelectedInstId(e.target.value)}
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:bg-surface focus:outline-none"
              >
                {institutes.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.shortName} ({inst.cityLabel})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="est-mode"
                className="block text-xs font-semibold text-ink-muted mb-1.5"
              >
                Study Mode
              </label>
              <select
                id="est-mode"
                value={studyMode}
                onChange={(e) => setStudyMode(e.target.value as 'ft' | 'pt')}
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:bg-surface focus:outline-none"
              >
                <option value="ft">Full-Time Scholar</option>
                <option value="pt">Part-Time Scholar (₹0 Stipend)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="est-scheme"
                className="block text-xs font-semibold text-ink-muted mb-1.5"
              >
                Fellowship Track
              </label>
              <select
                id="est-scheme"
                value={scheme}
                onChange={(e) => setScheme(e.target.value as SchemeOption)}
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:bg-surface focus:outline-none"
              >
                <option value="national_jrf">GATE / NET JRF or AICTE ADF (₹37k → ₹42k)</option>
                <option value="merit_cmrf">AU 250 Merit / TN CMRF (₹25,000/mo)</option>
                <option value="inst_exam">Institute Exam-Passed Stipend</option>
                <option value="inst_nonexam">Institute Not Exam-Passed Stipend</option>
                <option value="self">Self-Funded (₹0 Stipend)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="est-years"
                className="block text-xs font-semibold text-ink-muted mb-1.5"
              >
                Duration
              </label>
              <select
                id="est-years"
                value={years}
                onChange={(e) => setYears(Number(e.target.value) as 3 | 4)}
                className="w-full rounded-lg border border-hairline bg-canvas px-3 py-2 text-sm text-ink focus:border-emerald-500 focus:bg-surface focus:outline-none"
              >
                <option value={3}>3 Years (36 Months)</option>
                <option value={4}>4 Years (48 Months)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 mb-5">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 p-4">
              <div className="text-[11px] font-bold text-emerald-800 mb-1 tabular-nums">
                Gross Stipend ({estimate.months} months)
              </div>
              <div className="font-serif text-2xl font-bold text-emerald-700 tabular-nums">
                {formatINR(estimate.gross)}
              </div>
            </div>
            <div className="rounded-xl border border-amber-200 bg-amber-50/75 p-4">
              <div className="text-[11px] font-bold text-amber-800 mb-1 tabular-nums">
                Estimated Tuition ({years} yrs)
              </div>
              <div className="font-serif text-2xl font-bold text-amber-900 tabular-nums">
                {formatINR(estimate.tuition)}
              </div>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                estimate.net < 0
                  ? 'border-rose-200 bg-rose-50/80'
                  : estimate.net > 0
                    ? 'border-teal-200 bg-teal-50/80'
                    : 'border-hairline bg-canvas'
              }`}
            >
              <div
                className={`text-[11px] font-bold mb-1 ${
                  estimate.net < 0
                    ? 'text-rose-800'
                    : estimate.net > 0
                      ? 'text-teal-800'
                      : 'text-ink-quiet'
                }`}
              >
                Net Estimated Balance
              </div>
              <div
                className={`font-serif text-2xl font-bold tabular-nums ${
                  estimate.net < 0
                    ? 'text-crimson'
                    : estimate.net > 0
                      ? 'text-teal-800'
                      : 'text-ink'
                }`}
              >
                {estimate.net > 0 ? '+' : ''}
                {formatINR(estimate.net)}
              </div>
            </div>
          </div>

          {/* Visual Bar Comparison */}
          <div className="rounded-lg bg-canvas p-4 space-y-3">
            <div className="text-xs font-semibold text-ink">Visual Comparison</div>
            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1 tabular-nums">
                <span className="text-emerald-800">Total Stipend Received</span>
                <span className="font-mono font-bold text-emerald-700">{formatINR(estimate.gross)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-100">
                <div
                  key={`gross-${estimate.gross}`}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 animate-bar-grow"
                  style={{ width: `${grossBarPct}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-[11px] font-medium mb-1 tabular-nums">
                <span className="text-amber-900">Total Tuition Payable</span>
                <span className="font-mono font-bold text-amber-800">{formatINR(estimate.tuition)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-amber-100">
                <div
                  key={`tuition-${estimate.tuition}`}
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 animate-bar-grow"
                  style={{ width: `${tuitionBarPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institution Comparison Table */}
      <section aria-labelledby="fellowship-matrix-heading" className="space-y-3">
        <div>
          <h3
            id="fellowship-matrix-heading"
            className="font-serif text-lg font-semibold text-ink"
          >
            Institution-by-Institution Fellowship Comparison ({institutes.length})
          </h3>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[760px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-indigo-50/50 text-[11px] font-bold text-indigo-900">
                <th className="px-4 py-3 w-[24%]">Institution</th>
                <th className="px-4 py-3 w-[10%]">City</th>
                <th className="px-4 py-3 text-right w-[12%]">Est. Fee / Yr</th>
                {showExam && (
                  <th className="px-4 py-3 bg-emerald-50 text-emerald-800 w-[27%]">
                    Exam-Passed (GATE / NET / JRF)
                  </th>
                )}
                {showNonExam && (
                  <th className="px-4 py-3 bg-amber-50 text-amber-900 w-[27%]">
                    Not Exam-Passed (Entrance / Others)
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {institutes.map((inst) => (
                <tr key={inst.id} className="hover:bg-canvas/60">
                  <td className="px-4 py-3 font-semibold text-ink">{inst.name}</td>
                  <td className={`px-4 py-3 font-semibold ${getCityTheme(inst.city).text}`}>
                    {inst.cityLabel}
                  </td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-ink tabular-nums">
                    {formatINR(inst.annualFee)}
                  </td>
                  {showExam && (
                    <td className="px-4 py-3 bg-emerald-50/40 text-slate-800 leading-relaxed">
                      {inst.examFellowship}
                    </td>
                  )}
                  {showNonExam && (
                    <td className="px-4 py-3 bg-amber-50/40 text-slate-800 leading-relaxed">
                      {inst.nonExamFellowship}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* National & State Schemes */}
      <section aria-labelledby="national-schemes-heading" className="space-y-3">
        <h3
          id="national-schemes-heading"
          className="font-serif text-lg font-semibold text-ink"
        >
          National &amp; Tamil Nadu State Fellowship Schemes
        </h3>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-violet-50/70 text-[11px] font-bold text-violet-900">
                <th className="px-4 py-3">Scheme</th>
                <th className="px-4 py-3">Monthly Stipend &amp; Benefits</th>
                <th className="px-4 py-3">Eligibility</th>
                <th className="px-4 py-3">Applicable Institutions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {NATIONAL_SCHEMES.map((row) => (
                <tr key={row.scheme} className="hover:bg-violet-50/30">
                  <td className="px-4 py-3 font-semibold text-ink">{row.scheme}</td>
                  <td className="px-4 py-3 font-medium text-emerald-800 tabular-nums">{row.stipend}</td>
                  <td className="px-4 py-3 text-ink-muted">{row.eligibility}</td>
                  <td className="px-4 py-3 text-ink-muted">{row.applicable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Karunya Detailed Slabs (shown for All Cities or Coimbatore) */}
      {(city === 'all' || city === 'coimbatore') && (
        <section aria-labelledby="karunya-slabs-heading" className="space-y-3">
          <div>
            <h3
              id="karunya-slabs-heading"
              className="font-serif text-lg font-semibold text-ink"
            >
              Karunya (KITS) Regular &amp; Direct Ph.D. Stipend Slabs
            </h3>
            <p className="text-xs text-ink-muted">
              Coimbatore Deemed University structured multi-year fellowship progression
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-teal-50/70 text-[11px] font-bold text-teal-900">
                  <th className="px-4 py-3">Programme &amp; Qualification</th>
                  <th className="px-4 py-3 text-right">Year I</th>
                  <th className="px-4 py-3 text-right">Year II</th>
                  <th className="px-4 py-3 text-right">Year III</th>
                  <th className="px-4 py-3 text-right">Year IV</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {KARUNYA_SLABS.map((slab) => (
                  <tr
                    key={slab.programme}
                    className={slab.isExam ? 'bg-emerald-50/55' : 'bg-amber-50/55'}
                  >
                    <td className="px-4 py-3 font-semibold text-ink">{slab.programme}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{slab.y1}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{slab.y2}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{slab.y3}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{slab.y4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Part-Time Policy Note */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/85 p-5 text-sm text-amber-950">
        <strong className="font-bold text-amber-900">Part-Time Scholars Policy:</strong>{' '}
        Working faculty and industry professionals enrolling in Part-Time / External mode (typically 4 years minimum) must provide an employer No Objection Certificate (NOC) and Service Certificate. Part-time scholars are not eligible for monthly full-time fellowships and pay regular semester tuition.
      </div>
    </div>
  );
}
