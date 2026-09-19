import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Search,
  ExternalLink,
  Github,
  PlayCircle,
  Users,
  Calendar,
  Layers,
  Award,
} from 'lucide-react';
import api from '../../services/api';
import { ShowcaseProject } from '../../types';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Skeleton';
import { Modal } from '../../components/common/Modal';

export const ShowcasePage: React.FC = () => {
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedShowcase, setSelectedShowcase] = useState<ShowcaseProject | null>(null);
  const navigate = useNavigate();

  const fetchShowcase = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department !== 'ALL') params.append('department', department);
      if (category !== 'ALL') params.append('category', category);
      if (sortBy) params.append('sortBy', sortBy);

      const res = await api.get(`/showcase?${params.toString()}`);
      setShowcaseItems(res.data.showcase || []);
    } catch (err) {
      console.error('Failed to load showcase gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(fetchShowcase, 200);
    return () => clearTimeout(timer);
  }, [search, department, category, sortBy]);

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <div className="relative rounded-2xl p-8 sm:p-10 border border-border bg-gradient-to-r from-surface-1 via-surface-2 to-surface-1 overflow-hidden shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>COLLEGE INNOVATION SHOWCASE</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Digital Innovation Gallery
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Discover peer-reviewed senior capstone projects, engineering prototypes, and award-winning research created by college teams.
          </p>
        </div>

        {/* Subtle background glow */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-indigo-600/10 to-transparent pointer-events-none" />
      </div>

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-xl bg-surface-1 border border-border flex flex-col md:flex-row items-center gap-3 justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search projects, technologies, or keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface-2 text-slate-100 placeholder-slate-500 text-xs rounded-lg border border-border pl-9 pr-3 py-2 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Departments</option>
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="EEE">EEE</option>
            <option value="MECH">MECH</option>
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="ALL">All Categories</option>
            <option value="AI/ML">AI/ML</option>
            <option value="IoT">IoT</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Hardware">Hardware</option>
            <option value="Web">Web</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-surface-2 text-slate-200 text-xs rounded-lg border border-border px-3 py-2 focus:outline-none focus:border-indigo-500 font-mono"
          >
            <option value="featured">Sort: Featured First</option>
            <option value="newest">Sort: Newest</option>
            <option value="completed">Sort: Recently Completed</option>
          </select>
        </div>
      </div>

      {/* Showcase Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : showcaseItems.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-6 h-6 text-amber-400" />}
          title="No showcase entries found"
          description="Projects appear in the showcase gallery once verified and completed by student teams."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {showcaseItems.map((item) => {
            const p = item.project;
            return (
              <div
                key={item.id}
                onClick={() => setSelectedShowcase(item)}
                className="group rounded-xl bg-surface-1 border border-border hover:border-indigo-500/50 hover:shadow-card-hover transition-all overflow-hidden flex flex-col justify-between cursor-pointer"
              >
                {/* Image Overlay Banner */}
                <div className="relative h-48 bg-surface-2 overflow-hidden">
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={p.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-900/30 to-surface-2 text-indigo-400">
                      <Layers className="w-12 h-12 stroke-[1.5]" />
                    </div>
                  )}

                  {/* Gradient bottom shadow */}
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-1 via-transparent to-black/30 pointer-events-none" />

                  {/* Top badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-0.5 rounded border border-white/20">
                      {p.projectCode}
                    </span>

                    {item.featured && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-amber-300 bg-amber-950/80 backdrop-blur-md px-2 py-0.5 rounded border border-amber-500/40">
                        <Award className="w-3 h-3" />
                        <span>FEATURED</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="category">{p.department}</Badge>
                      <Badge variant="category">{p.category}</Badge>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
                      {p.title}
                    </h3>

                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>

                    {item.highlights && (
                      <p className="text-[11px] text-amber-300/90 italic line-clamp-2 bg-amber-950/20 p-2 rounded border border-amber-500/20">
                        "{item.highlights}"
                      </p>
                    )}
                  </div>

                  {/* Tech Stack Chips */}
                  <div className="pt-3 border-t border-border/50">
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {p.technologies.split(',').slice(0, 3).map((t, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-surface-2 text-indigo-300 border border-border"
                        >
                          {t.trim()}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                      <span>Led by {p.creator?.fullName || 'Student'}</span>
                      <span className="text-indigo-400 group-hover:underline flex items-center gap-1">
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Details Modal */}
      {selectedShowcase && (
        <Modal
          isOpen={!!selectedShowcase}
          onClose={() => setSelectedShowcase(null)}
          title={selectedShowcase.project.title}
          subtitle={`${selectedShowcase.project.projectCode} • ${selectedShowcase.project.department} • ${selectedShowcase.project.category}`}
          maxWidth="2xl"
        >
          <div className="space-y-4">
            {selectedShowcase.coverImage && (
              <img
                src={selectedShowcase.coverImage}
                alt={selectedShowcase.project.title}
                className="w-full h-56 object-cover rounded-xl border border-border"
              />
            )}

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1">
                Abstract
              </h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {selectedShowcase.project.description}
              </p>
            </div>

            {selectedShowcase.highlights && (
              <div className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200 leading-relaxed">
                <strong className="block text-amber-300 mb-0.5">Faculty Citation / Achievements:</strong>
                {selectedShowcase.highlights}
              </div>
            )}

            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold mb-1.5">
                Technologies
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {selectedShowcase.project.technologies.split(',').map((t, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 rounded-md text-xs font-mono bg-surface-2 text-indigo-300 border border-border"
                  >
                    {t.trim()}
                  </span>
                ))}
              </div>
            </div>

            {/* Links */}
            <div className="pt-3 border-t border-border flex flex-wrap gap-4 text-xs font-mono">
              {selectedShowcase.project.repoUrl && (
                <a
                  href={selectedShowcase.project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub Repository</span>
                </a>
              )}

              {selectedShowcase.project.demoUrl && (
                <a
                  href={selectedShowcase.project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
              )}

              {selectedShowcase.videoUrl && (
                <a
                  href={selectedShowcase.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Presentation Video</span>
                </a>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
