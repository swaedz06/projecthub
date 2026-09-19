import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FolderGit2, CheckSquare, Users, User, ArrowRight, X } from 'lucide-react';
import api from '../../services/api';
import { Badge } from './Badge';

interface SearchResult {
  projects: Array<{ id: string; projectCode: string; title: string; department: string; status: string }>;
  tasks: Array<{ id: string; taskCode?: string; title: string; status: string; priority: string; projectId: string }>;
  teams: Array<{ id: string; name: string; projectId: string; project?: { projectCode: string; title: string } }>;
  students: Array<{ id: string; fullName: string; email: string; department?: string; avatarUrl?: string }>;
}

export const CommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
        setResults(res.data.results);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSelect = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };

  if (!isOpen) return null;

  const hasAnyResults = results && (
    results.projects.length > 0 ||
    results.tasks.length > 0 ||
    results.teams.length > 0 ||
    results.students.length > 0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={() => setIsOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-surface-1 border border-border rounded-xl shadow-2xl overflow-hidden z-10 animate-fade-in flex flex-col max-h-[70vh]">
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3 border-b border-border bg-surface-2/40">
          <Search className="w-5 h-5 text-indigo-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search projects, tasks, teams, or students... (Press ESC to exit)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-500 hover:text-slate-300 p-1 mr-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-surface-2 border border-border rounded">
            ESC
          </kbd>
        </div>

        {/* Results Area */}
        <div className="overflow-y-auto p-3 space-y-4">
          {loading && (
            <div className="py-8 text-center text-xs text-slate-400">
              Searching ProjectHub database...
            </div>
          )}

          {!loading && !query.trim() && (
            <div className="py-8 text-center text-xs text-slate-500">
              Type project codes (e.g. <span className="text-indigo-400 font-mono">PHX-1001</span>), task names, team titles, or student names.
            </div>
          )}

          {!loading && query.trim() && !hasAnyResults && (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching records found for "{query}".
            </div>
          )}

          {!loading && results && (
            <>
              {/* Projects */}
              {results.projects.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 font-semibold">
                    Projects
                  </div>
                  <div className="space-y-1 mt-1">
                    {results.projects.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => handleSelect(`/projects/${p.id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-surface-2 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-2.5">
                          <FolderGit2 className="w-4 h-4 text-indigo-400 shrink-0" />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-indigo-300 font-medium">
                                {p.projectCode}
                              </span>
                              <span className="text-sm text-slate-200 group-hover:text-white font-medium">
                                {p.title}
                              </span>
                            </div>
                            <span className="text-xs text-slate-500">{p.department}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="status" status={p.status as any}>
                            {p.status}
                          </Badge>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tasks */}
              {results.tasks.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 font-semibold">
                    Tasks
                  </div>
                  <div className="space-y-1 mt-1">
                    {results.tasks.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => handleSelect(`/projects/${t.projectId}?tab=tasks`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-surface-2 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div>
                            <div className="flex items-center gap-2">
                              {t.taskCode && (
                                <span className="font-mono text-xs text-slate-400">
                                  {t.taskCode}
                                </span>
                              )}
                              <span className="text-sm text-slate-200 group-hover:text-white">
                                {t.title}
                              </span>
                            </div>
                          </div>
                        </div>
                        <Badge variant="priority" priority={t.priority as any}>
                          {t.priority}
                        </Badge>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Teams */}
              {results.teams.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 font-semibold">
                    Teams
                  </div>
                  <div className="space-y-1 mt-1">
                    {results.teams.map((tm) => (
                      <button
                        key={tm.id}
                        onClick={() => handleSelect(`/projects/${tm.projectId}?tab=team`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-surface-2 transition-colors text-left group"
                      >
                        <div className="flex items-center gap-2.5">
                          <Users className="w-4 h-4 text-purple-400 shrink-0" />
                          <div>
                            <span className="text-sm text-slate-200 group-hover:text-white font-medium">
                              {tm.name}
                            </span>
                            {tm.project && (
                              <span className="text-xs text-slate-500 ml-2">
                                ({tm.project.projectCode})
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-purple-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Students */}
              {results.students.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 px-3 py-1 font-semibold">
                    Students
                  </div>
                  <div className="space-y-1 mt-1">
                    {results.students.map((s) => (
                      <div
                        key={s.id}
                        className="w-full flex items-center justify-between p-2.5 rounded-lg bg-surface-2/30 text-left"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-indigo-600/20 text-indigo-300 flex items-center justify-center text-xs font-semibold">
                            {s.fullName.charAt(0)}
                          </div>
                          <div>
                            <span className="text-sm text-slate-200 font-medium">
                              {s.fullName}
                            </span>
                            <span className="text-xs text-slate-500 ml-2">
                              {s.email}
                            </span>
                          </div>
                        </div>
                        {s.department && (
                          <span className="text-xs font-mono text-slate-400 bg-surface-2 px-2 py-0.5 rounded border border-border">
                            {s.department}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 border-t border-border bg-surface-2/20 flex items-center justify-between text-[11px] text-slate-500">
          <span>Navigate with mouse or arrow keys</span>
          <span>Shortcut: <strong className="text-slate-400">Ctrl + K</strong></span>
        </div>
      </div>
    </div>
  );
};
