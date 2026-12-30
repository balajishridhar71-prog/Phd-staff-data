/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CalendarClock,
  FileText,
  GraduationCap,
  Wallet,
} from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { AdmissionsView } from './components/AdmissionsView';
import { AnalyticsView } from './components/AnalyticsView';
import { DirectoryView } from './components/DirectoryView';
import { FellowshipsView } from './components/FellowshipsView';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import { ResearchHubView } from './components/ResearchHubView';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';
import {
  ALL_GUIDES,
  ALL_PAPERS,
  CITY_META,
  INSTITUTES,
  copyToClipboard,
} from './data/datasets';
import { useLocalStorageSet } from './hooks/useLocalStorageSet';
import type { CityId, MainSection } from './types';
import { getCityTheme } from './utils/theme';

export default function App() {
  const [activeSection, setActiveSection] = useState<MainSection>('directory');
  const [city, setCity] = useState<CityId>('all');
  const [readingListOpen, setReadingListOpen] = useState(false);

  // Cross-view jump targets for Research Hub Dossier
  const [dossierTarget, setDossierTarget] = useState<{
    viewMode: 'library' | 'dossier';
    instituteId: string | 'all';
    guideId: string | null;
  }>({ viewMode: 'library', instituteId: 'all', guideId: null });

  const {
    items: bookmarkedIds,
    toggle: toggleBookmarkId,
    clear: clearBookmarks,
  } = useLocalStorageSet<string>('tn_phd_saved_abstracts_v1');

  const {
    items: checkedDocs,
    toggle: toggleChecklistItem,
    clear: resetChecklist,
  } = useLocalStorageSet<number>('tn_phd_doc_checklist_v1');

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleCopy = useCallback(
    (text: string, label: string) => {
      copyToClipboard(text).then((ok) => {
        if (ok) showToast(`Copied ${label}`);
        else showToast(`Ready to copy ${label}`);
      });
    },
    [showToast]
  );

  const handleToggleBookmark = useCallback(
    (uid: string) => {
      const wasSaved = bookmarkedIds.has(uid);
      toggleBookmarkId(uid);
      showToast(wasSaved ? 'Removed from Reading List' : 'Saved to Reading List');
    },
    [bookmarkedIds, toggleBookmarkId, showToast]
  );

  const handleOpenDossier = useCallback(
    (instituteId: string, guideId?: string) => {
      const targetInst = INSTITUTES.find((i) => i.id === instituteId);
      if (targetInst && city !== 'all' && targetInst.city !== city) {
        setCity(targetInst.city);
      }
      setDossierTarget({
        viewMode: 'dossier',
        instituteId,
        guideId: guideId || null,
      });
      setActiveSection('research');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [city]
  );

  const handleResetInitialTarget = useCallback(() => {
    setDossierTarget({ viewMode: 'library', instituteId: 'all', guideId: null });
  }, []);

  // Scoped datasets based on selected City
  const scopedInstitutes = useMemo(
    () => (city === 'all' ? INSTITUTES : INSTITUTES.filter((i) => i.city === city)),
    [city]
  );

  const scopedGuides = useMemo(
    () => (city === 'all' ? ALL_GUIDES : ALL_GUIDES.filter((g) => g.city === city)),
    [city]
  );

  const scopedPapers = useMemo(
    () => (city === 'all' ? ALL_PAPERS : ALL_PAPERS.filter((p) => p.city === city)),
    [city]
  );

  const totalPublications = useMemo(
    () => scopedGuides.reduce((s, g) => s + g.totalPapers, 0),
    [scopedGuides]
  );

  const totalIndexedJournals = useMemo(
    () => scopedGuides.reduce((s, g) => s + g.indexedJournals, 0),
    [scopedGuides]
  );

  const indexedRatio = Math.round(
    (totalIndexedJournals / Math.max(1, totalPublications)) * 100
  );

  const savedPapers = useMemo(
    () => ALL_PAPERS.filter((p) => bookmarkedIds.has(p.uid)),
    [bookmarkedIds]
  );

  const cityTheme = getCityTheme(city);

  const activeCityLabel =
    city === 'all'
      ? 'Chennai, Coimbatore & Erode'
      : city.charAt(0).toUpperCase() + city.slice(1);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <TopBar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        savedCount={bookmarkedIds.size}
        onOpenReadingList={() => setReadingListOpen(true)}
      />

      {/* Vibrant Editorial Hero & City Scope Switcher */}
      <section
        className={`relative overflow-hidden bg-gradient-to-br ${cityTheme.gradient} text-white transition-colors duration-300`}
      >
        <div
          aria-hidden="true"
          className="hero-blueprint-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 bottom-0 h-60 w-60 rounded-full bg-amber-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 pt-9 pb-14 sm:px-6 lg:px-8 lg:pt-11 lg:pb-16">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-white/80 mb-2">
                Civil &amp; Structural Engineering · 2026–2027 Admission Cycle · {activeCityLabel}
              </p>
              <h1 className="font-serif text-[clamp(2rem,3.6vw,2.85rem)] font-semibold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                Tamil Nadu Ph.D. Research &amp; Admission Hub
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-white/85">
                Pick a city below to filter every verified college portal, Structural Engineering guide, structured paper abstract, stipend calculator, and deadline in one clear, color-coded workspace.
              </p>
            </div>

            {/* Interactive City Scope Switcher */}
            <div
              className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-white/12 p-1.5 backdrop-blur-sm self-start lg:self-end"
              role="tablist"
              aria-label="Filter entire workspace by city"
            >
              {CITY_META.map((cm) => {
                const isActive = city === cm.id;
                const dotColor =
                  cm.id === 'chennai'
                    ? 'bg-sky-300'
                    : cm.id === 'coimbatore'
                      ? 'bg-teal-300'
                      : cm.id === 'erode'
                        ? 'bg-amber-300'
                        : 'bg-indigo-200';
                return (
                  <button
                    key={cm.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCity(cm.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-white text-slate-900 shadow-md'
                        : 'text-white/90 hover:bg-white/15 hover:text-white'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${isActive ? getCityTheme(cm.id).barBg : dotColor}`}
                    />
                    <span>
                      {cm.label} ({cm.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping 4-Column Interactive KPI Cards */}
      <div className="relative z-10 mx-auto -mt-8 max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div
          key={city}
          className="grid grid-cols-2 gap-3.5 lg:grid-cols-4 animate-fade-up"
        >
          <button
            type="button"
            onClick={() => setActiveSection('directory')}
            className="group rounded-xl border border-hairline bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <ArrowRight className="h-4 w-4 text-ink-quiet transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" aria-hidden="true" />
            </div>
            <div className="font-serif text-2xl font-bold text-ink tabular-nums">
              {scopedInstitutes.length}
            </div>
            <div className="text-xs font-medium text-ink-muted">Verified Institutions</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setDossierTarget({
                viewMode: 'dossier',
                instituteId: scopedInstitutes[0]?.id || 'all',
                guideId: null,
              });
              setActiveSection('research');
            }}
            className="group rounded-xl border border-hairline bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-600 transition-colors group-hover:bg-sky-600 group-hover:text-white">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
              </div>
              <ArrowRight className="h-4 w-4 text-ink-quiet transition-transform group-hover:translate-x-0.5 group-hover:text-sky-600" aria-hidden="true" />
            </div>
            <div className="font-serif text-2xl font-bold text-ink tabular-nums">
              {scopedGuides.length}
            </div>
            <div className="text-xs font-medium text-ink-muted">Structural Ph.D. Guides</div>
          </button>

          <button
            type="button"
            onClick={() => {
              setDossierTarget({ viewMode: 'library', instituteId: 'all', guideId: null });
              setActiveSection('research');
            }}
            className="group rounded-xl border border-hairline bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                <FileText className="h-4 w-4" aria-hidden="true" />
              </div>
              <ArrowRight className="h-4 w-4 text-ink-quiet transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" aria-hidden="true" />
            </div>
            <div className="font-serif text-2xl font-bold text-ink tabular-nums">
              {scopedPapers.length}
            </div>
            <div className="text-xs font-medium text-ink-muted">Structured Paper Abstracts</div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('analytics')}
            className="group rounded-xl border border-hairline bg-surface p-4 text-left shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                <Award className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 tabular-nums">
                {indexedRatio}% indexed
              </span>
            </div>
            <div className="font-serif text-2xl font-bold text-emerald-700 tabular-nums">
              {totalIndexedJournals.toLocaleString('en-IN')}
              <span className="ml-1.5 font-sans text-xs font-normal text-ink-quiet">
                of {totalPublications.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-xs font-medium text-ink-muted">Indexed Journals (SCI / Scopus)</div>
          </button>
        </div>

        {/* Simple Color-Coded Quick Navigation Guide Strip */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => {
              setDossierTarget({ viewMode: 'library', instituteId: 'all', guideId: null });
              setActiveSection('research');
            }}
            className="flex items-center gap-3 rounded-xl border border-sky-200/80 bg-sky-50/70 px-4 py-3 text-left transition-all hover:bg-sky-50 hover:border-sky-300 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 shrink-0 text-sky-700" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-sky-900">Read Color-Coded Abstracts</div>
              <div className="text-[11px] text-sky-700 truncate">Objective, method, findings &amp; takeaways</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('fellowships')}
            className="flex items-center gap-3 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-left transition-all hover:bg-emerald-50 hover:border-emerald-300 cursor-pointer"
          >
            <Wallet className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-900">Compare Stipends vs. Fees</div>
              <div className="text-[11px] text-emerald-700 truncate">Interactive 3–4 year net balance calculator</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('admissions')}
            className="flex items-center gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-left transition-all hover:bg-amber-50 hover:border-amber-300 cursor-pointer"
          >
            <CalendarClock className="h-4 w-4 shrink-0 text-amber-800" aria-hidden="true" />
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-900">Deadlines &amp; Document Checklist</div>
              <div className="text-[11px] text-amber-800 truncate tabular-nums">
                {checkedDocs.size} of 10 documents ready
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main
        key={`${activeSection}-${city}`}
        className="mx-auto max-w-[1280px] px-5 py-9 sm:px-6 lg:px-8 animate-fade-up"
      >
        {activeSection === 'directory' && (
          <DirectoryView
            city={city}
            institutes={scopedInstitutes}
            onCopy={handleCopy}
            onOpenInstituteDossier={handleOpenDossier}
          />
        )}

        {activeSection === 'research' && (
          <ResearchHubView
            city={city}
            institutes={scopedInstitutes}
            guides={scopedGuides}
            papers={scopedPapers}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onCopy={handleCopy}
            initialViewMode={dossierTarget.viewMode}
            initialInstituteId={dossierTarget.instituteId}
            initialGuideId={dossierTarget.guideId}
            onResetInitialTarget={handleResetInitialTarget}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsView
            city={city}
            institutes={scopedInstitutes}
            guides={scopedGuides}
            papers={scopedPapers}
            onOpenDossier={(instId, guideId) => handleOpenDossier(instId, guideId)}
          />
        )}

        {activeSection === 'fellowships' && (
          <FellowshipsView city={city} institutes={scopedInstitutes} />
        )}

        {activeSection === 'admissions' && (
          <AdmissionsView
            city={city}
            institutes={scopedInstitutes}
            checkedIndices={checkedDocs}
            onToggleCheck={toggleChecklistItem}
            onResetChecklist={() => {
              resetChecklist();
              showToast('Document checklist reset');
            }}
          />
        )}
      </main>

      <footer className="border-t border-hairline bg-surface">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-sky-500/40 via-teal-500/40 to-amber-500/40"
        />
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-3 px-5 py-6 text-xs text-ink-quiet sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            <span>
              Tamil Nadu Civil Engineering Ph.D. Hub · Chennai, Coimbatore &amp; Erode (2026–2027)
            </span>
          </div>
          <p>
            Verify live supervisor vacancies and closing dates on official university portals before applying.
          </p>
        </div>
      </footer>

      <ReadingListDrawer
        open={readingListOpen}
        onClose={() => setReadingListOpen(false)}
        papers={savedPapers}
        onRemove={handleToggleBookmark}
        onClearAll={() => {
          clearBookmarks();
          showToast('Reading List cleared');
        }}
        onCopy={handleCopy}
        onOpenDossier={(instId, guideId) => handleOpenDossier(instId, guideId)}
      />

      <Toast message={toastMsg} />
    </div>
  );
}
