import { useCallback, useEffect, useRef, useState } from 'react';
import type { SiteSettings } from './types';
import { supabase } from './supabase';

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  site_name: 'Standupindo Serang',
  site_short_name: 'STANDUPINDO SERANG',
  logo_url: '/assets/images/Standupindo%20Serang%20Logo.png',
  brand_primary: '#D62828',
  brand_hover: '#6B1F2A',
  brand_accent: '#FFC72C',
  whatsapp_admin: '',
  whatsapp_admin_name: '',
  whatsapp_registration: '',
  whatsapp_registration_name: '',
  whatsapp_partnership: '',
  whatsapp_partnership_name: '',
  whatsapp_ticket: '',
  whatsapp_ticket_name: '',
  instagram_url: 'https://www.instagram.com/standupindo_srg/',
  tiktok_url: 'https://www.tiktok.com/@standupindo_serang',
  youtube_url: 'https://www.youtube.com/@standupindoserang',
  address: 'Kota Serang, Banten',
  short_description: 'Orang-orang yang percaya bahwa komedi bisa menjadi ruang untuk berkarya, belajar, dan saling terhubung. Perjalanan ini menjadi fondasi bagi Standupindo Serang untuk terus menjaga api stand-up comedy dan melahirkan generasi komika berikutnya.',
  home_hero_title: 'Serang dengan Tawa',
  home_hero_description: 'Orang-orang yang percaya bahwa komedi bisa menjadi ruang untuk berkarya, belajar, dan saling terhubung.',
  footer_description: 'Perjalanan ini menjadi fondasi bagi Standupindo Serang untuk terus menjaga api stand-up comedy dan melahirkan generasi komika berikutnya.',
  about_story_title: 'Serang dengan Tawa',
  about_story_tagline: 'Komedi sebagai ruang untuk berkarya, belajar, dan saling terhubung.',
  about_story: `Orang-orang yang percaya bahwa komedi bisa menjadi ruang untuk berkarya, belajar, dan saling terhubung.

Perjalanan ini menjadi fondasi bagi Standupindo Serang untuk terus menjaga api stand-up comedy dan melahirkan generasi komika berikutnya.`,
  affiliation_name: 'Standupindo',
  affiliation_website: 'https://standupindo.id/',
  affiliation_logo_url: '/assets/images/image.png',
  home_open_mic_ranking_enabled: true,
  merch_banner_image_url: null,
  merch_banner_title: '',
  merch_banner_description: '',
  merch_shop_url: '',
  merch_banner_enabled: false,
};

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const refreshSettings = useCallback(async () => {
    const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (error) console.error('Gagal memuat pengaturan website.', error);
    if (mounted.current && data) setSettings({ ...FALLBACK_SETTINGS, ...(data as Partial<SiteSettings>) });
    if (mounted.current) setLoading(false);
  }, []);

  useEffect(() => { void refreshSettings(); }, [refreshSettings]);

  return { settings, loading, refreshSettings };
}
