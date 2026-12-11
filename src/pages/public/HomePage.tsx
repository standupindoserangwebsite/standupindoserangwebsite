import { cloneElement, isValidElement, useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { Mic, CalendarDays, ArrowRight, Sparkles, Handshake, Drama } from 'lucide-react';
import { useRestoreScrollPosition, type Router } from '@/lib/router';
import type { OpenMic, EventItem, Komika, EventTicket, PublicPartnerLogo } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { useSiteSettings } from '@/lib/useSiteSettings';
import { OpenMicCard } from '@/components/cards/OpenMicCard';
import { EventCard } from '@/components/cards/EventCard';
import { KomikaCard } from '@/components/cards/KomikaCard';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { LoadingSkeleton } from '@/components/ui/LoadingSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { EmptyOpenMicState } from '@/components/ui/EmptyOpenMicState';
import { EmptyEventState } from '@/components/ui/EmptyEventState';
import { PartnerMarqueeCollection } from '@/components/ui/PartnerMarquee';
import { getEventStatus, getOpenMicNumbers, getOpenMicStatus } from '@/lib/format';
import { CcsScheduleHighlights } from '@/components/CcsScheduleHighlights';
import { HomeOpenMicRanking } from '@/components/HomeOpenMicRanking';

interface Props {
  router: Router;
}

type HomeOpenMic = Pick<OpenMic, 'id' | 'title' | 'slug' | 'poster' | 'date' | 'time' | 'venue' | 'location' | 'maps_url' | 'capacity' | 'status' | 'registration_status'>;
type NumberedOpenMic = Pick<OpenMic, 'id' | 'date' | 'created_at' | 'status' | 'time' | 'slug'>;
type HomeEvent = Pick<EventItem, 'id' | 'title' | 'slug' | 'poster' | 'date' | 'time' | 'venue' | 'location' | 'maps_url' | 'description' | 'status' | 'ticket_sales_mode'>;
type HomeKomika = Pick<Komika, 'id' | 'stage_name' | 'slug' | 'photo' | 'photo_card' | 'instagram_url' | 'tiktok_url' | 'youtube_url' | 'specialties'>;
type HomePartner = PublicPartnerLogo;
type CarouselChildProps = { className?: string; 'data-carousel-highlight'?: string; 'aria-hidden'?: boolean; tabIndex?: number };

function HomeSectionHeader({ eyebrow, title, subtitle, icon, iconLabel, onViewAll }: { eyebrow: string; title: string; subtitle: string; icon: ReactNode; iconLabel: string; onViewAll: () => void }) {
  return (
    <div className="home-section-header flex min-h-[5.5rem] items-center justify-between gap-3 sm:min-h-[6rem] sm:gap-4">
      <div className="min-w-0 flex-1">
        <p className="mb-1.5 flex items-center gap-2 text-[9px] font-extrabold uppercase tracking-[0.18em] text-red-200 sm:text-[10px]">
          {eyebrow}
          <span className="h-[3px] w-5 rounded-full bg-[#ff737b]" aria-hidden="true" />
        </p>
        <h2 className="text-[clamp(1.25rem,6.2vw,1.85rem)] font-black leading-[1.08] tracking-[-0.04em] text-white sm:text-3xl">
          {title}<span className="text-[#ff737b]" aria-hidden="true">.</span>
        </h2>
        <p className="mt-1 text-xs font-medium leading-snug text-white/80 sm:mt-1.5 sm:text-sm">{subtitle}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onViewAll}
          aria-label={iconLabel}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D62828] text-white shadow-[0_8px_18px_rgba(214,40,40,0.2)] transition hover:bg-[#b91c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D62828] focus-visible:ring-offset-2 sm:h-12 sm:w-12"
        >
          {icon}
        </button>
        <button
          type="button"
          onClick={onViewAll}
          className="hidden min-h-10 items-center gap-1 rounded-lg px-2 text-sm font-bold text-white/90 transition hover:gap-2 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:inline-flex"
        >
          Lihat semua <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function AutoSlideRow({ children, className, intervalMs = 5000, highlightActive = false, highlightTone = 'blue', lightLeakSlot, activeLightLeakSlot, loopForward = false }: { children: ReactNode[]; className: string; intervalMs?: number; highlightActive?: boolean; highlightTone?: 'blue' | 'amber'; lightLeakSlot?: 'open-mic' | 'event' | 'komika'; activeLightLeakSlot?: 'open-mic' | 'event' | 'komika' | 'event-cta' | null; loopForward?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(0);
  const pausedRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapResetHandlerRef = useRef<(() => void) | null>(null);
  const wrapResetTimerRef = useRef<number | null>(null);
  const hasLoopClone = loopForward && isValidElement(children[0]);

  useEffect(() => {
    activeIndexRef.current = 0;
    setActiveIndex(0);
    if (wrapResetTimerRef.current !== null) window.clearTimeout(wrapResetTimerRef.current);
    wrapResetTimerRef.current = null;
    wrapResetHandlerRef.current = null;
  }, [children.length]);

  useEffect(() => {
    if (!hasLoopClone) return;
    const clone = rowRef.current?.children[children.length] as HTMLElement | undefined;
    if (clone) clone.inert = true;
  }, [children.length, hasLoopClone]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || children.length < 2 || window.matchMedia('(min-width: 1024px)').matches) return;
    const timer = window.setInterval(() => {
      if (pausedRef.current) return;
      const wrapping = hasLoopClone && activeIndexRef.current === children.length - 1;
      const nextIndex = (activeIndexRef.current + 1) % children.length;
      activeIndexRef.current = nextIndex;
      const targetIndex = wrapping ? children.length : nextIndex;
      const nextItem = row.children[targetIndex] as HTMLElement | undefined;
      if (!nextItem) return;
      if (highlightActive) setActiveIndex(targetIndex);
      const rowStyle = window.getComputedStyle(row);
      const scrollPaddingLeft = Number.parseFloat(rowStyle.scrollPaddingLeft);
      const paddingLeft = Number.parseFloat(rowStyle.paddingLeft);
      const scrollInset = Number.isNaN(scrollPaddingLeft) ? (Number.isNaN(paddingLeft) ? 0 : paddingLeft) : scrollPaddingLeft;
      const itemOffset = nextItem.getBoundingClientRect().left - row.getBoundingClientRect().left;
      row.scrollTo({ left: row.scrollLeft + itemOffset - scrollInset, behavior: 'smooth' });

      if (wrapping) {
        const resetToFirstItem = () => {
          row.removeEventListener('scrollend', resetToFirstItem);
          if (wrapResetHandlerRef.current !== resetToFirstItem) return;
          if (wrapResetTimerRef.current !== null) window.clearTimeout(wrapResetTimerRef.current);
          wrapResetHandlerRef.current = null;
          wrapResetTimerRef.current = null;
          row.scrollLeft = 0;
          if (highlightActive) setActiveIndex(0);
        };
        wrapResetHandlerRef.current = resetToFirstItem;
        row.addEventListener('scrollend', resetToFirstItem, { once: true });
        wrapResetTimerRef.current = window.setTimeout(resetToFirstItem, 1000);
      }
    }, intervalMs);
    return () => {
      window.clearInterval(timer);
      if (wrapResetHandlerRef.current) row.removeEventListener('scrollend', wrapResetHandlerRef.current);
      if (wrapResetTimerRef.current !== null) window.clearTimeout(wrapResetTimerRef.current);
      wrapResetHandlerRef.current = null;
      wrapResetTimerRef.current = null;
    };
  }, [children.length, hasLoopClone, highlightActive, intervalMs]);

  const loopChildren = hasLoopClone && isValidElement(children[0])
    ? [...children, cloneElement(children[0] as ReactElement<CarouselChildProps>, { key: 'auto-slide-loop-clone', 'aria-hidden': true, tabIndex: -1 })]
    : children;

  return (
    <div ref={rowRef} data-light-leak-active={lightLeakSlot && lightLeakSlot === activeLightLeakSlot ? 'true' : undefined} onMouseEnter={() => { pausedRef.current = true; }} onMouseLeave={() => { pausedRef.current = false; }} onTouchStart={() => { pausedRef.current = true; }} onTouchEnd={() => { pausedRef.current = false; }} className={className}>
      {loopChildren.map((child, index) => {
        if (!isValidElement(child)) return child;
        const carouselChild = child as ReactElement<CarouselChildProps>;
        const isLoopClone = hasLoopClone && index === children.length;
        const activeHighlight = highlightActive && index === activeIndex;
        return cloneElement(carouselChild, {
          className: `${carouselChild.props.className ?? ''} ${isLoopClone ? 'lg:hidden' : ''} ${activeHighlight ? 'relative z-10' : ''}`,
          'data-carousel-highlight': activeHighlight ? highlightTone : undefined,
        });
      })}
    </div>
  );
}

function shuffleItems<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function carouselEndPadding(itemCount: number): string {
  return itemCount > 1
    ? 'pr-[max(1rem,calc(100%_-_260px_+_1rem))] sm:pr-[max(1rem,calc(100%_-_300px_+_1rem))]'
    : 'pr-4';
}

export function HomePage({ router }: Props) {
  const { settings } = useSiteSettings();
  const [loading, setLoading] = useState(true);
  const revealRootRef = useRef<HTMLDivElement>(null);
  const [activeLightLeakSlot, setActiveLightLeakSlot] = useState<'open-mic' | 'event' | 'komika' | 'event-cta' | null>(null);
  const [mics, setMics] = useState<HomeOpenMic[]>([]);
  const [numberedOpenMics, setNumberedOpenMics] = useState<NumberedOpenMic[]>([]);
  const [events, setEvents] = useState<HomeEvent[]>([]);
  const [latestCompletedEvent, setLatestCompletedEvent] = useState<Pick<EventItem, 'slug' | 'status' | 'date'> | null>(null);
  const [komika, setKomika] = useState<HomeKomika[]>([]);
  const [publishedRecap, setPublishedRecap] = useState<{ year: number } | null>(null);
  const [partnersByCategory, setPartnersByCategory] = useState<Record<'sponsor' | 'support' | 'media_partner', HomePartner[]>>({ sponsor: [], support: [], media_partner: [] });
  const [ticketPrices, setTicketPrices] = useState<Record<string, number>>({});
  const [confirmedCounts, setConfirmedCounts] = useState<Record<string, number>>({});
  const openMicNumbers = useMemo(() => getOpenMicNumbers(numberedOpenMics), [numberedOpenMics]);
  const latestCompletedMic = useMemo(() => numberedOpenMics
    .filter((mic) => getOpenMicStatus(mic.status, mic.date) === 'completed')
    .sort((first, second) => second.date.localeCompare(first.date)
      || (second.time ?? '').localeCompare(first.time ?? '')
      || (second.created_at ?? '').localeCompare(first.created_at ?? '')
      || second.id.localeCompare(first.id))[0], [numberedOpenMics]);
  useRestoreScrollPosition(router, !loading);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const slots = ['open-mic', 'event', 'komika', 'event-cta'] as const;
    let slotIndex = 0;
    let interval: number | null = null;
    const startTimer = window.setTimeout(() => {
      setActiveLightLeakSlot(slots[slotIndex]);
      interval = window.setInterval(() => {
        slotIndex = (slotIndex + 1) % slots.length;
        setActiveLightLeakSlot(slots[slotIndex]);
      }, 8000);
    }, 1500);
    return () => {
      window.clearTimeout(startTimer);
      if (interval !== null) window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const root = revealRootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-home-reveal]'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !('IntersectionObserver' in window)) {
      targets.forEach((target) => target.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [loading]);

  useEffect(() => {
    (async () => {
      const today = new Date().toISOString().slice(0, 10);
      const [{ data: micData }, { data: allMicData }, { data: eventData }, { data: latestCompletedEventData }, { data: komikaData }, { data: ticketData }, { data: partnerData, error: partnerError }, { data: recapData }] = await Promise.all([
        supabase.from('open_mics').select('id, title, slug, poster, date, time, venue, location, maps_url, capacity, status, registration_status').eq('published', true).eq('status', 'upcoming').gte('date', today).order('date', { ascending: true }),
        supabase.from('open_mics').select('id, date, created_at, status, time, slug').eq('published', true),
        supabase.from('events').select('id, title, slug, poster, date, time, venue, location, maps_url, description, status, ticket_sales_mode').eq('published', true).eq('status', 'upcoming').gte('date', today).order('date', { ascending: true }).limit(5),
        supabase.from('events').select('slug, status, date').eq('published', true).or(`status.eq.completed,and(status.eq.upcoming,date.lte.${today})`).order('date', { ascending: false }).order('time', { ascending: false }).order('created_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('komika').select('id, stage_name, slug, photo, photo_card, instagram_url, tiktok_url, youtube_url, specialties').eq('published', true).eq('status', 'active'),
        supabase.from('event_tickets').select('event_id, price').eq('status', 'active').eq('available_public', true).order('price', { ascending: true }),
        supabase.from('partner_page_public').select('id, name, logo_url, category, sort_order').order('sort_order', { ascending: true }).order('name', { ascending: true }),
        supabase.from('annual_recaps').select('year').eq('published', true).order('year', { ascending: false }).limit(1).maybeSingle(),
      ]);

      const micsList = (micData as HomeOpenMic[] | null) ?? [];
      const eventsList = (eventData as HomeEvent[] | null) ?? [];
      const komikaList = (komikaData as HomeKomika[] | null) ?? [];
      const prices: Record<string, number> = {};

      (ticketData as EventTicket[] | null)?.forEach((ticket) => {
        const current = prices[ticket.event_id];
        if (current === undefined || ticket.price < current) {
          prices[ticket.event_id] = ticket.price;
        }
      });

      const randomKomika = shuffleItems(komikaList);

      const groupedPartners: Record<'sponsor' | 'support' | 'media_partner', HomePartner[]> = { sponsor: [], support: [], media_partner: [] };
      if (partnerError) {
        console.error('Gagal memuat partner Home.', partnerError);
      } else {
        (partnerData as HomePartner[] | null)?.forEach((partner) => {
          groupedPartners[partner.category].push(partner);
        });
      }

      setMics(micsList);
      setNumberedOpenMics((allMicData as NumberedOpenMic[] | null) ?? []);
      setEvents(eventsList);
      const completedEvent = (latestCompletedEventData as Pick<EventItem, 'slug' | 'status' | 'date'> | null) ?? null;
      setLatestCompletedEvent(completedEvent && getEventStatus(completedEvent.status, completedEvent.date) === 'completed' ? completedEvent : null);
      setKomika(randomKomika);
      setPartnersByCategory(groupedPartners);
      setTicketPrices(prices);
      setPublishedRecap((recapData as { year: number } | null) ?? null);

      if (micsList.length > 0) {
        const ids = micsList.map((m) => m.id);
        const { data: regs } = await supabase
          .from('open_mic_registrations')
          .select('open_mic_id')
          .in('open_mic_id', ids)
          .eq('status', 'confirmed')
          .neq('attendance_status', 'absent');
        const counts: Record<string, number> = {};
        (regs ?? []).forEach((r: { open_mic_id: string }) => {
          counts[r.open_mic_id] = (counts[r.open_mic_id] ?? 0) + 1;
        });
        setConfirmedCounts(counts);
      }

      setLoading(false);
    })();
  }, []);

  return (
    <div ref={revealRootRef} className="animate-fade-in">
      {/* HERO */}
      <section className="hero-flag relative overflow-hidden text-white">
        <div className="hero-flag-glow hero-flag-glow-one" aria-hidden="true" />
        <div className="hero-flag-glow hero-flag-glow-two" aria-hidden="true" />
        <div className="hero-flag-wave hero-flag-wave-one" aria-hidden="true" />
        <div className="hero-flag-wave hero-flag-wave-two" aria-hidden="true" />
        <img src={settings.logo_url ?? '/assets/images/Standupindo%20Serang%20Logo.png'} alt="" aria-hidden="true" width={640} height={859} fetchPriority="high" className="hero-watermark" />

        <div className="container-app relative z-10 py-7 sm:py-10 lg:py-16">
          <div className="max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1.5 text-[11px] font-semibold ring-1 ring-white/20 backdrop-blur-sm sm:text-xs">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FFC72C] text-[#6B1F2A]">
                <Sparkles className="h-3 w-3" />
              </span>
              Standupindo Serang · Kota Serang, Banten
            </div>
            <h1 className="mt-4 max-w-3xl text-[2.2rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-white sm:mt-5 sm:text-4xl lg:text-[4rem]">
              {settings.home_hero_title?.trim() || 'Serang dengan Tawa'}
            </h1>
            <p className="mt-4 max-w-2xl text-[13px] font-semibold leading-6 text-[#FFF0C2] sm:mt-5 sm:text-base sm:leading-7 lg:text-lg lg:leading-8">
              {settings.home_hero_description?.trim() || 'Orang-orang yang percaya bahwa komedi bisa menjadi ruang untuk berkarya, belajar, dan saling terhubung.'}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row">
              <button onClick={() => router.navigate('/open-mic')} className="home-open-mic-cta inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-[#6B1F2A] shadow-[0_12px_24px_rgba(107,31,42,0.22)] transition-all hover:scale-[1.02] hover:shadow-[0_16px_28px_rgba(107,31,42,0.28)] active:scale-95">
                <span className="relative z-10 inline-flex items-center gap-2">
                  <Mic aria-hidden="true" className="home-hero-cta-icon home-hero-cta-icon-mic h-5 w-5 sm:h-[1.375rem] sm:w-[1.375rem]" /> Temukan Open Mic
                </span>
              </button>
              <button onClick={() => router.navigate('/event')} data-event-light-leak-active={activeLightLeakSlot === 'event-cta' ? 'true' : undefined} className="home-event-cta-light-leak inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-white/8 px-6 py-3.5 text-sm font-bold text-white backdrop-blur transition-all hover:bg-white/15 active:scale-95">
                <span className="relative z-10 inline-flex items-center gap-2">
                  <CalendarDays aria-hidden="true" className="home-hero-cta-icon home-hero-cta-icon-event h-5 w-5 sm:h-[1.375rem] sm:w-[1.375rem]" /> Lihat Event
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="relative z-10 h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </section>

      <div className="container-app py-8 space-y-10 sm:py-12 sm:space-y-14">
        {publishedRecap && (
          <section data-home-reveal className="home-reveal">
            <button
              type="button"
              onClick={() => router.navigate(`/recap/${publishedRecap.year}`)}
              aria-label={`Buka Annual Recap ${publishedRecap.year}`}
              className="group flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#6B1F2A]/20 bg-gradient-to-r from-[#6B1F2A] via-[#8F2630] to-[#D62828] px-5 py-5 text-left text-white shadow-[0_12px_28px_rgba(107,31,42,0.16)] transition hover:shadow-[0_16px_34px_rgba(107,31,42,0.22)] sm:px-7 sm:py-6"
            >
              <span className="min-w-0">
                <span className="inline-flex rounded-full border border-amber-200/40 bg-amber-300/15 px-2.5 py-1 text-[10px] font-bold uppercase text-amber-100">Cerita tahunan</span>
                <span className="mt-2 block text-xl font-black sm:text-2xl">Annual Recap {publishedRecap.year}</span>
                <span className="mt-1 block text-sm text-cyan-50/85">Lihat kembali panggung dan cerita komunitas tahun ini.</span>
              </span>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 transition group-hover:bg-white/20">
                <ArrowRight className="h-5 w-5" />
              </span>
            </button>
          </section>
        )}

        {/* EVENT MENDATANG */}
        <section data-home-reveal className={`home-reveal ${!loading && events.length === 0 ? 'home-empty-section' : ''}`}>
          {!loading && events.length === 0 ? (
            <div className="home-section-header home-empty-section-header flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
              <div className="home-empty-section-title min-w-0 flex-1"><SectionHeader title="Event Mendatang" subtitle="Malam penuh tawa bersama komika terbaik." align="center" /></div>
              <button type="button" onClick={() => router.navigate('/event')} aria-label="Lihat semua Event" className="mr-1 flex min-h-11 min-w-11 shrink-0 items-center justify-center text-amber-700 sm:mr-2"><CalendarDays aria-hidden="true" className="h-8 w-8 sm:h-9 sm:w-9" /></button>
              <button type="button" onClick={() => router.navigate('/event')} className="hidden items-center gap-1 text-sm font-semibold text-blue-700 transition-all hover:gap-2 sm:inline-flex">
                Lihat semua <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <HomeSectionHeader eyebrow="Upcoming Events" title="Event Mendatang" subtitle="Malam penuh tawa bersama komika terbaik." icon={<CalendarDays aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" />} iconLabel="Lihat semua Event" onViewAll={() => router.navigate('/event')} />
          )}
          <div className={`home-section-content ${!loading && events.length === 0 ? '' : 'mt-6'}`}>
            {loading ? (
              <div className={`-mx-4 flex gap-4 overflow-x-auto pl-4 ${carouselEndPadding(5)} pt-4 pb-8 snap-x snap-mandatory scroll-px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:p-0 lg:scroll-p-0`}>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
              </div>
            ) : events.length === 0 ? (
              <EmptyEventState
                action={latestCompletedEvent && (
                  <button type="button" onClick={() => router.navigate(`/event/${encodeURIComponent(latestCompletedEvent.slug)}/dokumentasi`)} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-blue-700 transition hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">
                    Lihat Event Sebelumnya <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              />
            ) : (
              <AutoSlideRow highlightActive highlightTone="amber" lightLeakSlot="event" activeLightLeakSlot={activeLightLeakSlot} className={`home-stagger -mx-4 flex gap-4 overflow-x-auto pl-4 ${carouselEndPadding(Math.min(events.length, 5))} pt-4 pb-8 snap-x snap-mandatory scroll-px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:p-0 lg:scroll-p-0`}>
                {events.map((e) => (
                  <div key={e.id} className="min-w-[260px] max-w-[260px] shrink-0 snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none">
                    <EventCard event={e} router={router} price={ticketPrices[e.id] ?? (e.ticket_sales_mode === 'free' ? 0 : null)} />
                  </div>
                ))}
              </AutoSlideRow>
            )}
          </div>
        </section>

        {/* OPEN MIC TERDEKAT */}
        <section data-home-reveal className={`home-reveal ${!loading && mics.length === 0 ? 'home-empty-section' : ''}`}>
          {!loading && mics.length === 0 ? (
            <div className="home-section-header home-empty-section-header flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
              <div className="home-empty-section-title min-w-0 flex-1"><SectionHeader title="Open Mic Terdekat" subtitle="Panggung terbuka untuk kamu tampil." align="center" /></div>
              <button type="button" onClick={() => router.navigate('/open-mic')} aria-label="Lihat semua Open Mic" className="mr-1 flex min-h-11 min-w-11 shrink-0 items-center justify-center text-blue-700 sm:mr-2"><Mic aria-hidden="true" className="h-8 w-8 sm:h-9 sm:w-9" /></button>
              <button type="button" onClick={() => router.navigate('/open-mic')} className="hidden items-center gap-1 text-sm font-semibold text-blue-700 transition-all hover:gap-2 sm:inline-flex">
                Lihat semua <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <HomeSectionHeader eyebrow="Open Mic" title="Open Mic Terdekat" subtitle="Panggung terbuka untuk kamu tampil." icon={<Mic aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" />} iconLabel="Lihat semua Open Mic" onViewAll={() => router.navigate('/open-mic')} />
          )}
          <div className={`home-section-content ${!loading && mics.length === 0 ? '' : 'mt-6'}`}>
            {loading ? (
              <div className={`-mx-4 flex gap-4 overflow-x-auto pl-4 ${carouselEndPadding(5)} pt-4 pb-8 snap-x snap-mandatory scroll-px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:p-0 lg:scroll-p-0`}>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[260px] max-w-[260px] snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
              </div>
            ) : mics.length === 0 ? (
              <EmptyOpenMicState
                action={latestCompletedMic && (
                  <button
                    type="button"
                    onClick={() => router.navigate(`/open-mic/${encodeURIComponent(latestCompletedMic.slug)}#lineup`)}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-800 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    Lihat Lineup Open Mic Sebelumnya <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              />
            ) : (
              <AutoSlideRow highlightActive highlightTone="blue" lightLeakSlot="open-mic" activeLightLeakSlot={activeLightLeakSlot} className={`home-stagger -mx-4 flex gap-4 overflow-x-auto pl-4 ${carouselEndPadding(Math.min(mics.length, 5))} pt-4 pb-8 snap-x snap-mandatory scroll-px-4 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:p-0 lg:scroll-p-0`}>
                {mics.slice(0, 5).map((m) => (
                  <div key={m.id} className="min-w-[260px] max-w-[260px] shrink-0 snap-start sm:min-w-[300px] lg:min-w-0 lg:max-w-none">
                    <OpenMicCard mic={m} openMicNumber={openMicNumbers.get(m.id)} confirmedCount={confirmedCounts[m.id] ?? 0} router={router} />
                  </div>
                ))}
              </AutoSlideRow>
            )}
          </div>
        </section>

        {/* KOMIKA */}
        <section data-home-reveal className="home-reveal">
          {!loading && komika.length === 0 ? (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:gap-4 sm:p-4">
              <div className="min-w-0 flex-1 border-l-4 border-l-blue-500 pl-3 sm:pl-4"><SectionHeader title="Komika" subtitle="Kenali talent Standupindo Serang." /></div>
              <button type="button" onClick={() => router.navigate('/komika')} aria-label="Lihat semua Komika" className="mr-1 flex min-h-11 min-w-11 shrink-0 items-center justify-center text-blue-600 sm:mr-2"><Drama aria-hidden="true" className="h-8 w-8 sm:h-9 sm:w-9" /></button>
              <button type="button" onClick={() => router.navigate('/komika')} className="hidden items-center gap-1 text-sm font-semibold text-blue-700 transition-all hover:gap-2 sm:inline-flex">
                Lihat semua <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <HomeSectionHeader eyebrow="Meet the Talents" title="Komika" subtitle="Kenali talent Standupindo Serang." icon={<Drama aria-hidden="true" className="h-6 w-6 sm:h-7 sm:w-7" />} iconLabel="Lihat semua Komika" onViewAll={() => router.navigate('/komika')} />
          )}
          <div className="mt-6">
            {loading ? (
              <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:overflow-visible lg:pb-0">
                <div className="min-w-[160px] max-w-[160px] snap-start sm:min-w-[180px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[160px] max-w-[160px] snap-start sm:min-w-[180px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[160px] max-w-[160px] snap-start sm:min-w-[180px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
                <div className="min-w-[160px] max-w-[160px] snap-start sm:min-w-[180px] lg:min-w-0 lg:max-w-none"><LoadingSkeleton count={1} /></div>
              </div>
            ) : komika.length === 0 ? (
              <EmptyState title="Belum ada komika." />
            ) : (
              <AutoSlideRow intervalMs={2500} highlightActive lightLeakSlot="komika" activeLightLeakSlot={activeLightLeakSlot} loopForward className="home-stagger -mx-3 flex gap-4 overflow-x-auto px-3 pt-3 pb-6 snap-x snap-mandatory scroll-px-3 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:p-0 lg:scroll-p-0">
                {komika.map((k) => (
                  <div key={k.id} className="h-fit min-w-[160px] max-w-[160px] shrink-0 self-start snap-start sm:min-w-[180px] lg:min-w-0 lg:max-w-none">
                    <KomikaCard komika={k} router={router} />
                  </div>
                ))}
              </AutoSlideRow>
            )}
          </div>
        </section>

        {settings.home_open_mic_ranking_enabled && <HomeOpenMicRanking />}

        <section data-home-reveal className="home-reveal">
          <CcsScheduleHighlights />
        </section>

        {/* PARTNERS */}
        {(partnersByCategory.sponsor.length > 0 || partnersByCategory.support.length > 0 || partnersByCategory.media_partner.length > 0) && (
          <section data-home-reveal className="home-reveal">
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-[0_12px_28px_rgba(32,2,5,0.12)] sm:rounded-3xl sm:p-7">
              <SectionHeader title="Our Beloved Partner" subtitle="Mereka yang turut mendukung komitmen kami." align="center" />
              <div className="mt-4 border-t border-slate-100 pt-3 sm:mt-5 sm:pt-4">
                <PartnerMarqueeCollection partnersByCategory={partnersByCategory} showCategoryLabels={false} className="partner-marquee-embedded" />
              </div>
            </div>
          </section>
        )}

        {/* CTA COLLABORATION */}
        <section data-home-reveal className="home-reveal">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-brand-800 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 0, transparent 40%)' }} />
            <div className="relative mx-auto max-w-xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
                <Handshake className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-2xl font-extrabold sm:text-3xl">Mau berkolaborasi dengan Standupindo Serang?</h2>
              <p className="mt-3 text-sm text-blue-100 sm:text-base">Mari berkolaborasi untuk sponsorship, event, atau partnership venue bersama kami.</p>
              <button onClick={() => router.navigate('/more/kerja-sama')} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-700 shadow-lg transition hover:scale-[1.02] active:scale-95">
                Kerja Sama <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
