export interface XComment {
  id: string;
  username: string;
  handle: string;
  avatar: string | null;
  text: string;
  time: string;
  likes: string;
  retweets: string;
}

export interface XTweetState {
  displayName: string;
  username: string;
  avatar: string | null;
  verified: boolean;
  text: string;
  image: string | null;
  imageName: string;
  time: string;
  date: string;
  views: string;
  likes: string;
  retweets: string;
  quotes: string;
  bookmarks: string;
  comments: XComment[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newXComment(): XComment {
  return {
    id: uid(),
    username: 'Pengguna Baru',
    handle: 'pengguna',
    avatar: null,
    text: '',
    time: '1j',
    likes: '0',
    retweets: '0',
  };
}

export function demoTweet(): XTweetState {
  return {
    displayName: 'Kirana',
    username: 'kirana.au',
    avatar: null,
    verified: false,
    text: 'Aaron nggak pernah percaya hal-hal kecil. Sampai Kirana berdiri di halte itu, basah kuyup, dan menawarkan payungnya seperti itu hal paling wajar di dunia. #AU #aaronxkirana',
    image: null,
    imageName: '',
    time: '2j',
    date: '22 Des 2026 · 21:14',
    views: '89.2K',
    likes: '12.4K',
    retweets: '2.1K',
    quotes: '184',
    bookmarks: '3.4K',
    comments: [
      {
        id: uid(),
        username: 'Lira',
        handle: 'lira.writes',
        avatar: null,
        text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗',
        time: '1j',
        likes: '1.2K',
        retweets: '89',
      },
      {
        id: uid(),
        username: 'Kimi',
        handle: 'kimi.san',
        avatar: null,
        text: 'aaron capek banget sih ini mah, kasian 🥲',
        time: '58m',
        likes: '876',
        retweets: '12',
      },
    ],
  };
}
