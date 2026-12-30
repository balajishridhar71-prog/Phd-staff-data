import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CANONICAL_DOMAINS,
  CENTRAL_PORTALS,
  OTHER_STREAM_DEFS,
  formatINR,
  mapCanonicalDomain,
  otherStreamsTotal,
} from '../data/datasets';
import type { CityId, Institute } from '../types';
import { getCategoryTheme, getCityTheme } from '../utils/theme';

interface DirectoryViewProps {
  city: CityId;
  institutes: Institute[];
  onCopy: (text: string, label: string) => void;
  onOpenInstituteDossier: (instituteId: string, guideId?: string) => void;
}

type TrackFilter = 'all' | 'national' | 'govt' | 'au-cfr' | 'deemed' | 'non-exam' | 'high-exam';

const TRACK_FILTERS: Array<{ id: TrackFilter; label: string; activeClass: string }> = [
  { id: 'all', label: 'All Tracks', activeClass: 'bg-indigo-600 text-white shadow-sm' },
  { id: 'national', label: 'National / AcSIR', activeClass: 'bg-violet-600 text-white shadow-sm' },
  { id: 'govt', label: 'Govt / Aided', activeClass: 'bg-teal-600 text-white shadow-sm' },
  { id: 'au-cfr', label: 'Autonomous AU CFR', activeClass: 'bg-blue-600 text-white shadow-sm' },
  { id: 'deemed', label: 'Deemed / Private', activeClass: 'bg-rose-600 text-white shadow-sm' },
  { id: 'non-exam', label: 'Has Non-Exam Stipend', activeClass: 'bg-amber-600 text-white shadow-sm' },
  { id: 'high-exam', label: 'High Exam Stipend', activeClass: 'bg-emerald-600 text-white shadow-sm' },
];

const PORTAL_ACCENTS = [
  {
    topBar: 'bg-gradient-to-r from-blue-600 to-sky-500',
    link: 'text-blue-700 hover:text-blue-800',
    btnBg: 'bg-blue-50 hover:bg-blue-100',
  },
  {
    topBar: 'bg-gradient-to-r from-teal-600 to-emerald-500',
    link: 'text-teal-700 hover:text-teal-800',
    btnBg: 'bg-teal-50 hover:bg-teal-100',
  },
  {
    topBar: 'bg-gradient-to-r from-violet-600 to-indigo-500',
    link: 'text-violet-700 hover:text-violet-800',
    btnBg: 'bg-violet-50 hover:bg-violet-100',
  },
  {
    topBar: 'bg-gradient-to-r from-amber-500 to-orange-500',
    link: 'text-amber-800 hover:text-amber-900',
    btnBg: 'bg-amber-50 hover:bg-amber-100',
  },
];

