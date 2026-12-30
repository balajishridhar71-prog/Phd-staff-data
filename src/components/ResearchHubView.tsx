import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Copy,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CANONICAL_DOMAINS,
  OTHER_STREAM_DEFS,
  formatPaperCitation,
  otherStreamsTotal,
} from '../data/datasets';
import type { CityId, FlatGuide, FlatPaper, Institute, OtherStreams } from '../types';
import { getCityTheme, getDomainTheme } from '../utils/theme';

interface ResearchHubViewProps {
  city: CityId;
  institutes: Institute[];
  guides: FlatGuide[];
  papers: FlatPaper[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (uid: string) => void;
  onCopy: (text: string, label: string) => void;
  initialViewMode: 'library' | 'dossier';
  initialInstituteId: string | 'all';
  initialGuideId: string | null;
  onResetInitialTarget: () => void;
}

const INDEXING_OPTIONS = [
  'All Indexing',
  'SCI / WoS / Q1',
  'Scopus',
  'Springer LNCE',
  'Peer-Reviewed',
] as const;

const PAGE_SIZE = 24;

export function ResearchHubView({
  city,
  institutes,
  guides,
  papers,
  bookmarkedIds,
  onToggleBookmark,
  onCopy,
  initialViewMode,
  initialInstituteId,
  initialGuideId,
  onResetInitialTarget,
}: ResearchHubViewProps) {
  const [viewMode, setViewMode] = useState<'library' | 'dossier'>(initialViewMode);

  // Library state
  const [libQuery, setLibQuery] = useState('');
  const [libInstitute, setLibInstitute] = useState('all');
  const [libDomain, setLibDomain] = useState('all');
  const [libIndexing, setLibIndexing] = useState<string>('All Indexing');
  const [libYear, setLibYear] = useState('all');
  const [libSavedOnly, setLibSavedOnly] = useState(false);
  const [libCompact, setLibCompact] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Dossier state
  const [dossierInstId, setDossierInstId] = useState<string>('all');
  const [dossierGuideId, setDossierGuideId] = useState<string>('');
  const [seqMode, setSeqMode] = useState<'stepper' | 'timeline'>('stepper');
  const [seqOrder, setSeqOrder] = useState<'newest' | 'oldest'>('newest');
  const [seqIdx, setSeqIdx] = useState(0);
  const [openStreamKey, setOpenStreamKey] = useState<keyof OtherStreams | null>(null);

  // Handle cross-view jumps from Directory / Analytics / Reading List
  useEffect(() => {
    if (initialInstituteId !== 'all' || initialGuideId) {
      setViewMode(initialViewMode);
      setDossierInstId(initialInstituteId);
      if (initialGuideId) setDossierGuideId(initialGuideId);
      setSeqIdx(0);
      setOpenStreamKey(null);
      onResetInitialTarget();
    }
  }, [initialViewMode, initialInstituteId, initialGuideId, onResetInitialTarget]);

  // Keep college filters consistent when city scope changes
  useEffect(() => {
    if (libInstitute !== 'all' && !institutes.some((i) => i.id === libInstitute)) {
      setLibInstitute('all');
    }
    if (dossierInstId !== 'all' && !institutes.some((i) => i.id === dossierInstId)) {
      setDossierInstId('all');
    }
    setVisibleCount(PAGE_SIZE);
  }, [city, institutes, libInstitute, dossierInstId]);

  const availableYears = useMemo(() => {
    const yrs = new Set<number>();
    papers.forEach((p) => yrs.add(p.year));
    return Array.from(yrs).sort((a, b) => b - a);
  }, [papers]);

  const filteredPapers = useMemo(() => {
    const q = libQuery.trim().toLowerCase();
    return papers.filter((p) => {
      if (libInstitute !== 'all' && p.instituteId !== libInstitute) return false;
      if (libDomain !== 'all' && p.canonicalDomain !== libDomain) return false;
      if (libIndexing !== 'All Indexing' && p.indexingGroup !== libIndexing) return false;
      if (libYear !== 'all') {
        if (libYear === '2020-earlier') {
          if (p.year > 2020) return false;
        } else if (String(p.year) !== libYear) {
          return false;
        }
      }
      if (libSavedOnly && !bookmarkedIds.has(p.uid)) return false;
      if (!q) return true;
      const hay = [
        p.title,
        p.venue,
        p.domain,
        p.canonicalDomain,
        p.objective,
        p.methodology,
        p.findings,
        p.takeaway || '',
        p.keywords.join(' '),
        p.guideName,
        p.instituteName,
        p.cityLabel,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [papers, libQuery, libInstitute, libDomain, libIndexing, libYear, libSavedOnly, bookmarkedIds]);

  const displayedPapers = filteredPapers.slice(0, visibleCount);

  // Dossier derived lists
  const dossierInst = useMemo(
    () => (dossierInstId === 'all' ? null : institutes.find((i) => i.id === dossierInstId) || null),
    [dossierInstId, institutes]
  );

  const dossierGuides = useMemo(
    () =>
      dossierInstId === 'all'
        ? guides
        : guides.filter((g) => g.instituteId === dossierInstId),
    [dossierInstId, guides]
  );

  const activeGuide = useMemo(() => {
    if (dossierGuides.length === 0) return null;
    return dossierGuides.find((g) => g.id === dossierGuideId) || dossierGuides[0];
  }, [dossierGuides, dossierGuideId]);

  const activeGuidePapers = useMemo(() => {
    if (!activeGuide) return [];
    const list = papers.filter((p) => p.guideId === activeGuide.id);
    return list.sort((a, b) => (seqOrder === 'newest' ? b.year - a.year : a.year - b.year));
  }, [activeGuide, papers, seqOrder]);

  const clampedSeqIdx = Math.min(seqIdx, Math.max(0, activeGuidePapers.length - 1));

  const streamTotals = useMemo(() => {
    const sums: OtherStreams = {
      geotech: 0,
      environmental: 0,
      water: 0,
      transportation: 0,
      construction: 0,
      gis: 0,
    };
    const source = dossierInst ? [dossierInst] : institutes;
    source.forEach((inst) => {
      sums.geotech += inst.otherStreams.geotech;
      sums.environmental += inst.otherStreams.environmental;
      sums.water += inst.otherStreams.water;
      sums.transportation += inst.otherStreams.transportation;
      sums.construction += inst.otherStreams.construction;
      sums.gis += inst.otherStreams.gis;
    });
    return sums;
  }, [dossierInst, institutes]);

  const savedInScopeCount = useMemo(
    () => papers.filter((p) => bookmarkedIds.has(p.uid)).length,
    [papers, bookmarkedIds]
  );

  const handleExportSaved = () => {
    const saved = papers.filter((p) => bookmarkedIds.has(p.uid));
    if (saved.length === 0) return;
    const text = saved
      .map((p, idx) => `[${idx + 1}] ${formatPaperCitation(p)}`)
      .join('\n\n---\n\n');
    onCopy(text, `${saved.length} saved abstract${saved.length === 1 ? '' : 's'}`);
  };

  const renderAbstractCard = (paper: FlatPaper, showAuthorLine: boolean) => {
    const isSaved = bookmarkedIds.has(paper.uid);
    const hideBody = viewMode === 'library' && libCompact && showAuthorLine;
    const dTheme = getDomainTheme(paper.canonicalDomain);
    const cTheme = getCityTheme(paper.city);

    return (
      <article
        key={paper.uid}
        className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all duration-200 hover:border-hairline-strong hover:shadow-md"
      >
        <div aria-hidden="true" className={`h-1 w-full ${dTheme.barBg}`} />
        <div className="p-6">
          {/* Top metadata row */}
          <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-quiet">
              <span className="font-mono font-semibold text-ink">{paper.seqNo}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-semibold text-ink-muted">{paper.year}</span>
              <span aria-hidden="true">·</span>
              <span className={paper.indexingGroup === 'SCI / WoS / Q1' ? 'font-bold text-emerald-700' : 'font-medium text-ink-muted'}>
                {paper.indexing}
              </span>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${dTheme.text}`}>{paper.canonicalDomain}</span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onToggleBookmark(paper.uid)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  isSaved
                    ? 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-amber-600 text-amber-600' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <button
                type="button"
                onClick={() => onCopy(formatPaperCitation(paper), 'citation & abstract')}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink whitespace-nowrap cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </button>
            </div>
          </div>

          {/* Title & Byline */}
          <h3 className="font-serif text-[18px] font-semibold leading-snug text-ink mb-1.5">
            {paper.title}
          </h3>
          <p className="text-xs text-ink-muted mb-4">
            {showAuthorLine && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDossierInstId(paper.instituteId);
                    setDossierGuideId(paper.guideId);
                    setSeqIdx(0);
                    setViewMode('dossier');
                  }}
                  className={`font-semibold hover:underline cursor-pointer ${cTheme.text}`}
                >
                  {paper.guideName}
                </button>
                {' '}({paper.instituteShort}, {paper.cityLabel})
                <span className="mx-1.5" aria-hidden="true">·</span>
              </>
            )}
            <span className="italic">{paper.venue}</span>
          </p>

          {/* Color-Coded 4-Part Structured Abstract Body */}
          {!hideBody && (
            <div
              className={`grid grid-cols-1 gap-3 ${
                paper.takeaway ? 'md:grid-cols-2' : 'md:grid-cols-3'
              }`}
            >
              <div className="rounded-lg border border-sky-100 bg-sky-50/75 p-3.5">
                <div className="text-[11px] font-bold text-sky-800 mb-1">
                  1. Background &amp; Objective
                </div>
                <p className="text-[13px] text-slate-800 leading-relaxed">
                  {paper.objective}
                </p>
              </div>
              <div className="rounded-lg border border-violet-100 bg-violet-50/75 p-3.5">
                <div className="text-[11px] font-bold text-violet-800 mb-1">
                  2. Methodology
                </div>
                <p className="text-[13px] text-slate-800 leading-relaxed">
                  {paper.methodology}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-100 bg-emerald-50/80 p-3.5">
                <div className="text-[11px] font-bold text-emerald-800 mb-1">
                  3. Key Findings &amp; Outcome
                </div>
                <p className="text-[13px] text-slate-800 leading-relaxed">
                  {paper.findings}
                </p>
              </div>
              {paper.takeaway && (
                <div className="rounded-lg border border-amber-100 bg-amber-50/80 p-3.5">
                  <div className="text-[11px] font-bold text-amber-800 mb-1">
                    4. Ph.D. Research Takeaway
                  </div>
                  <p className="text-[13px] text-slate-800 leading-relaxed">
                    {paper.takeaway}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Quiet keywords + action */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-ink-quiet">
              {paper.keywords.length > 0 && paper.keywords.join(' · ')}
            </div>
            {showAuthorLine && (
              <button
                type="button"
                onClick={() => {
                  setDossierInstId(paper.instituteId);
                  setDossierGuideId(paper.guideId);
                  setSeqIdx(0);
                  setViewMode('dossier');
                }}
                className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap cursor-pointer ${cTheme.text}`}
              >
                <span>Open Guide Dossier</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-8">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h2 className="font-serif text-xl font-semibold text-ink">
            Structural Engineering Research Hub
          </h2>
          <p className="text-sm text-ink-muted tabular-nums">
            {papers.length} color-coded abstracts across {guides.length} guides in {institutes.length} institutions
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-xl bg-surface-subtle p-1"
          role="tablist"
          aria-label="Research view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'library'}
            onClick={() => setViewMode('library')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
              viewMode === 'library'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Abstract Library ({papers.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'dossier'}
            onClick={() => setViewMode('dossier')}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
              viewMode === 'dossier'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            College &amp; Guide Dossier ({guides.length})
          </button>
        </div>
      </div>

      {/* VIEW A: ALL PAPERS ABSTRACT LIBRARY */}
      {viewMode === 'library' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-hairline bg-surface p-4 sm:p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-600"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={libQuery}
                  onChange={(e) => {
                    setLibQuery(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  placeholder="Search titles, methods, quantitative findings, guides, keywords..."
                  className="w-full rounded-lg border border-hairline bg-canvas/70 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-quiet focus:border-sky-500 focus:bg-surface focus:outline-none"
                />
              </div>

              <select
                value={libInstitute}
                onChange={(e) => {
                  setLibInstitute(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter abstracts by college"
                className="rounded-lg border border-hairline bg-canvas/70 px-3 py-2.5 text-sm text-ink focus:border-sky-500 focus:bg-surface focus:outline-none md:col-span-3"
              >
                <option value="all">All Institutions ({institutes.length})</option>
                {institutes.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.shortName} ({inst.cityLabel})
                  </option>
                ))}
              </select>

              <select
                value={libIndexing}
                onChange={(e) => {
                  setLibIndexing(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter abstracts by indexing"
                className="rounded-lg border border-hairline bg-canvas/70 px-3 py-2.5 text-sm text-ink focus:border-sky-500 focus:bg-surface focus:outline-none md:col-span-2"
              >
                {INDEXING_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <select
                value={libYear}
                onChange={(e) => {
                  setLibYear(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                aria-label="Filter abstracts by publication year"
                className="rounded-lg border border-hairline bg-canvas/70 px-3 py-2.5 text-sm text-ink focus:border-sky-500 focus:bg-surface focus:outline-none md:col-span-2"
              >
                <option value="all">All Years</option>
                {availableYears
                  .filter((y) => y >= 2021)
                  .map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                <option value="2020-earlier">2020 &amp; Earlier</option>
              </select>
            </div>

            {/* Color-coded Domain filter buttons */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Research domain filters"
            >
              <button
                type="button"
                onClick={() => {
                  setLibDomain('all');
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  libDomain === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-surface-subtle text-ink-muted hover:text-ink'
                }`}
              >
                All Domains
              </button>
              {CANONICAL_DOMAINS.map((domain) => {
                const dt = getDomainTheme(domain);
                return (
                  <button
                    key={domain}
                    type="button"
                    onClick={() => {
                      setLibDomain(domain);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      libDomain === domain
                        ? dt.activeBtn
                        : `${dt.softBg} ${dt.text} hover:opacity-85`
                    }`}
                  >
                    {domain}
                  </button>
                );
              })}
            </div>

            {/* Reading Guide Color Key + Secondary Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLibSavedOnly((v) => !v);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer tabular-nums ${
                    libSavedOnly
                      ? 'border-amber-400 bg-amber-50 text-amber-800'
                      : 'border-hairline bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  Saved Only ({savedInScopeCount})
                </button>
                <button
                  type="button"
                  onClick={() => setLibCompact((v) => !v)}
                  className="rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:bg-surface-subtle hover:text-ink whitespace-nowrap cursor-pointer"
                >
                  {libCompact ? 'Expand Abstracts' : 'Compact Titles'}
                </button>
                {savedInScopeCount > 0 && (
                  <button
                    type="button"
                    onClick={handleExportSaved}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 whitespace-nowrap cursor-pointer"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy Saved Abstracts</span>
                  </button>
                )}
                {(libQuery ||
                  libInstitute !== 'all' ||
                  libDomain !== 'all' ||
                  libIndexing !== 'All Indexing' ||
                  libYear !== 'all' ||
                  libSavedOnly) && (
                  <button
                    type="button"
                    onClick={() => {
                      setLibQuery('');
                      setLibInstitute('all');
                      setLibDomain('all');
                      setLibIndexing('All Indexing');
                      setLibYear('all');
                      setLibSavedOnly(false);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="px-2 py-1.5 text-xs font-semibold text-crimson hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>

              <p className="text-xs font-semibold text-ink-muted tabular-nums">
                Showing {displayedPapers.length} of {filteredPapers.length} abstract{filteredPapers.length === 1 ? '' : 's'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-ink-muted">
              <span>Quick read key:</span>
              <span className="inline-flex items-center gap-1.5 text-sky-800">
                <span className="h-2 w-2 rounded-xs bg-sky-500" aria-hidden="true" />
                Objective
              </span>
              <span className="inline-flex items-center gap-1.5 text-violet-800">
                <span className="h-2 w-2 rounded-xs bg-violet-500" aria-hidden="true" />
                Method
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-800">
                <span className="h-2 w-2 rounded-xs bg-emerald-500" aria-hidden="true" />
                Findings
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-800">
                <span className="h-2 w-2 rounded-xs bg-amber-500" aria-hidden="true" />
                Ph.D. Takeaway
              </span>
            </div>
          </div>

          {filteredPapers.length === 0 ? (
            <div className="rounded-xl border border-hairline bg-surface px-6 py-16 text-center">
              <h3 className="font-serif text-lg font-semibold text-ink mb-2">
                No abstracts match these filters
              </h3>
              <p className="text-sm text-ink-muted">
                Adjust your search keywords, publication year, indexing, or research domain to see more papers.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedPapers.map((p) => renderAbstractCard(p, true))}

              {visibleCount < filteredPapers.length && (
                <div className="flex items-center justify-center pt-4">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    className="rounded-lg border border-sky-300 bg-sky-50 px-6 py-2.5 text-sm font-semibold text-sky-800 hover:bg-sky-100 cursor-pointer tabular-nums"
                  >
                    Show {Math.min(PAGE_SIZE, filteredPapers.length - visibleCount)} More Abstracts ({filteredPapers.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* VIEW B: COLLEGE-WISE & GUIDE-WISE DOSSIER */}
      {viewMode === 'dossier' && (
        <div className="space-y-6">
          {/* Step 1: College Selector */}
          <div>
            <div className="text-xs font-bold text-indigo-700 mb-2">
              Step 1 · Select Institution
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setDossierInstId('all');
                  setOpenStreamKey(null);
                  setSeqIdx(0);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                  dossierInstId === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-hairline bg-surface text-ink-muted hover:bg-indigo-50 hover:text-indigo-700'
                }`}
              >
                All ({guides.length})
              </button>
              {institutes.map((inst) => {
                const ct = getCityTheme(inst.city);
                const isActive = dossierInstId === inst.id;
                return (
                  <button
                    key={inst.id}
                    type="button"
                    onClick={() => {
                      setDossierInstId(inst.id);
                      setOpenStreamKey(null);
                      setSeqIdx(0);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                      isActive
                        ? ct.activeTab
                        : 'border border-hairline bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    {inst.shortName} ({inst.staff.length})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected College Overview & Headcount-Only Other Streams */}
          <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
            <div
              aria-hidden="true"
              className={`h-1.5 w-full ${dossierInst ? getCityTheme(dossierInst.city).topStrip : 'bg-gradient-to-r from-sky-500 via-teal-500 to-amber-500'}`}
            />
            <div className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-ink">
                    {dossierInst ? dossierInst.name : `All ${institutes.length} Institutions`}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                    {dossierInst
                      ? `${dossierInst.cityLabel} · ${dossierInst.categoryLabel} · ${dossierInst.location}`
                      : `${guides.length} Structural Engineering guides · ${papers.length} research abstracts`}
                  </p>
                </div>
                {dossierInst && (
                  <div className="flex flex-wrap items-center gap-3">
                    {dossierInst.portals.map((p) => (
                      <a
                        key={p.url}
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 whitespace-nowrap"
                      >
                        <span>{p.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {dossierInst && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/75 px-3.5 py-2.5">
                    <div className="text-[11px] font-bold text-emerald-800 mb-0.5">
                      Exam-Passed Fellowship
                    </div>
                    <p className="text-xs text-slate-800">{dossierInst.examFellowship}</p>
                  </div>
                  <div className="rounded-lg border border-amber-200 bg-amber-50/75 px-3.5 py-2.5">
                    <div className="text-[11px] font-bold text-amber-800 mb-0.5">
                      Not Exam-Passed Fellowship
                    </div>
                    <p className="text-xs text-slate-800">{dossierInst.nonExamFellowship}</p>
                  </div>
                </div>
              )}

              <div className="mt-4 border-t border-hairline pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold text-ink-muted tabular-nums">
                    Other Civil Streams — Headcount Only ({otherStreamsTotal(streamTotals)} total · click a stream to compare)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {OTHER_STREAM_DEFS.map((sd) => {
                    const isOpen = openStreamKey === sd.key;
                    return (
                      <button
                        key={sd.key}
                        type="button"
                        onClick={() => setOpenStreamKey(isOpen ? null : sd.key)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold whitespace-nowrap cursor-pointer tabular-nums ${
                          isOpen
                            ? 'border-amber-400 bg-amber-50 text-amber-900'
                            : 'border-hairline bg-canvas text-ink-muted hover:text-ink'
                        }`}
                      >
                        {sd.shortLabel}: {streamTotals[sd.key]}
                      </button>
                    );
                  })}
                </div>

                {openStreamKey && (
                  <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/75 p-3.5 animate-fade-up">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs font-bold text-amber-900">
                        {OTHER_STREAM_DEFS.find((d) => d.key === openStreamKey)?.label} — Headcount Across {institutes.length} Institutions
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenStreamKey(null)}
                        className="text-xs font-semibold text-amber-800 hover:underline cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed tabular-nums">
                      {institutes
                        .filter((i) => i.otherStreams[openStreamKey] > 0)
                        .map((i) => `${i.shortName}: ${i.otherStreams[openStreamKey]}`)
                        .join(' · ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Step 2: Guide Selector */}
          <div>
            <div className="text-xs font-bold text-sky-700 mb-2">
              Step 2 · Select Structural Engineering Guide ({dossierGuides.length})
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dossierGuides.map((g) => {
                const isActive = activeGuide?.id === g.id;
                const dTheme = getDomainTheme(g.canonicalDomain);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setDossierGuideId(g.id);
                      setSeqIdx(0);
                    }}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      isActive
                        ? dTheme.activeBtn + ' border-transparent'
                        : 'border-hairline bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    {g.name} ({g.papers.length})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: 2-Column Guide Dossier & Abstract Reader */}
          {activeGuide && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* Guide Sidebar */}
              <aside className="space-y-4 lg:col-span-4">
                <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs">
                  <div
                    aria-hidden="true"
                    className={`h-1.5 w-full ${getDomainTheme(activeGuide.canonicalDomain).barBg}`}
                  />
                  <div className="p-6">
                    <div className="text-xs mb-2">
                      <span className={`font-bold ${getCityTheme(activeGuide.city).text}`}>
                        {activeGuide.cityLabel}
                      </span>
                      <span className="mx-1.5 text-ink-quiet">·</span>
                      <span className="text-ink-quiet">{activeGuide.instituteShort}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-ink mb-1">
                      {activeGuide.name}
                    </h3>
                    <p className="text-xs font-medium text-ink-muted mb-4">
                      {activeGuide.designation}
                    </p>

                    <dl className="divide-y divide-hairline text-xs">
                      <div className="py-2.5">
                        <dt className="text-ink-quiet mb-0.5">Primary Domain</dt>
                        <dd className={`font-bold ${getDomainTheme(activeGuide.canonicalDomain).text}`}>
                          {activeGuide.canonicalDomain}
                        </dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="text-ink-quiet mb-0.5">Research Focus</dt>
                        <dd className="text-ink/90 leading-relaxed">{activeGuide.research}</dd>
                      </div>
                      <div className="py-2.5">
                        <dt className="text-ink-quiet mb-1">Contact</dt>
                        <dd>
                          {activeGuide.email.includes('@') ? (
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[11px] text-ink truncate">
                                {activeGuide.email}
                              </span>
                              <button
                                type="button"
                                onClick={() => onCopy(activeGuide.email, 'email address')}
                                className="text-xs font-semibold text-indigo-700 hover:underline shrink-0 cursor-pointer"
                              >
                                Copy
                              </button>
                            </div>
                          ) : (
                            <span className="text-ink-muted">{activeGuide.email}</span>
                          )}
                        </dd>
                      </div>
                    </dl>

                    {/* Publication Ratio */}
                    <div className="mt-4 border-t border-hairline pt-4">
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        <div>
                          <div className="text-lg font-bold text-indigo-700 tabular-nums">
                            {activeGuide.totalPapers}
                          </div>
                          <div className="text-[11px] text-ink-quiet">Total</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-emerald-700 tabular-nums">
                            {activeGuide.indexedJournals}
                          </div>
                          <div className="text-[11px] text-ink-quiet">Journals</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-sky-700 tabular-nums">
                            {activeGuide.papers.length}
                          </div>
                          <div className="text-[11px] text-ink-quiet">Abstracts</div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                        <span className="text-ink-muted">Indexed journal ratio</span>
                        <span className="font-bold text-emerald-700">
                          {Math.round((activeGuide.indexedJournals / Math.max(1, activeGuide.totalPapers)) * 100)}%
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                        <div
                          key={activeGuide.id}
                          className="h-full rounded-full bg-gradient-to-r from-teal-500 to-emerald-600 animate-bar-grow"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round((activeGuide.indexedJournals / Math.max(1, activeGuide.totalPapers)) * 100)
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Paper Abstract Reader */}
              <div className="space-y-4 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-1 rounded-xl bg-surface-subtle p-1">
                    <button
                      type="button"
                      onClick={() => setSeqMode('stepper')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        seqMode === 'stepper'
                          ? 'bg-surface text-indigo-700 shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Step-by-Step Reader
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeqMode('timeline')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        seqMode === 'timeline'
                          ? 'bg-surface text-indigo-700 shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Full Timeline ({activeGuidePapers.length})
                    </button>
                  </div>

                  <div className="inline-flex items-center gap-1 rounded-xl bg-surface-subtle p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSeqOrder('newest');
                        setSeqIdx(0);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        seqOrder === 'newest'
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Newest First
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSeqOrder('oldest');
                        setSeqIdx(0);
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                        seqOrder === 'oldest'
                          ? 'bg-surface text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Chronological
                    </button>
                  </div>
                </div>

                {activeGuidePapers.length === 0 ? (
                  <div className="rounded-xl border border-hairline bg-surface p-8 text-center text-sm text-ink-muted">
                    No paper abstracts listed for this guide.
                  </div>
                ) : seqMode === 'stepper' ? (
                  <div className="space-y-4">
                    <div key={activeGuidePapers[clampedSeqIdx].uid} className="animate-fade-up">
                      {renderAbstractCard(activeGuidePapers[clampedSeqIdx], false)}
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        disabled={clampedSeqIdx === 0}
                        onClick={() => setSeqIdx((i) => Math.max(0, i - 1))}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-subtle disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Previous Paper</span>
                      </button>
                      <span className="text-xs font-bold text-indigo-700 tabular-nums">
                        Paper {clampedSeqIdx + 1} of {activeGuidePapers.length}
                      </span>
                      <button
                        type="button"
                        disabled={clampedSeqIdx >= activeGuidePapers.length - 1}
                        onClick={() =>
                          setSeqIdx((i) => Math.min(activeGuidePapers.length - 1, i + 1))
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>Next Paper</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {activeGuidePapers.map((p) => renderAbstractCard(p, false))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
