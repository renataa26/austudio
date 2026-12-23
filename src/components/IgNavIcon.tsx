import { SquarePlus } from 'lucide-react';
import { HomeIcon, SearchIcon, ReelsIcon } from './TT';

export function IgNavIcon({ name }: { name: 'home' | 'search' | 'create' | 'reels' }) {
  if (name === 'home') return <HomeIcon size={23} filled />;
  if (name === 'search') return <SearchIcon size={23} />;
  if (name === 'reels') return <ReelsIcon size={23} />;
  return <SquarePlus size={23} strokeWidth={1.8} aria-hidden="true" />;
}
