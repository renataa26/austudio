export interface IgCmt {
  id: string;
  username: string;
  avatar: string | null;
  text: string;
  likes: string;
  time: string;
  liked: boolean;
  replies: IgCmt[];
}

export interface IgCommentState {
  postOwner: string;
  postCaption: string;
  postImage: string | null;
  comments: IgCmt[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newIgCmt(): IgCmt {
  return { id: uid(), username: 'pengguna.baru', avatar: null, text: '', likes: '0', time: 'baru', liked: false, replies: [] };
}

export function demoIgComment(): IgCommentState {
  return {
    postOwner: 'kirana.au',
    postCaption: 'hujan pertama bulan ini. ada yang ingat halte itu? #au #aaronxkirana',
    postImage: null,
    comments: [
      {
        id: uid(),
        username: 'lira.writes',
        avatar: null,
        text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗',
        likes: '1.2K',
        time: '2j',
        liked: true,
        replies: [
          { id: uid(), username: 'kirana.au', avatar: null, text: 'besok pagi palingan up!! makasih udah nunggu 🥹', likes: '312', time: '1j', liked: false, replies: [] },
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
      {
        id: uid(),
        username: 'nala.reads',
        avatar: null,
        text: 'author jangan hiatus ya pls, aku invest emosi di sini',
        likes: '233',
        time: '9j',
        liked: false,
        replies: [],
      },
    ],
  };
}
