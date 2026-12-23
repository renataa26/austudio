export interface IgProfileState {
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
  bio: string;
  posts: string;
  followers: string;
  following: string;
  highlights: { id: string; label: string; image: string | null }[];
  grid: { id: string; image: string | null; caption: string; likes: string; comments: string }[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoIgProfile(): IgProfileState {
  return {
    username: 'kirana.au',
    displayName: 'Kirana ✨',
    avatar: null,
    verified: false,
    bio: 'AU writer · Aaron & Kirana\nchapter baru tiap Jumat 🌧️\nDM terbuka untuk kolaborasi',
    posts: '42',
    followers: '12.8K',
    following: '312',
    highlights: [
      { id: uid(), label: 'AU', image: null },
      { id: uid(), label: 'Aaron', image: null },
      { id: uid(), label: 'Kirana', image: null },
      { id: uid(), label: 'Chapter', image: null },
    ],
    grid: [
      { id: uid(), image: null, caption: 'Chapter 1 · Hujan Pertama', likes: '12.4K', comments: '842' },
      { id: uid(), image: null, caption: 'Chapter 2 · Ruang Tunggu', likes: '8.9K', comments: '512' },
      { id: uid(), image: null, caption: 'Chapter 3 · Pulang', likes: '21.7K', comments: '1.4K' },
      { id: uid(), image: null, caption: 'Chapter 4 · Janji Kecil', likes: '15.2K', comments: '890' },
      { id: uid(), image: null, caption: 'Chapter 5 · Yang Pulang', likes: '30.1K', comments: '2.1K' },
      { id: uid(), image: null, caption: 'Chapter 6 · Halte Itu', likes: '9.8K', comments: '604' },
    ],
  };
}
