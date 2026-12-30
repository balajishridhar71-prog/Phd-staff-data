import { Check } from 'lucide-react';
import { useState } from 'react';
import {
  AU_CFR_CALENDAR,
  CHECKLIST_ITEMS,
  INDEPENDENT_TIMELINES,
  formatINR,
} from '../data/datasets';
import type { CityId, Institute } from '../types';
import { getCityTheme } from '../utils/theme';

interface AdmissionsViewProps {
  city: CityId;
  institutes: Institute[];
  checkedIndices: Set<number>;
  onToggleCheck: (idx: number) => void;
  onResetChecklist: () => void;
}

export function AdmissionsView({
  city,
  institutes,
  checkedIndices,
  onToggleCheck,
  onResetChecklist,
}: AdmissionsViewProps) {
  const [activeStageIdx, setActiveStageIdx] = useState(2); // Highlight Stage 3 (critical endorsement)
  const completedCount = checkedIndices.size;
  const pct = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100);
  const ringRadius = 26;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc - (pct / 100) * ringCirc;

  const relevantTimelines =
    city === 'all'
      ? INDEPENDENT_TIMELINES
      : INDEPENDENT_TIMELINES.filter((t) => t.city.toLowerCase() === city);

  const selectedStage = AU_CFR_CALENDAR[activeStageIdx] || AU_CFR_CALENDAR[0];

  return (
    <div className="space-y-9">
      <div className="border-b border-hairline pb-5">
        <h2 className="font-serif text-xl font-semibold text-ink">
          2026–2027 Admission Schedules, Workflows &amp; Checklist
        </h2>
        <p className="text-sm text-ink-muted">
          Track centralized Anna University CFR dates, independent university timelines, semester fees, and document readiness.
        </p>
      </div>

      {/* Cycle Status Notice */}
      <div className="overflow-hidden rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-sky-50 to-teal-50 p-5 text-sm text-slate-800 leading-relaxed shadow-xs">
        <strong className="font-bold text-indigo-800">
          Current Cycle Status (December 2026):
        </strong>{' '}
        July 2026 AU CFR results are published and Jan–Jun 2027 fee payments are active on{' '}
        <span className="font-mono text-xs font-semibold text-indigo-700">cfr.annauniv.edu</span>. Fresh Ph.D. notifications for the{' '}
        <strong>July / August 2027 intake</strong> across IIT Madras, CSIR-SERC (AcSIR), Anna University CFR, and major deemed universities open between{' '}
        <strong className="text-teal-800">February and May 2027</strong>.
      </div>

      {/* 3-Track Workflows */}
      <section aria-labelledby="workflows-heading" className="space-y-4">
        <h3 id="workflows-heading" className="font-serif text-lg font-semibold text-ink">
          Application Workflows by Track
        </h3>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-emerald-500 to-teal-500" />
            <div className="p-6">
              <div className="text-xs font-bold text-emerald-700 mb-1">Track 1 · National Institutes</div>
              <h4 className="font-serif text-base font-semibold text-ink mb-3">
                National / AcSIR (IITM, CSIR-SERC)
              </h4>
              <ol className="space-y-2 text-xs text-ink-muted leading-relaxed list-decimal pl-4">
                <li>Verify valid GATE / CSIR-NET / UGC-NET score (or CFTI ≥ 8.0 CGPA for IITM).</li>
                <li>Align your 1–2 page research proposal with faculty or SERC laboratory groups.</li>
                <li>Submit online application on the official institute or AcSIR portal.</li>
                <li>Attend departmental shortlisting and technical interview.</li>
                <li>Activate HTRA / PMRF / JRF fellowship upon registration.</li>
              </ol>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-blue-600 to-indigo-500" />
            <div className="p-6">
              <div className="text-xs font-bold text-blue-700 mb-1">Track 2 · State Centralized</div>
              <h4 className="font-serif text-base font-semibold text-ink mb-3">
                Anna University CFR (18 Centres)
              </h4>
              <ol className="space-y-2 text-xs text-ink-muted leading-relaxed list-decimal pl-4">
                <li>Confirm open vacancies with an AU-recognized Civil supervisor.</li>
                <li>Obtain written supervisor consent and Principal endorsement <strong>3–5 days early</strong>.</li>
                <li>Apply online on <span className="font-mono">cfr.annauniv.edu</span> with supervisor Ref ID.</li>
                <li>Dispatch attested hardcopy packet (+ NOC &amp; Service Cert. if Part-Time) to Chennai.</li>
                <li>Clear Written Test (70%; GATE/NET exempt) and Interview (30%).</li>
              </ol>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div aria-hidden="true" className="h-1.5 w-full bg-gradient-to-r from-amber-500 to-rose-500" />
            <div className="p-6">
              <div className="text-xs font-bold text-rose-700 mb-1">Track 3 · Direct Campus</div>
              <h4 className="font-serif text-base font-semibold text-ink mb-3">
                Deemed / Private Universities (9)
              </h4>
              <ol className="space-y-2 text-xs text-ink-muted leading-relaxed list-decimal pl-4">
                <li>Apply directly on VITREE, SRMIST, Vel Tech, HITS, Sathyabama, Crescent, Amrita, Karunya, or KAHE.</li>
                <li>Upload UG/PG transcripts, Statement of Purpose, and application fee receipt.</li>
                <li>Take institutional entrance test (GATE / NET / SLET holders generally exempt).</li>
                <li>Present proposal at departmental interview and confirm guide allocation.</li>
                <li>Activate institutional fellowship / TRA and complete enrollment.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 10-Stage AU CFR Timeline Stepper + Table */}
      <section aria-labelledby="cfr-cal-heading" className="space-y-4">
        <div>
          <h3 id="cfr-cal-heading" className="font-serif text-lg font-semibold text-ink">
            10-Stage Anna University CFR Roadmap
          </h3>
          <p className="text-xs text-ink-muted">
            Click any stage number below to inspect its dates at a glance (Stage 3 is highlighted as the key early action).
          </p>
        </div>

        <div className="rounded-xl border border-hairline bg-surface p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {AU_CFR_CALENDAR.map((row, idx) => {
              const isSelected = idx === activeStageIdx;
              const isCritical = row.stage === '3';
              return (
                <button
                  key={row.stage}
                  type="button"
                  onClick={() => setActiveStageIdx(idx)}
                  className={`flex h-10 min-w-10 shrink-0 items-center justify-center rounded-lg px-3 text-xs font-bold transition-all cursor-pointer tabular-nums ${
                    isSelected
                      ? isCritical
                        ? 'bg-amber-600 text-white shadow-sm scale-105'
                        : 'bg-indigo-600 text-white shadow-sm scale-105'
                      : isCritical
                        ? 'bg-amber-100 text-amber-900 hover:bg-amber-200'
                        : 'bg-surface-subtle text-ink-muted hover:bg-indigo-50 hover:text-indigo-700'
                  }`}
                >
                  {row.stage}
                </button>
              );
            })}
          </div>

          <div
            key={selectedStage.stage}
            className={`rounded-xl border p-4 animate-fade-up ${
              selectedStage.stage === '3'
                ? 'border-amber-200 bg-amber-50/75'
                : 'border-indigo-200 bg-indigo-50/60'
            }`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
              <div className="font-serif text-base font-semibold text-ink">
                Stage {selectedStage.stage}: {selectedStage.name}
              </div>
              {selectedStage.stage === '3' && (
                <span className="text-xs font-bold text-amber-800">
                  Critical early deadline
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div>
                <div className="text-ink-quiet mb-0.5">Jan Session (Typical)</div>
                <div className="font-semibold text-ink">{selectedStage.jan}</div>
              </div>
              <div>
                <div className="text-ink-quiet mb-0.5">Jul 2027 Session (Next)</div>
                <div className="font-semibold text-indigo-800">{selectedStage.jul}</div>
              </div>
              <div>
                <div className="text-ink-quiet mb-0.5">2026 Reference</div>
                <div className="font-semibold text-emerald-800">{selectedStage.ref2026}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-indigo-50/60 text-[11px] font-bold text-indigo-900">
                <th className="px-4 py-3 text-right w-12">#</th>
                <th className="px-4 py-3">Admission Stage</th>
                <th className="px-4 py-3">Jan Session (Typical)</th>
                <th className="px-4 py-3">Jul 2027 Session (Next)</th>
                <th className="px-4 py-3">2026 Reference Dates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {AU_CFR_CALENDAR.map((row, idx) => (
                <tr
                  key={row.stage}
                  onClick={() => setActiveStageIdx(idx)}
                  className={`cursor-pointer transition-colors ${
                    idx === activeStageIdx
                      ? row.stage === '3'
                        ? 'bg-amber-100/70'
                        : 'bg-indigo-50/80'
                      : row.stage === '3'
                        ? 'bg-amber-50/55 hover:bg-amber-100/50'
                        : 'hover:bg-canvas/70'
                  }`}
                >
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-indigo-700 tabular-nums">
                    {row.stage}
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-ink">{row.name}</td>
                  <td className="px-4 py-2.5 text-ink-muted">{row.jan}</td>
                  <td className="px-4 py-2.5 font-medium text-ink">{row.jul}</td>
                  <td className="px-4 py-2.5 text-ink-quiet">{row.ref2026}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Independent Timelines */}
      {relevantTimelines.length > 0 && (
        <section aria-labelledby="ind-timelines-heading" className="space-y-3">
          <h3
            id="ind-timelines-heading"
            className="font-serif text-lg font-semibold text-ink"
          >
            National &amp; Deemed University Independent Timelines
          </h3>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-hairline bg-sky-50/70 text-[11px] font-bold text-sky-900">
                  <th className="px-4 py-3">Institution</th>
                  <th className="px-4 py-3">City</th>
                  <th className="px-4 py-3">Admission Cycles</th>
                  <th className="px-4 py-3">Current Status (Dec 2026)</th>
                  <th className="px-4 py-3">Next Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {relevantTimelines.map((row) => (
                  <tr key={row.institute} className="hover:bg-sky-50/35">
                    <td className="px-4 py-2.5 font-semibold text-ink">{row.institute}</td>
                    <td className={`px-4 py-2.5 font-semibold ${getCityTheme(row.city.toLowerCase()).text}`}>
                      {row.city}
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">{row.cycles}</td>
                    <td className="px-4 py-2.5 text-ink-muted">{row.status}</td>
                    <td className="px-4 py-2.5 font-bold text-teal-700">{row.next}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Institution Fee & Endorsement Tracker */}
      <section aria-labelledby="fee-tracker-heading" className="space-y-3">
        <h3 id="fee-tracker-heading" className="font-serif text-lg font-semibold text-ink">
          Fee &amp; Endorsement Reference ({institutes.length} Institutions)
        </h3>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-teal-50/70 text-[11px] font-bold text-teal-900">
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3 text-right">Est. Sem Fee</th>
                <th className="px-4 py-3 text-right">3-Yr Tuition</th>
                <th className="px-4 py-3">Action &amp; Endorsement Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {institutes.map((inst) => (
                <tr key={inst.id} className="hover:bg-teal-50/35">
                  <td className="px-4 py-2.5 font-semibold text-ink">{inst.shortName}</td>
                  <td className={`px-4 py-2.5 font-semibold ${getCityTheme(inst.city).text}`}>
                    {inst.cityLabel}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums text-ink">
                    {formatINR(inst.semFeeFT)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono tabular-nums text-ink-muted">
                    {formatINR(inst.annualFee * 3)}
                  </td>
                  <td className="px-4 py-2.5 text-ink-muted leading-relaxed">
                    {inst.endorsementNote}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Interactive Document Preparation Checklist with Progress Ring */}
      <section
        aria-labelledby="checklist-heading"
        className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-sm"
      >
        <div
          aria-hidden="true"
          className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500"
        />
        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-4">
              <div className="relative h-16 w-16 shrink-0">
                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#d1fae5"
                    strokeWidth="6"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r={ringRadius}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    style={{ transition: 'stroke-dashoffset 250ms ease' }}
                  />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-emerald-800 tabular-nums">
                  {pct}%
                </span>
              </div>
              <div>
                <h3 id="checklist-heading" className="font-serif text-lg font-semibold text-ink">
                  Document Preparation Checklist
                </h3>
                <p className="text-xs text-ink-muted tabular-nums">
                  {completedCount} of {CHECKLIST_ITEMS.length} documents ready · Auto-saved in your browser
                </p>
              </div>
            </div>

            {completedCount > 0 && (
              <button
                type="button"
                onClick={onResetChecklist}
                className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-crimson hover:bg-rose-100 cursor-pointer"
              >
                Reset Checklist
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {CHECKLIST_ITEMS.map((item, idx) => {
              const isChecked = checkedIndices.has(idx);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onToggleCheck(idx)}
                  className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 text-left text-xs leading-relaxed transition-all cursor-pointer ${
                    isChecked
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : 'border-hairline bg-canvas/60 text-ink hover:border-indigo-300 hover:bg-indigo-50/40'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                      isChecked
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-hairline-strong bg-surface'
                    }`}
                  >
                    {isChecked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className={isChecked ? 'line-through opacity-80 font-medium' : 'font-medium'}>
                    {item}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
