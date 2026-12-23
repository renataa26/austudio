export interface YtComment {
  id: string;
  username: string;
  avatar: string | null;
  text: string;
  time: string;
  likes: string;
}

export interface YtVideoState {
  title: string;
  channelName: string;
  channelAvatar: string | null;
  verified: boolean;
  views: string;
  timeAgo: string;
  image: string | null;
  imageName: string;
  duration: string;
  likes: string;
  dislikes: string;
  subscribers: string;
  description: string;
  comments: YtComment[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoYtVideo(): YtVideoState {
  return {
    title: 'Aaron & Kirana · Chapter 1 — Hujan Pertama',
    channelName: 'Aurora AU',
    channelAvatar: null,
    verified: true,
    views: '89.2K',
    timeAgo: '2 hari lalu',
    image: null,
    imageName: '',
    duration: '12:34',
    likes: '12K',
    dislikes: '89',
    subscribers: '45.1K',
    description: 'Aaron nggak pernah percaya hal-hal kecil. Sampai Kirana berdiri di halte itu, basah kuyup, dan menawarkan payungnya seperti itu hal paling wajar di dunia. #AU #aaronxkirana',
    comments: [
      { id: uid(), username: '@lira.writes', avatar: null, text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗', time: '2 hari', likes: '1.2K' },
      { id: uid(), username: '@kimi.san', avatar: null, text: 'aaron capek banget sih ini mah, kasian 🥲', time: '1 hari', likes: '876' },
    ],
  };
}
