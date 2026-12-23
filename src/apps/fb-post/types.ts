export interface FbReaction {
  emoji: string;
  count: string;
}

export interface FbComment {
  id: string;
  username: string;
  avatar: string | null;
  text: string;
  time: string;
  likes: string;
}

export interface FbPostState {
  username: string;
  displayName: string;
  avatar: string | null;
  time: string;
  text: string;
  image: string | null;
  imageName: string;
  likes: string;
  commentsCount: string;
  shares: string;
  comments: FbComment[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoFbPost(): FbPostState {
  return {
    username: 'kirana.au',
    displayName: 'Kirana',
    avatar: null,
    time: '2j',
    text: 'Aaron nggak pernah percaya hal-hal kecil. Sampai Kirana berdiri di halte itu, basah kuyup, dan menawarkan payungnya seperti itu hal paling wajar di dunia. #AU #aaronxkirana',
    image: null,
    imageName: '',
    likes: '12.4K',
    commentsCount: '842',
    shares: '312',
    comments: [
      { id: uid(), username: 'Lira', avatar: null, text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗', time: '1j', likes: '1.2K' },
      { id: uid(), username: 'Kimi', avatar: null, text: 'aaron capek banget sih ini mah, kasian 🥲', time: '3j', likes: '876' },
    ],
  };
}
