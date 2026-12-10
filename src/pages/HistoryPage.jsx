import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Mic,
  Search,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { LanguageSelect } from '../components/common/LanguageSelect';
import { useTranscripts } from '../context/TranscriptContext';
import { getLanguageMeta, SUPPORTED_LANGUAGES } from '../constants/languages';
import { countWords, formatDuration, matchesDateFilter } from '../utils/storage';
import { copyTextToClipboard, downloadTranscriptAsTxt } from '../utils/exportTxt';

export function HistoryPage() {
  const { transcripts, updateTranscript, deleteTranscript } = useTranscripts();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [customDate, setCustomDate] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const [viewingItem, setViewingItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editLanguage, setEditLanguage] = useState('en-US');
  const [editError, setEditError] = useState('');
  const [deletingItem, setDeletingItem] = useState(null);

  // Support deep link ?view=<id> from Dashboard
  useEffect(() => {
    const viewId = searchParams.get('view');
    if (!viewId) return;
    const match = transcripts.find((t) => t.id === viewId);
    if (match) {
      setViewingItem(match);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams, transcripts]);

  const languageCounts = useMemo(() => {
    const counts = new Map();
    transcripts.forEach((t) => {
      if (t.language) {
        counts.set(t.language, (counts.get(t.language) || 0) + 1);
      }
    });
    return counts;
  }, [transcripts]);

  const usedLanguageCodes = useMemo(
    () => Array.from(languageCounts.keys()),
    [languageCounts]
  );

  const filteredTranscripts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return transcripts.filter((item) => {
      const matchesLang = languageFilter === 'all' || item.language === languageFilter;
      if (!matchesLang) return false;
      if (!matchesDateFilter(item.createdAt, dateFilter, customDate)) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.content.toLowerCase().includes(query) ||
        getLanguageMeta(item.language).label.toLowerCase().includes(query)
      );
    });
  }, [transcripts, searchQuery, languageFilter, dateFilter, customDate]);

  const handleCopy = async (item) => {
    const ok = await copyTextToClipboard(item.content);
    if (ok) {
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const openEditModal = (item) => {
    setViewingItem(null);
    setEditingItem(item);
    setEditTitle(item.title);
    setEditContent(item.content);
    setEditLanguage(item.language || 'en-US');
    setEditError('');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingItem) return;
    if (!editContent.trim()) {
      setEditError('Transcript text cannot be empty.');
      return;
    }
    updateTranscript(editingItem.id, {
      title: editTitle,
      content: editContent,
      language: editLanguage,
    });
    setEditingItem(null);
    setEditError('');
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    deleteTranscript(deletingItem.id);
    if (viewingItem?.id === deletingItem.id) {
      setViewingItem(null);
    }
    setDeletingItem(null);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setLanguageFilter('all');
    setDateFilter('all');
    setCustomDate('');
  };

  return (
    <AppShell
      title="Transcript History"
      subtitle="View, edit, export, and manage your saved transcriptions"
      actions={
        <Button to="/transcribe" variant="primary" size="sm">
          <Mic className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">New Transcription</span>
          <span className="sm:hidden">New</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Search & Filter Toolbar */}
        <section
          aria-label="Filter transcripts"
          className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-xs flex flex-col md:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <label htmlFor="history-search" className="sr-only">
              Search transcripts
            </label>
            <input
              id="history-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, phrase, or language..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <div className="md:w-52">
            <label htmlFor="history-lang-filter" className="sr-only">
              Filter by language
            </label>
            <select
              id="history-lang-filter"
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
            >
              <option value="all">All languages ({transcripts.length})</option>
              {usedLanguageCodes.map((code) => {
                const meta =
                  SUPPORTED_LANGUAGES.find((l) => l.code === code) || getLanguageMeta(code);
                return (
                  <option key={code} value={code}>
                    {meta.shortLabel} ({languageCounts.get(code) || 0})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="md:w-44">
            <label htmlFor="history-date-filter" className="sr-only">
              Filter by date
            </label>
            <select
              id="history-date-filter"
              value={dateFilter}
              onChange={(e) => {
                const next = e.target.value;
                setDateFilter(next);
                if (next !== 'custom') setCustomDate('');
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 cursor-pointer"
            >
              <option value="all">All dates</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="custom">Specific date</option>
            </select>
          </div>

          {dateFilter === 'custom' && (
            <div className="md:w-44">
              <label htmlFor="history-custom-date" className="sr-only">
                Select specific date
              </label>
              <input
                id="history-custom-date"
                type="date"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
              />
            </div>
          )}
        </section>

        {/* Transcripts List */}
        {transcripts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-slate-900">No saved transcripts yet</h2>
            <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
              Every transcription you stop or save in Live Transcription is stored locally here for
              quick viewing, editing, and exporting.
            </p>
            <div className="mt-6">
              <Button to="/transcribe" variant="primary" size="md">
                <Mic className="w-4 h-4" aria-hidden="true" />
                Start First Transcription
              </Button>
            </div>
          </div>
        ) : filteredTranscripts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <p className="text-base font-semibold text-slate-900">No matching transcripts found</p>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search query or adjusting the language and date filters.
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4"
              onClick={resetFilters}
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredTranscripts.map((item) => {
              const langMeta = getLanguageMeta(item.language);
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs hover:border-indigo-200 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                          {item.title}
                        </h2>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                          {langMeta.shortLabel}
                        </span>
                      </div>

                      <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {item.content}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                        <span>
                          {new Date(item.createdAt).toLocaleString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>{item.wordCount ?? countWords(item.content)} words</span>
                        {item.durationSeconds > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {formatDuration(item.durationSeconds)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="subtle"
                        size="sm"
                        onClick={() => setViewingItem(item)}
                        aria-label={`View ${item.title}`}
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEditModal(item)}
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopy(item)}
                        aria-label={`Copy ${item.title}`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => downloadTranscriptAsTxt(item)}
                        aria-label={`Download ${item.title} as TXT`}
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        TXT
                      </Button>
                      <Button
                        variant="dangerOutline"
                        size="sm"
                        onClick={() => setDeletingItem(item)}
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* View Modal */}
      <Modal
        open={Boolean(viewingItem)}
        onClose={() => setViewingItem(null)}
        title={viewingItem?.title || 'Transcript'}
        subtitle={
          viewingItem
            ? `${getLanguageMeta(viewingItem.language).label} • ${new Date(
                viewingItem.createdAt
              ).toLocaleString()} • ${viewingItem.wordCount ?? countWords(viewingItem.content)} words`
            : ''
        }
        footer={
          viewingItem && (
            <>
              <Button variant="secondary" size="sm" onClick={() => handleCopy(viewingItem)}>
                {copiedId === viewingItem.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    Copy Text
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadTranscriptAsTxt(viewingItem)}
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                Download TXT
              </Button>
              <Button variant="primary" size="sm" onClick={() => openEditModal(viewingItem)}>
                <Edit3 className="w-4 h-4" aria-hidden="true" />
                Edit Transcript
              </Button>
            </>
          )
        }
      >
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5 text-slate-800 text-base leading-relaxed whitespace-pre-wrap">
          {viewingItem?.content}
        </div>
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title="Edit Transcript"
        subtitle="Update the title, language tag, or transcript text"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setEditingItem(null)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="edit-transcript-form"
              variant="primary"
              size="sm"
              disabled={!editContent.trim()}
            >
              Save Changes
            </Button>
          </>
        }
      >
        <form id="edit-transcript-form" onSubmit={handleSaveEdit} className="space-y-4">
          {editError && (
            <p role="alert" className="text-sm font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
              {editError}
            </p>
          )}
          <div>
            <label
              htmlFor="edit-title"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Title
            </label>
            <input
              id="edit-title"
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Enter transcript title"
              className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15"
            />
          </div>

          <LanguageSelect
            id="edit-language"
            value={editLanguage}
            onChange={setEditLanguage}
            label="Language"
          />

          <div>
            <label
              htmlFor="edit-content"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5"
            >
              Transcript Text
            </label>
            <textarea
              id="edit-content"
              rows={8}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              required
              className="w-full bg-white border border-slate-200 rounded-xl p-3.5 text-sm leading-relaxed text-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 resize-y"
            />
            <p className="text-xs text-slate-400 mt-1.5">
              {countWords(editContent)} words • {editContent.length} characters
            </p>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Delete Transcript?"
        subtitle="This action removes the transcript permanently from your browser storage."
        maxWidth="max-w-md"
        footer={
          <>
            <Button variant="secondary" size="sm" onClick={() => setDeletingItem(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleConfirmDelete}>
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete Permanently
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          Are you sure you want to delete{' '}
          <strong className="text-slate-900">&ldquo;{deletingItem?.title}&rdquo;</strong>?
        </p>
      </Modal>
    </AppShell>
  );
}
