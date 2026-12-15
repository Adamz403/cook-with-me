import { createContext, useContext, useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Globe2, Menu, ArrowUpRight, X } from 'lucide-react';
import { useDisclosure } from '@/hooks/use-disclosure';
import { useHydrated } from '@/hooks/use-hydrated';
import { BrandLogo } from '@/components/brand-logo';
import type { Region } from '@/data/ingredients';
import { REGION_OPTIONS, REGION_STORAGE_KEY, readPersistedRegion, writePersistedRegion } from '@/lib/regional';
const RegionContext = createContext<{ region: Region; setRegion: (r: Region) => void }>({ region: 'US', setRegion: () => {} });
/**
 * Provides the selected region. Defaults to 'US' on the server and during the
 * first client render (so SSR HTML matches and no hydration mismatch occurs),
 * then restores any persisted choice from localStorage after hydration. The
 * choice is written back to localStorage on every change and kept in sync
 * across browser tabs via the `storage` event. Invalid or missing stored
 * values fall back to 'US'.
 */
export function RegionProvider({children}: {children: React.ReactNode}) {
 const hydrated = useHydrated();
 const [region, setRegionState] = useState<Region>('US');
 useEffect(() => {
  if (!hydrated) return;
  const persisted = readPersistedRegion();
  if (persisted) setRegionState(persisted);
  const onStorage = (e: StorageEvent) => {
   if (e.key === REGION_STORAGE_KEY) {
    const next = readPersistedRegion();
    setRegionState(next ?? 'US');
   }
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
 }, [hydrated]);
 const setRegion = (r: Region) => { setRegionState(r); writePersistedRegion(r); };
 return <RegionContext.Provider value={{region,setRegion}}>{children}</RegionContext.Provider>;
}
export function useRegion() { return useContext(RegionContext); }
export function SiteHeader() {
 const {region,setRegion} = useRegion(); const menu = useDisclosure();
 return <header className="site-header"><div className="header-inner"><Link className="brand" to="/"><span className="brand-mark"><BrandLogo size={26}/></span>Cook With Me<span className="brand-dot">.</span></Link><nav className="desktop-nav" aria-label="Main navigation"><NavLink to="/cook">Cook</NavLink><NavLink to="/ingredients">Substitutions</NavLink><NavLink to="/meals">Meals & Recipes</NavLink><NavLink to="/sweets">Sweets & Desserts</NavLink><NavLink to="/guides">How to Prepare</NavLink></nav><div className="header-actions"><label className="region-picker"><Globe2 size={16}/><span className="sr-only">Your region</span><select value={region} onChange={e=>setRegion(e.target.value as Region)}>{REGION_OPTIONS.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></label><Link className="button small header-cta" to="/ingredients">Find a swap <ArrowUpRight size={16}/></Link><button className="menu-button" {...menu.triggerProps} aria-label="Toggle navigation">{menu.isOpen?<X/>:<Menu/>}</button></div></div>{menu.isOpen&&<nav className="mobile-nav" {...menu.panelProps} aria-label="Mobile navigation"><Link to="/cook">Cook</Link><Link to="/ingredients">Substitutions</Link><Link to="/meals">Meals & Recipes</Link><Link to="/sweets">Sweets & Desserts</Link><Link to="/guides">How to Prepare</Link></nav>}</header>;
}
