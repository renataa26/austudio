export interface NfRow {
  id: string;
  title: string;
  items: { id: string; title: string; badge: string; image: string | null }[];
}

export interface NetflixHomeState {
  profileName: string;
  featuredTitle: string;
  featuredDesc: string;
  featuredMatch: string;
  featuredImage: string | null;
  rows: NfRow[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoNetflixHome(): NetflixHomeState {
  return {
    profileName: 'Kirana',
    featuredTitle: 'Aaron & Kirana',
    featuredDesc: 'Dua orang yang saling menunggu di halte yang sama, hingga hujan mempertemukan mereka.',
    featuredMatch: '98% Match',
    featuredImage: null,
    rows: [
      {
        id: uid(),
        title: 'Lanjut Tonton',
        items: [
          { id: uid(), title: 'Chapter 1 · Hujan Pertama', badge: 'S1 E1', image: null },
          { id: uid(), title: 'Chapter 2 · Ruang Tunggu', badge: 'S1 E2', image: null },
          { id: uid(), title: 'Chapter 3 · Pulang', badge: 'S1 E3', image: null },
        ],
      },
      {
        id: uid(),
        title: 'Populer di Netflix',
        items: [
          { id: uid(), title: 'Hujan di November', badge: 'Baru', image: null },
          { id: uid(), title: 'Halte Terakhir', badge: 'Top 10', image: null },
          { id: uid(), title: 'Payung Kuning', badge: '', image: null },
        ],
      },
    ],
  };
}
