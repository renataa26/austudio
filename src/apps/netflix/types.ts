export interface NetflixState {
  featuredTitle: string;
  featuredDesc: string;
  featuredImage: string | null;
  featuredMatch: string;
  rows: { id: string; title: string; items: { id: string; title: string; image: string | null; badge: string }[] }[];
  profileName: string;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoNetflix(): NetflixState {
  return {
    featuredTitle: 'Aaron & Kirana',
    featuredDesc: 'Dua orang yang saling menunggu di halte yang sama, hingga hujan mempertemukan mereka. Sebuah AU dalam 6 chapter.',
    featuredImage: null,
    featuredMatch: '98% Match',
    profileName: 'Kirana',
    rows: [
      {
        id: uid(),
        title: 'Lanjut Tonton',
        items: [
          { id: uid(), title: 'Chapter 1 · Hujan Pertama', image: null, badge: 'S1 E1' },
          { id: uid(), title: 'Chapter 2 · Ruang Tunggu', image: null, badge: 'S1 E2' },
          { id: uid(), title: 'Chapter 3 · Pulang', image: null, badge: 'S1 E3' },
        ],
      },
      {
        id: uid(),
        title: 'Populer di Netflix',
        items: [
          { id: uid(), title: 'Hujan di November', image: null, badge: 'Baru' },
          { id: uid(), title: 'Halte Terakhir', image: null, badge: 'Top 10' },
          { id: uid(), title: 'Payung Kuning', image: null, badge: '' },
        ],
      },
      {
        id: uid(),
        title: 'Romansa AU',
        items: [
          { id: uid(), title: 'Aaron & Kirana', image: null, badge: 'AU' },
          { id: uid(), title: 'Senja di Halte', image: null, badge: '' },
          { id: uid(), title: 'Pulang', image: null, badge: 'Baru' },
        ],
      },
    ],
  };
}
