import React, { useState } from 'react';
import { Bookmark, Briefcase, ExternalLink, Globe, Loader2, Search } from 'lucide-react';
import type { OpportunityItem, StudentWorkspace } from '../types';

const CATEGORIES: Array<'All' | OpportunityItem['category']> = [
  'All',
  'Hackathon',
  'Coding Competition',
  'Ideathon',
  'Internship',
  'Scholarship',
  'Workshop',
  'Live Project',
];

interface OpportunitiesViewProps {
  student: StudentWorkspace;
  onSearchLiveOpportunities: (category: string, query: string) => Promise<void>;
  onToggleBookmark: (oppId: string) => void;
  isSearching: boolean;
}

export function OpportunitiesView({
  student,
  onSearchLiveOpportunities,
  onToggleBookmark,
  isSearching,
}: OpportunitiesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | OpportunityItem['category']>('All');
  const [query, setQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  const visible = student.opportunities.filter((o) => {
    if (onlyBookmarked && !o.bookmarked) return false;
    if (selectedCategory !== 'All' && o.category !== selectedCategory) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = `${o.title} ${o.organizer} ${o.summary} ${o.requiredSkills.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleLiveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSearchLiveOpportunities(selectedCategory, query);
  };

  return (
    <div className="space-y-8">
      {/* Header & Google Search Grounding Bar */}
      <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 sm:p-8 space-y-5">
        <div className="space-y-2 max-w-3xl">
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-300">
            <Briefcase className="h-4 w-4" />
            <span>Verified Opportunities Hub</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-white">
            Hackathons, Competitions, Internships &amp; Scholarships
          </h2>
          <p className="text-sm text-slate-300">
            Curated official portals plus live discovery powered by Gemini with Google Search grounding. Every listing
            links directly to its verified external source.
          </p>
        </div>

        <form onSubmit={handleLiveSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search live ${selectedCategory === 'All' ? 'opportunities' : selectedCategory.toLowerCase()} for ${student.educationStage}...`}
              className="w-full rounded-lg bg-slate-900 border border-slate-800 pl-10 pr-3.5 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 px-4 py-2 text-sm font-medium text-white whitespace-nowrap disabled:opacity-60"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Searching Verified Web...</span>
              </>
            ) : (
              <>
                <Globe className="h-4 w-4" />
                <span>Fetch Live Opportunities</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Category Filter Tabs & Saved Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#11192C] border border-slate-800/80">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                selectedCategory === cat ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          onClick={() => setOnlyBookmarked(!onlyBookmarked)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            onlyBookmarked
              ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-200'
              : 'bg-[#11192C] border-slate-800 text-slate-300 hover:text-white'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>Saved Only</span>
        </button>
      </div>

      {/* Opportunities Grid */}
      {isSearching ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-48 rounded-xl bg-[#11192C] border border-slate-800/80 animate-pulse" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl bg-[#11192C] border border-slate-800/80 p-10 text-center space-y-3">
          <h3 className="font-display text-lg font-semibold text-white">No Matching Opportunities Locally</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Click &ldquo;Fetch Live Opportunities&rdquo; above to search the web via Google Search grounding for
            active {selectedCategory === 'All' ? 'programs' : selectedCategory.toLowerCase()} matching your query.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((opp) => (
            <article
              key={opp.id}
              className="rounded-xl bg-[#11192C] border border-slate-800/80 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="text-indigo-300 font-semibold">{opp.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{opp.organizer}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-white leading-snug">{opp.title}</h3>
                  </div>

                  <button
                    onClick={() => onToggleBookmark(opp.id)}
                    className={`p-1.5 rounded-lg border transition-colors shrink-0 ${
                      opp.bookmarked
                        ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-300'
                        : 'border-slate-800 text-slate-500 hover:text-slate-200'
                    }`}
                    aria-label={opp.bookmarked ? `Remove ${opp.title} bookmark` : `Bookmark ${opp.title}`}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{opp.summary}</p>

                <div className="space-y-1.5 text-xs pt-1">
                  <div className="text-slate-400">
                    <span className="text-slate-300 font-medium">Eligibility: </span>
                    {opp.eligibility}
                  </div>
                  <div className="text-slate-400">
                    <span className="text-slate-300 font-medium">Timeline / Deadline: </span>
                    <span className="text-amber-300">{opp.deadline}</span>
                  </div>
                  {opp.requiredSkills.length > 0 && (
                    <div className="text-slate-400">
                      <span className="text-slate-300 font-medium">Skills: </span>
                      {opp.requiredSkills.join(' · ')}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 font-mono truncate">
                  {opp.sourceLabel || 'Official Portal'}
                </span>
                <a
                  href={opp.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 px-3.5 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0"
                >
                  <span>Apply / Official Link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Grounding Sources Transparency Footer */}
      {student.opportunitySources && student.opportunitySources.length > 0 && (
        <section className="rounded-xl bg-[#11192C] border border-slate-800/80 p-5 space-y-2.5">
          <div className="text-xs font-semibold text-slate-300">Verified Grounding Sources</div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            {student.opportunitySources.map((src, idx) => (
              <a
                key={`${src.uri}-${idx}`}
                href={src.uri}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-indigo-300 hover:text-indigo-200 inline-flex items-center gap-1 underline underline-offset-2"
              >
                <span className="truncate max-w-xs">{src.title}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
