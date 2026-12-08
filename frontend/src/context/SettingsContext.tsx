import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export interface SiteSettings {
  restaurantName: string;
  tagline: string;
  logoText: string;
  primaryColor: string;
  accentColor: string;
  currency: string;
  address: string;
  phone: string;
  hours: string;
  heroImage: string;
  about: string;
  mapQuery: string;
  googleMapsUrl: string;
}

export const defaultSettings: SiteSettings = {
  restaurantName: 'Taste of Dhaka',
  tagline: 'Flavours that bring people together',
  logoText: '🍽️ Taste of Dhaka',
  primaryColor: '#c2410c',
  accentColor: '#f59e0b',
  currency: '৳',
  address: 'House 12, Road 5, Dhanmondi, Dhaka 1205',
  phone: '+880 1711-000000',
  hours: 'Open daily: 10:00 AM – 11:00 PM',
  heroImage: '/menu/hero.jpg',
  mapQuery: 'House 12, Road 5, Dhanmondi, Dhaka 1205',
  googleMapsUrl: '',
  about: 'A family restaurant in the heart of Dhaka serving authentic Bengali dishes, juicy burgers, biryani and wood-fired pizza since 2018.',
};

const KEY = 'rms-settings-v1';

interface Ctx { settings: SiteSettings; update: (p: Partial<SiteSettings>) => void; reset: () => void }
const SettingsCtx = createContext<Ctx>({ settings: defaultSettings, update: () => {}, reset: () => {} });

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? { ...defaultSettings, ...JSON.parse(raw) } : defaultSettings;
    } catch { return defaultSettings; }
  });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(settings)); }, [settings]);
  const update = (p: Partial<SiteSettings>) => setSettings(s => ({ ...s, ...p }));
  const reset = () => setSettings(defaultSettings);
  return <SettingsCtx.Provider value={{ settings, update, reset }}>{children}</SettingsCtx.Provider>;
}

export const useSettings = () => useContext(SettingsCtx);
