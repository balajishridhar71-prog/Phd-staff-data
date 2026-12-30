import { ArrowUpRight, Copy, Download, Trash2, X } from 'lucide-react';
import { formatPaperCitation } from '../data/datasets';
import type { FlatPaper } from '../types';
import { getCityTheme } from '../utils/theme';

interface ReadingListDrawerProps {
  open: boolean;
  onClose: () => void;
  papers: FlatPaper[];
  onRemove: (uid: string) => void;
  onClearAll: () => void;
  onCopy: (text: string, label: string) => void;
  onOpenDossier: (instituteId: string, guideId: string) => void;
}

export function ReadingListDrawer({
  open,
  onClose,
  papers,
  onRemove,
  onClearAll,
  onCopy,
  onOpenDossier,
}: ReadingListDrawerProps) {
  if (!open) return null;

  const handleExportCopy = () => {
    if (papers.length === 0) return;
    const text = papers
      .map((p, i) => `[${i + 1}] ${formatPaperCitation(p)}`)
      .join('\n\n---\n\n');
    onCopy(text, `${papers.length} saved abstract${papers.length === 1 ? '' : 's'}`);
  };

  const handleDownloadTxt = () => {
    if (papers.length === 0) return;
    const text = papers
      .map((p, i) => `[${i + 1}] ${formatPaperCitation(p)}`)
      .join('\n\n========================================\n\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tn-civil-phd-reading-list.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Reading List"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl border-l border-hairline"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-sky-500 via-teal-500 to-amber-500"
        />
        <div className="flex items-center justify-between border-b border-hairline px-6 py-4 bg-gradient-to-r from-indigo-50/60 to-surface">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">
              Reading List
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {papers.length} saved {papers.length === 1 ? 'abstract' : 'abstracts'} · Stored locally in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Reading List"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-muted hover:bg-surface-subtle hover:text-ink cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {papers.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-canvas px-6 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white hover:bg-accent-hover cursor-pointer whitespace-nowrap"
              >
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy Literature Review</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink hover:bg-surface-subtle cursor-pointer whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download .txt</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-crimson hover:underline cursor-pointer"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {papers.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-16">
              <h3 className="font-serif text-lg font-semibold text-ink mb-2">
                No abstracts saved yet
              </h3>
              <p className="max-w-sm text-sm text-ink-muted leading-relaxed">
                Use the Save button on any paper inside the Research Hub to build a literature review shortlist you can copy or export anytime.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-hairline">
              {papers.map((paper) => {
                const cTheme = getCityTheme(paper.city);
                return (
                <article key={paper.uid} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-center gap-2 text-xs text-ink-quiet mb-1.5">
                    <span className={`font-semibold ${cTheme.text}`}>{paper.cityLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.instituteShort}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{paper.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{paper.indexing}</span>
                  </div>
                  <h3 className="font-serif text-[15px] font-semibold leading-snug text-ink mb-1">
                    {paper.title}
                  </h3>
                  <p className="text-xs text-ink-muted mb-3">
                    {paper.guideName} · <span className="italic">{paper.venue}</span>
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onOpenDossier(paper.instituteId, paper.guideId);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline cursor-pointer"
                    >
                      <span>Open Guide Dossier</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onCopy(formatPaperCitation(paper), 'citation & abstract')}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <Copy className="h-3 w-3" aria-hidden="true" />
                      <span>Copy</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(paper.uid)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-ink-quiet hover:text-crimson cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Remove</span>
                    </button>
                  </div>
                </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
