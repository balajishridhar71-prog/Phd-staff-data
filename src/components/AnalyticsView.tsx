import { useMemo, useState } from 'react';
import {
  CANONICAL_DOMAINS,
  OTHER_STREAM_DEFS,
  otherStreamsTotal,
} from '../data/datasets';
import type { CityId, FlatGuide, FlatPaper, Institute, OtherStreams } from '../types';
import { getCityTheme, getDomainTheme } from '../utils/theme';

interface AnalyticsViewProps {
  city: CityId;
  institutes: Institute[];
  guides: FlatGuide[];
  papers: FlatPaper[];
  onOpenDossier: (instituteId: string, guideId: string) => void;
}

type LeaderboardSort = 'papers' | 'journals' | 'ratio' | 'city';

export function AnalyticsView({
  city,
  institutes,
  guides,
  papers,
  onOpenDossier,
}: AnalyticsViewProps) {
  const [lbSort, setLbSort] = useState<LeaderboardSort>('papers');
  const [showAllLeaderboard, setShowAllLeaderboard] = useState(false);

  const citySummary = useMemo(() => {
    const groups: Record<
      string,
      {
        cityId: string;
        label: string;
        institutes: number;
        guides: number;
        papers: number;
        journals: number;
        abstracts: number;
      }
    > = {};
    institutes.forEach((inst) => {
      if (!groups[inst.city]) {
        groups[inst.city] = {
          cityId: inst.city,
          label: inst.cityLabel,
          institutes: 0,
          guides: 0,
          papers: 0,
          journals: 0,
          abstracts: 0,
        };
      }
      groups[inst.city].institutes += 1;
      groups[inst.city].guides += inst.staff.length;
      inst.staff.forEach((g) => {
        groups[inst.city].papers += g.totalPapers;
        groups[inst.city].journals += g.indexedJournals;
        groups[inst.city].abstracts += g.papers.length;
      });
    });
    return Object.values(groups).sort((a, b) => b.papers - a.papers);
  }, [institutes]);

  const totalCityPapers = useMemo(
    () => Math.max(1, citySummary.reduce((sum, row) => sum + row.papers, 0)),
    [citySummary]
  );

  const instBars = useMemo(() => {
    return institutes
      .map((inst) => ({
        id: inst.id,
        label: inst.shortName,
        cityId: inst.city,
        city: inst.cityLabel,
        guides: inst.staff.length,
        totalPapers: inst.staff.reduce((s, g) => s + g.totalPapers, 0),
        indexedJournals: inst.staff.reduce((s, g) => s + g.indexedJournals, 0),
      }))
      .sort((a, b) => b.totalPapers - a.totalPapers);
  }, [institutes]);

  const maxInstPapers = Math.max(1, ...instBars.map((r) => r.totalPapers));

  const domainBars = useMemo(() => {
    const counts: Record<string, { guides: number; abstracts: number }> = {};
    CANONICAL_DOMAINS.forEach((d) => {
      counts[d] = { guides: 0, abstracts: 0 };
    });
    guides.forEach((g) => {
      if (counts[g.canonicalDomain]) counts[g.canonicalDomain].guides += 1;
    });
    papers.forEach((p) => {
      if (counts[p.canonicalDomain]) counts[p.canonicalDomain].abstracts += 1;
    });
    return CANONICAL_DOMAINS.map((d) => ({
      domain: d,
      guides: counts[d].guides,
      abstracts: counts[d].abstracts,
    })).sort((a, b) => b.abstracts - a.abstracts);
  }, [guides, papers]);

  const maxDomainAbstracts = Math.max(1, ...domainBars.map((d) => d.abstracts));

  const sortedGuides = useMemo(() => {
    const copy = guides.slice();
    copy.sort((a, b) => {
      if (lbSort === 'journals') return b.indexedJournals - a.indexedJournals;
      if (lbSort === 'ratio') {
        return (
          b.indexedJournals / Math.max(1, b.totalPapers) -
          a.indexedJournals / Math.max(1, a.totalPapers)
        );
      }
      if (lbSort === 'city') {
        return a.cityLabel.localeCompare(b.cityLabel) || b.totalPapers - a.totalPapers;
      }
      return b.totalPapers - a.totalPapers;
    });
    return copy;
  }, [guides, lbSort]);

  const displayedGuides = showAllLeaderboard ? sortedGuides : sortedGuides.slice(0, 25);

  const matrixTotals = useMemo(() => {
    const totals: OtherStreams = {
      geotech: 0,
      environmental: 0,
      water: 0,
      transportation: 0,
      construction: 0,
      gis: 0,
    };
    institutes.forEach((inst) => {
      totals.geotech += inst.otherStreams.geotech;
      totals.environmental += inst.otherStreams.environmental;
      totals.water += inst.otherStreams.water;
      totals.transportation += inst.otherStreams.transportation;
      totals.construction += inst.otherStreams.construction;
      totals.gis += inst.otherStreams.gis;
    });
    return totals;
  }, [institutes]);

  return (
    <div className="space-y-9">
      {/* Header */}
      <div className="border-b border-hairline pb-5">
        <h2 className="font-serif text-xl font-semibold text-ink">
          Publication Analytics &amp; Faculty Output
        </h2>
        <p className="text-sm text-ink-muted tabular-nums">
          Visual research comparison across {institutes.length} institutions and {guides.length} Structural Engineering guides
          {city !== 'all' ? ` in ${city.charAt(0).toUpperCase() + city.slice(1)}` : ' (Chennai, Coimbatore & Erode)'}
        </p>
      </div>

      {/* City Breakdown Row + Stacked Share Bar (when All Cities active) */}
      {city === 'all' && citySummary.length > 1 && (
        <section aria-label="City comparison" className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {citySummary.map((row) => {
              const pct = Math.round((row.journals / Math.max(1, row.papers)) * 100);
              const sharePct = Math.round((row.papers / totalCityPapers) * 100);
              const ct = getCityTheme(row.cityId);
              return (
                <div
                  key={row.label}
                  className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div aria-hidden="true" className={`h-1.5 w-full ${ct.topStrip}`} />
                  <div className="p-6">
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <div className={`font-serif text-lg font-semibold ${ct.text}`}>
                        {row.label}
                      </div>
                      <span className="text-[11px] font-semibold text-ink-quiet tabular-nums">
                        {sharePct}% of papers
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs tabular-nums">
                      <div>
                        <div className="text-lg font-bold text-ink">{row.institutes}</div>
                        <div className="text-ink-quiet">Institutions</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-ink">{row.guides}</div>
                        <div className="text-ink-quiet">Structural Guides</div>
                      </div>
                      <div>
                        <div className={`text-lg font-bold ${ct.text}`}>
                          {row.papers.toLocaleString('en-IN')}
                        </div>
                        <div className="text-ink-quiet">Total Papers</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-emerald-700">
                          {row.journals.toLocaleString('en-IN')} ({pct}%)
                        </div>
                        <div className="text-ink-quiet">Indexed Journals</div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Stacked City Share Bar */}
          <div className="rounded-xl border border-hairline bg-surface p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-semibold text-ink">Share of Total Research Papers by City</span>
              <span className="text-ink-muted tabular-nums">
                {totalCityPapers.toLocaleString('en-IN')} total papers
              </span>
            </div>
            <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-surface-subtle gap-0.5">
              {citySummary.map((row) => {
                const ct = getCityTheme(row.cityId);
                const w = (row.papers / totalCityPapers) * 100;
                return (
                  <div
                    key={row.cityId}
                    className={`h-full ${ct.barBg} animate-bar-grow`}
                    style={{ width: `${w}%` }}
                    title={`${row.label}: ${row.papers} papers (${Math.round(w)}%)`}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Charts */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500"
          />
          <div className="p-6">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-lg font-semibold text-ink">
                Output by Institution
              </h3>
              <div className="flex items-center gap-4 text-[11px] font-medium text-ink-muted">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-sky-500" aria-hidden="true" />
                  Total Papers (city color)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-emerald-600" aria-hidden="true" />
                  Indexed Journals
                </span>
              </div>
            </div>
            <div className="max-h-[420px] space-y-3.5 overflow-y-auto pr-1">
              {instBars.map((row) => {
                const pWidth = Math.round((row.totalPapers / maxInstPapers) * 100);
                const jWidth = Math.round((row.indexedJournals / maxInstPapers) * 100);
                const ct = getCityTheme(row.cityId);
                return (
                  <div key={row.id}>
                    <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink truncate">
                        {row.label}
                        {city === 'all' && (
                          <span className={`ml-1.5 text-[11px] font-medium ${ct.text}`}>
                            {row.city}
                          </span>
                        )}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] text-ink-muted tabular-nums">
                        {row.totalPapers} / <span className="font-semibold text-emerald-700">{row.indexedJournals}</span>
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                        <div
                          className={`h-full rounded-full ${ct.barBg} opacity-85 animate-bar-grow`}
                          style={{ width: `${pWidth}%` }}
                        />
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-50">
                        <div
                          className="h-full rounded-full bg-emerald-600 animate-bar-grow"
                          style={{ width: `${jWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
          <div
            aria-hidden="true"
            className="h-1 w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-rose-500"
          />
          <div className="p-6">
            <div className="mb-5">
              <h3 className="font-serif text-lg font-semibold text-ink">
                Research Area Distribution
              </h3>
              <p className="text-xs text-ink-muted">
                Color-matched to the 8 Structural Engineering themes in the Research Hub
              </p>
            </div>
            <div className="space-y-4">
              {domainBars.map((d) => {
                const pct = Math.round((d.abstracts / maxDomainAbstracts) * 100);
                const dt = getDomainTheme(d.domain);
                return (
                  <div key={d.domain}>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                      <span className={`font-semibold ${dt.text}`}>{d.domain}</span>
                      <span className="shrink-0 text-ink-muted tabular-nums font-medium">
                        {d.abstracts} abstracts · {d.guides} guides
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className={`h-full rounded-full ${dt.barBg} animate-bar-grow`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Faculty Leaderboard */}
      <section aria-labelledby="leaderboard-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3
              id="leaderboard-heading"
              className="font-serif text-lg font-semibold text-ink"
            >
              Faculty Publication Leaderboard ({guides.length} Guides)
            </h3>
            <p className="text-xs text-ink-muted">
              Click any row to open that supervisor’s profile and color-coded abstracts.
            </p>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-surface-subtle p-1">
            {(
              [
                { id: 'papers', label: 'Total Papers' },
                { id: 'journals', label: 'Indexed Journals' },
                { id: 'ratio', label: 'Journal %' },
                { id: 'city', label: 'City' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLbSort(opt.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  lbSort === opt.id
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[740px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-indigo-50/60 text-[11px] font-bold text-indigo-900">
                <th className="px-4 py-3 text-right w-14">Rank</th>
                <th className="px-4 py-3">Supervisor</th>
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Research Area</th>
                <th className="px-4 py-3 text-right">Papers</th>
                <th className="px-4 py-3 text-right">Journals</th>
                <th className="px-4 py-3 text-right">Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {displayedGuides.map((g, idx) => {
                const ratio = Math.round((g.indexedJournals / Math.max(1, g.totalPapers)) * 100);
                const ct = getCityTheme(g.city);
                const dt = getDomainTheme(g.canonicalDomain);
                return (
                  <tr
                    key={g.id}
                    onClick={() => onOpenDossier(g.instituteId, g.id)}
                    className="cursor-pointer transition-colors hover:bg-indigo-50/50"
                  >
                    <td className="px-4 py-3 text-right font-mono font-semibold text-ink-quiet tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-ink">{g.name}</td>
                    <td className="px-4 py-3 text-ink-muted">{g.instituteShort}</td>
                    <td className={`px-4 py-3 font-semibold ${ct.text}`}>{g.cityLabel}</td>
                    <td className={`px-4 py-3 font-medium ${dt.text}`}>{g.canonicalDomain}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-sky-700 tabular-nums">
                      {g.totalPapers}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700 tabular-nums">
                      {g.indexedJournals}
                    </td>
                    <td
                      className={`px-4 py-3 text-right font-mono font-semibold tabular-nums ${
                        ratio >= 75 ? 'text-emerald-700 bg-emerald-50/60' : 'text-ink-muted'
                      }`}
                    >
                      {ratio}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {sortedGuides.length > 25 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllLeaderboard((v) => !v)}
              className="rounded-lg border border-teal-300 bg-teal-50 px-5 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 cursor-pointer tabular-nums"
            >
              {showAllLeaderboard
                ? 'Show Top 25 Guides'
                : `Show All ${sortedGuides.length} Guides`}
            </button>
          </div>
        )}
      </section>

      {/* Headcount-Only Matrix */}
      <section aria-labelledby="matrix-heading" className="space-y-3">
        <div>
          <h3 id="matrix-heading" className="font-serif text-lg font-semibold text-ink">
            Other Civil Engineering Streams — Headcount Matrix
          </h3>
          <p className="text-xs text-ink-muted">
            Headcount numbers only for non-structural Civil streams, keeping detailed profiles focused on Structural Engineering.
          </p>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface shadow-xs">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-hairline bg-amber-50/70 text-[11px] font-bold text-amber-900">
                <th className="px-4 py-3">Institution</th>
                <th className="px-4 py-3">City</th>
                {OTHER_STREAM_DEFS.map((sd) => (
                  <th key={sd.key} className="px-3 py-3 text-right">
                    {sd.shortLabel}
                  </th>
                ))}
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {institutes.map((inst) => (
                <tr key={inst.id} className="hover:bg-canvas/70">
                  <td className="px-4 py-2.5 font-semibold text-ink">{inst.shortName}</td>
                  <td className={`px-4 py-2.5 font-medium ${getCityTheme(inst.city).text}`}>
                    {inst.cityLabel}
                  </td>
                  {OTHER_STREAM_DEFS.map((sd) => (
                    <td
                      key={sd.key}
                      className="px-3 py-2.5 text-right font-mono text-ink-muted tabular-nums"
                    >
                      {inst.otherStreams[sd.key]}
                    </td>
                  ))}
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-ink tabular-nums">
                    {otherStreamsTotal(inst.otherStreams)}
                  </td>
                </tr>
              ))}
              <tr className="bg-amber-50 font-bold text-amber-900">
                <td className="px-4 py-3" colSpan={2}>
                  Total ({institutes.length} institutions)
                </td>
                {OTHER_STREAM_DEFS.map((sd) => (
                  <td key={sd.key} className="px-3 py-3 text-right font-mono tabular-nums">
                    {matrixTotals[sd.key]}
                  </td>
                ))}
                <td className="px-4 py-3 text-right font-mono tabular-nums">
                  {otherStreamsTotal(matrixTotals)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
