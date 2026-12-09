import { useEffect, useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useRestoreScrollPosition, type Router } from '@/lib/router';
import type { Komika } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { KomikaCard } from '@/components/cards/KomikaCard';
import { PageHeader } from '@/components/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { normalizeSpecialties } from '@/lib/format';

export function KomikaPage({ router }: { router: Router }) {
  const [loading, setLoading] = useState(true);
  const [komika, setKomika] = useState<Komika[]>([]);
  const [randomOrder, setRandomOrder] = useState<string[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('komika').select('id, full_name, stage_name, slug, photo, photo_card, bio, instagram_url, tiktok_url, youtube_url, specialties, status, published, created_at, updated_at').eq('published', true).eq('status', 'active');
      const komikaList = (data as Komika[]) ?? [];
      const shuffled = [...komikaList];
      for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
      }

      setKomika(komikaList);
      setRandomOrder(shuffled.map(({ id }) => id));
      setLoading(false);
    })();
  }, []);

  useRestoreScrollPosition(router, !loading);

  const filtered = useMemo(() => {
    const randomRank = new Map(randomOrder.map((id, index) => [id, index]));
    const normalizedSearch = search.trim().toLocaleLowerCase('id');
    return [...komika]
      .sort((a, b) => (randomRank.get(a.id) ?? 0) - (randomRank.get(b.id) ?? 0))
      .filter((k) => {
        const specialties = normalizeSpecialties(k.specialties);
        return !normalizedSearch
          || k.stage_name.toLocaleLowerCase('id').includes(normalizedSearch)
          || specialties.some((specialty) => specialty.toLocaleLowerCase('id').includes(normalizedSearch));
      });
  }, [komika, randomOrder, search]);

  return (
    <div className="animate-fade-in">
      <PageHeader router={router} title="Komika" subtitle="Kenali komika dan talent Standupindo Serang." />

      <div className="container-app py-8 space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari komika..." className="input-field !pl-11" aria-label="Cari komika" />
        </div>

        {loading ? (
          <div aria-hidden="true" className="grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div key={index} className="relative aspect-[3/5] min-w-0 animate-pulse overflow-hidden rounded-[22px] border-[3px] border-blue-600/70 bg-slate-900 shadow-[0_0_12px_rgba(235,37,57,0.28),0_10px_22px_rgba(175,30,44,0.2)] ring-1 ring-blue-500/60">
                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.04] via-transparent to-black/60" />
                <div className="absolute inset-x-0 bottom-0 space-y-3 p-3 sm:p-4">
                  <div className="h-5 w-3/4 rounded bg-white/20" />
                  <div className="h-3 w-1/2 rounded bg-white/15" />
                  <div className="h-8 border-t border-white/15 pt-2">
                    <div className="h-3 w-2/3 rounded bg-white/15" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState title="Belum ada komika yang ditemukan." />
        ) : (
          <div className="komika-grid-appear grid gap-5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((k) => (
              <div key={k.id}>
                <KomikaCard komika={k} router={router} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
