export interface IgStoryState {
  username: string;
  avatar: string | null;
  image: string | null;
  imageName: string;
  /** gambar background custom (bisa sama dengan image, dipakai kalau background diganti foto) */
  bgImage: string | null;
  background: string;
  textOverlay: string;
  music: string;
  timeAgo: string;
}

export function demoIgStory(): IgStoryState {
  return {
    username: 'kirana.au',
    avatar: null,
    image: null,
    imageName: '',
    bgImage: null,
    background: 'linear-gradient(160deg, #feda75 0%, #fa7e1e 30%, #d62976 65%, #962fbf 100%)',
    textOverlay: 'hujan pertama bulan ini ☔',
    music: 'Sunset Drive - Lumen Waves',
    timeAgo: '2j',
  };
}
