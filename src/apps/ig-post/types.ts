export interface IgComment {
  id: string;
  username: string;
  avatar: string | null;
  text: string;
  likes: string;
  time: string;
  liked: boolean;
  replies: IgComment[];
}

export interface IgPostState {
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
  location: string;
  image: string | null;
  imageName: string;
  caption: string;
  likes: string;
  timePosted: string;
  comments: IgComment[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newIgComment(): IgComment {
  return {
    id: uid(),
    username: 'pengguna.baru',
    avatar: null,
    text: '',
    likes: '0',
    time: 'baru',
    liked: false,
    replies: [],
  };
}

export function demoIgPost(): IgPostState {
  return {
    username: 'kirana.au',
    displayName: 'Kirana',
    avatar: null,
    verified: false,
    location: 'Jakarta, Indonesia',
    image: null,
    imageName: '',
    caption: 'hujan pertama bulan ini. ada yang ingat halte itu? #au #aaronxkirana',
    likes: '12.4K',
    timePosted: '2 jam',
    comments: [
      {
        id: uid(),
        username: 'lira.writes',
        avatar: null,
        text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗',
        likes: '1.2K',
        time: '2j',
        liked: true,
        replies: [],
      },
      {
        id: uid(),
        username: 'kimi.san',
        avatar: null,
        text: 'aaron capek banget sih ini mah, kasian 🥲',
        likes: '876',
        time: '3j',
        liked: false,
        replies: [],
      },
      {
        id: uid(),
        username: 'seraphine',
        avatar: null,
        text: 'plsss the way he said "pulang" 😭😭',
        likes: '640',
        time: '5j',
        liked: false,
        replies: [],
      },
    ],
  };
}
