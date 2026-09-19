import React, { useState, useEffect } from 'react';
import { Sparkles, Star, Trash2, ExternalLink, Award } from 'lucide-react';
import api from '../../services/api';
import { ShowcaseProject } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { CardSkeleton } from '../../components/common/Skeleton';
import { useToast } from '../../contexts/ToastContext';

export const AdminShowcasePage: React.FC = () => {
  const [items, setItems] = useState<ShowcaseProject[]>([]);
  const [loading, setLoading] = useState(true);
  const { success, error } = useToast();

  const fetchShowcase = async () => {
    try {
      setLoading(true);
      const res = await api.get('/showcase');
      setItems(res.data.showcase || []);
    } catch (err) {
      console.error('Failed to load showcase items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShowcase();
  }, []);

  const handleToggleFeature = async (item: ShowcaseProject) => {
    try {
      const res = await api.patch(`/admin/showcase/${item.id}`, {
        featured: !item.featured,
      });
      setItems((prev) =>
        prev.map((i) => (i.id === item.id ? { ...i, featured: !i.featured } : i))
      );
      success(item.featured ? 'Project unfeatured' : 'Project featured on showcase header! 🌟');
    } catch (err: any) {
      error('Failed to update featured status');
    }
  };

  const handleRemove = async (item: ShowcaseProject) => {
    if (!window.confirm(`Remove ${item.project.title} from the public showcase gallery?`)) return;
    try {
      await api.patch(`/admin/showcase/${item.id}`, { remove: true });
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      success('Project removed from showcase');
    } catch (err: any) {
      error('Failed to remove showcase entry');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-border/40 pb-5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-400" />
          <span>Showcase Moderation</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Review published innovation gallery entries, grant Featured awards, or revoke visibility
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="w-6 h-6" />}
          title="No showcase entries"
          description="Projects will appear here once student leaders mark projects completed and submit them."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="p-5 rounded-xl bg-surface-1 border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-600 transition-all"
            >
              <div className="flex items-start gap-4">
                {item.coverImage ? (
                  <img
                    src={item.coverImage}
                    alt={item.project.title}
                    className="w-20 h-20 rounded-lg object-cover border border-border shrink-0"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-lg bg-surface-2 border border-border flex items-center justify-center text-slate-500 shrink-0">
                    <Sparkles className="w-6 h-6" />
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-indigo-300 bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/30">
                      {item.project.projectCode}
                    </span>
                    <Badge variant="category">{item.project.department}</Badge>
                    <Badge variant="category">{item.project.category}</Badge>
                    {item.featured && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-amber-300 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
                        <Award className="w-3 h-3" />
                        <span>FEATURED</span>
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-white">
                    {item.project.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-1 max-w-xl">
                    {item.project.description}
                  </p>

                  <p className="text-[11px] text-slate-500 font-mono">
                    Led by {item.project.creator?.fullName} &bull; Completed {new Date(item.project.completedAt || item.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Moderation Controls */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Button
                  size="sm"
                  variant={item.featured ? 'primary' : 'secondary'}
                  onClick={() => handleToggleFeature(item)}
                  leftIcon={<Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-current' : ''}`} />}
                >
                  {item.featured ? 'Unfeature' : 'Feature'}
                </Button>

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleRemove(item)}
                  leftIcon={<Trash2 className="w-3.5 h-3.5" />}
                >
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