export function DirectoryView({
  city,
  institutes,
  onCopy,
  onOpenInstituteDossier,
}: DirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [domainFilter, setDomainFilter] = useState('all');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return institutes.filter((inst) => {
      if (trackFilter === 'national' && inst.category !== 'national') return false;
      if (trackFilter === 'govt' && inst.category !== 'govt') return false;
      if (trackFilter === 'au-cfr' && inst.category !== 'au-cfr') return false;
      if (trackFilter === 'deemed' && inst.category !== 'deemed') return false;
      if (trackFilter === 'non-exam' && !inst.hasNonExam) return false;
      if (trackFilter === 'high-exam' && !inst.highExam) return false;

      if (domainFilter !== 'all') {
        const matchesDomain = inst.staff.some(
          (g) =>
            mapCanonicalDomain(g.subdomain) === domainFilter ||
            g.papers.some((p) => mapCanonicalDomain(p.domain) === domainFilter)
        );
        if (!matchesDomain) return false;
      }

      if (!q) return true;
      const hay = [
        inst.name,
        inst.shortName,
        inst.cityLabel,
        inst.location,
        inst.categoryLabel,
        inst.examFellowship,
        inst.nonExamFellowship,
        inst.cycle,
        inst.highlight,
        inst.specializations.join(' '),
        inst.staff
          .map(
            (s) =>
              `${s.name} ${s.research} ${s.subdomain} ${s.papers.map((p) => p.title).join(' ')}`
          )
          .join(' '),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [institutes, query, trackFilter, domainFilter]);

  const hasFilters = query.trim() !== '' || trackFilter !== 'all' || domainFilter !== 'all';

  return (
    <div className="space-y-9">
      {/* Centralized Portals Strip */}
      <section aria-labelledby="central-portals-heading">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h2
              id="central-portals-heading"
              className="font-serif text-xl font-semibold text-ink"
            >
              Centralized &amp; National Admission Portals
            </h2>
            <p className="text-sm text-ink-muted">
              18 institutions across Chennai, Coimbatore, and Erode apply through Anna University CFR. Get supervisor consent and Principal endorsement 3–5 days before closing.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CENTRAL_PORTALS.map((portal, idx) => {
            const accent = PORTAL_ACCENTS[idx % PORTAL_ACCENTS.length];
            return (
              <div
                key={portal.url}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div aria-hidden="true" className={`h-1.5 w-full ${accent.topBar}`} />
                <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                  <div>
                    <h3 className="text-sm font-semibold text-ink mb-1">
                      {portal.title}
                    </h3>
                    <p className="text-xs text-ink-muted leading-relaxed mb-2.5">
                      {portal.scope}
                    </p>
                    <p
                      className="font-mono text-[11px] text-ink-quiet truncate"
                      title={portal.url}
                    >
                      {portal.url}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <a
                      href={portal.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${accent.btnBg} ${accent.link}`}
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onCopy(portal.url, portal.title)}
                      className="inline-flex items-center gap-1 rounded-lg border border-hairline px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:bg-surface-subtle hover:text-ink whitespace-nowrap cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Search & Filter Toolbar */}
      <section
        aria-label="Filter institutions"
        className="rounded-xl border border-hairline bg-surface p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search colleges, supervisors, fellowships, or topics (e.g., geopolymer, seismic, IITM, KEC)..."
              className="w-full rounded-lg border border-hairline bg-canvas/70 py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-quiet focus:border-indigo-500 focus:bg-surface focus:outline-none"
            />
          </div>

          <select
            value={domainFilter}
            onChange={(e) => setDomainFilter(e.target.value)}
            aria-label="Filter by structural research area"
            className="rounded-lg border border-hairline bg-canvas/70 px-3.5 py-2.5 text-sm text-ink focus:border-indigo-500 focus:bg-surface focus:outline-none md:w-64"
          >
            <option value="all">All Research Areas</option>
            {CANONICAL_DOMAINS.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setTrackFilter('all');
                setDomainFilter('all');
              }}
              className="rounded-lg border border-hairline bg-surface px-4 py-2.5 text-sm font-medium text-crimson hover:bg-crimson-soft whitespace-nowrap cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Institution track filters"
          >
            {TRACK_FILTERS.map((tf) => {
              const isActive = trackFilter === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTrackFilter(tf.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? tf.activeClass
                      : 'bg-surface-subtle text-ink-muted hover:bg-indigo-50 hover:text-ink'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-semibold text-ink-muted tabular-nums">
            Showing {filtered.length} of {institutes.length} institution{institutes.length === 1 ? '' : 's'}
            {city !== 'all' ? ` in ${city.charAt(0).toUpperCase() + city.slice(1)}` : ''}
          </p>
        </div>

        {/* Simple color key so users immediately recognize city stripes */}
        {city === 'all' && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-hairline pt-3 text-[11px] font-medium text-ink-muted">
            <span>City color key:</span>
            <span className="inline-flex items-center gap-1.5 text-sky-700">
              <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" aria-hidden="true" />
              Chennai
            </span>
            <span className="inline-flex items-center gap-1.5 text-teal-700">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal-500" aria-hidden="true" />
              Coimbatore
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
              Erode
            </span>
          </div>
        )}
      </section>

      {/* Institution Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-hairline bg-surface px-6 py-16 text-center shadow-xs">
          <h3 className="font-serif text-lg font-semibold text-ink mb-2">
            No matching institutions
          </h3>
          <p className="text-sm text-ink-muted mb-5">
            Try clearing your search query or switching to a broader admission track or city.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTrackFilter('all');
              setDomainFilter('all');
            }}
            className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer"
          >
            Reset Directory Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((inst) => {
            const totalPapers = inst.staff.reduce((s, f) => s + f.totalPapers, 0);
            const indexedJournals = inst.staff.reduce((s, f) => s + f.indexedJournals, 0);
            const journalPct = Math.round((indexedJournals / Math.max(1, totalPapers)) * 100);
            const abstractsCount = inst.staff.reduce((s, f) => s + f.papers.length, 0);
            const otherTotal = otherStreamsTotal(inst.otherStreams);
            const isOpen = expandedIds.has(inst.id);
            const cTheme = getCityTheme(inst.city);
            const catTheme = getCategoryTheme(inst.category);

            return (
              <article
                key={inst.id}
                className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-hairline-strong hover:shadow-md"
              >
                {/* City Color Top Bar */}
                <div aria-hidden="true" className={`h-1.5 w-full ${cTheme.topStrip}`} />

                <div className="flex flex-1 flex-col p-6">
                  {/* Kicker metadata line — unboxed typography */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-2">
                    <span className={`font-bold ${cTheme.text}`}>{inst.cityLabel}</span>
                    <span className="text-ink-quiet" aria-hidden="true">·</span>
                    <span className={`font-semibold ${catTheme.text}`}>{inst.categoryLabel}</span>
                    <span className="text-ink-quiet" aria-hidden="true">·</span>
                    <span className="text-ink-quiet">{inst.location}</span>
                  </div>

                  {/* Title & highlight */}
                  <h3 className="font-serif text-[20px] font-semibold leading-snug text-ink mb-1.5">
                    {inst.name}
                  </h3>
                  <p className="text-[13px] text-ink-muted leading-relaxed mb-4">
                    {inst.highlight}
                  </p>

                  {/* Color-coded Key Numbers */}
                  <div className="grid grid-cols-4 gap-2.5 border-y border-hairline py-3 mb-4 text-left">
                    <div>
                      <div className="text-[15px] font-bold text-indigo-700 tabular-nums">
                        {inst.staff.length}
                      </div>
                      <div className="text-[11px] font-medium text-ink-quiet">Guides</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-bold text-sky-700 tabular-nums">
                        {totalPapers.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] font-medium text-ink-quiet">Papers</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-bold text-emerald-700 tabular-nums">
                        {indexedJournals.toLocaleString('en-IN')}
                        <span className="ml-1 text-[10px] font-semibold text-emerald-600">
                          {journalPct}%
                        </span>
                      </div>
                      <div className="text-[11px] font-medium text-ink-quiet">Journals</div>
                    </div>
                    <div>
                      <div className="text-[15px] font-bold text-ink tabular-nums">
                        {formatINR(inst.semFeeFT)}
                      </div>
                      <div className="text-[11px] font-medium text-ink-quiet">Fee / sem</div>
                    </div>
                  </div>

                  {/* Fellowship Comparison — crisp emerald vs amber */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 mb-4">
                    <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/75 px-3.5 py-2.5">
                      <div className="text-[11px] font-bold text-emerald-800 mb-0.5">
                        Exam-Passed (GATE / NET / JRF)
                      </div>
                      <p className="text-xs text-slate-800 leading-relaxed">
                        {inst.examFellowship}
                      </p>
                    </div>
                    <div className="rounded-lg border border-amber-200/80 bg-amber-50/75 px-3.5 py-2.5">
                      <div className="text-[11px] font-bold text-amber-800 mb-0.5">
                        Not Exam-Passed
                      </div>
                      <p className="text-xs text-slate-800 leading-relaxed">
                        {inst.nonExamFellowship}
                      </p>
                    </div>
                  </div>

                  {/* Portal Links */}
                  <div className="space-y-1.5 mb-5">
                    {inst.portals.map((portal) => (
                      <div
                        key={portal.url}
                        className="flex items-center justify-between gap-3 rounded-lg border border-hairline/70 bg-canvas/80 px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-ink truncate">
                            {portal.label}
                          </div>
                          <div
                            className="font-mono text-[11px] text-ink-quiet truncate"
                            title={portal.url}
                          >
                            {portal.url}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={portal.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-xs font-semibold hover:underline whitespace-nowrap ${cTheme.text}`}
                          >
                            <span>Open</span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => onCopy(portal.url, portal.label)}
                            aria-label={`Copy ${portal.label} URL`}
                            className="text-xs text-ink-muted hover:text-ink cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenInstituteDossier(inst.id)}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all hover:opacity-95 whitespace-nowrap cursor-pointer tabular-nums ${cTheme.activeTab}`}
                    >
                      <span>Explore {abstractsCount} Abstracts &amp; Guides</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleExpanded(inst.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-hairline px-3.5 py-2.5 text-xs font-semibold text-ink-muted hover:bg-surface-subtle hover:text-ink whitespace-nowrap cursor-pointer"
                    >
                      <span>{isOpen ? 'Hide Preview' : 'Quick Preview'}</span>
                      {isOpen ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Expanded Inline Preview */}
                  {isOpen && (
                    <div className="mt-4 border-t border-hairline pt-4 space-y-4 animate-fade-up">
                      <div>
                        <div className="text-xs font-semibold text-ink mb-1">
                          Admission Cycle
                        </div>
                        <p className="text-xs text-ink-muted leading-relaxed">
                          {inst.cycle}
                        </p>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-ink mb-2">
                          Structural Engineering Guides ({inst.staff.length})
                        </div>
                        <div className="divide-y divide-hairline">
                          {inst.staff.map((guide) => (
                            <div
                              key={guide.id}
                              className="flex items-center justify-between gap-2 py-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-ink truncate">
                                  {guide.name}
                                </div>
                                <div className="text-[11px] text-ink-quiet truncate">
                                  {guide.subdomain} · {guide.totalPapers} papers
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenInstituteDossier(inst.id, guide.id)}
                                className={`text-xs font-semibold hover:underline whitespace-nowrap shrink-0 cursor-pointer ${cTheme.text}`}
                              >
                                View Dossier
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-ink mb-1.5 tabular-nums">
                          Other Civil Streams — Headcount Only ({otherTotal} total)
                        </div>
                        <p className="text-xs text-ink-muted leading-relaxed">
                          {OTHER_STREAM_DEFS.map(
                            (sd) => `${sd.shortLabel}: ${inst.otherStreams[sd.key]}`
                          ).join(' · ')}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
