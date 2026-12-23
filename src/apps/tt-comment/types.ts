export interface TtCmt {
  id: string;
  username: string;
  avatar: string | null;
  text: string;
  likes: string;
  time: string;
  liked: boolean;
  replies: TtCmt[];
  hasMore: boolean;
}

export interface TtCommentState {
  videoAuthor: string;
  videoCaption: string;
  comments: TtCmt[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newTtCmt(): TtCmt {
  return { id: uid(), username: 'pengguna.baru', avatar: null, text: '', likes: '0', time: 'baru', liked: false, replies: [], hasMore: false };
}

export function demoTtComment(): TtCommentState {
  return {
    videoAuthor: 'au.aurora',
    videoCaption: 'Chapter 3 · Pulang #au #aaronxkirana',
    comments: [
      {
        id: uid(),
        username: 'lira.writes',
        avatar: null,
        text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗',
        likes: '1.2K',
        time: '2j',
        liked: true,
        hasMore: true,
        replies: [
          { id: uid(), username: 'au.aurora', avatar: null, text: 'besok pagi palingan up!! makasih udah nunggu 🥹', likes: '312', time: '1j', liked: false, replies: [], hasMore: false },
          { id: uid(), username: 'lira.writes', avatar: null, text: 'aku set alarm dulu ya', likes: '48', time: '1j', liked: false, replies: [], hasMore: false },
        ],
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
        hasMore: false,
      },
      {
        id: uid(),
        username: 'seraphine',
        avatar: null,
        text: 'plsss the way he said "pulang" 😭😭',
        likes: '640',
        time: '5j',
        liked: false,
        hasMore: true,
        replies: [
          { id: uid(), username: 'au.aurora', avatar: null, text: 'SUMPAH aku baca ulang 3x', likes: '90', time: '4j', liked: false, replies: [], hasMore: false },
        ],
      },
    ],
  };
}
