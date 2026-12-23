export interface YtShortsState {
  channelName: string;
  channelAvatar: string | null;
  title: string;
  likes: string;
  comments: string;
  shares: string;
  sound: string;
  image: string | null;
  imageName: string;
  subscribed: boolean;
}

export function demoYtShorts(): YtShortsState {
  return {
    channelName: 'Aurora AU',
    channelAvatar: null,
    title: 'Aaron & Kirana · Chapter 3 — Pulang #shorts #au',
    likes: '12K',
    comments: '842',
    shares: '312',
    sound: 'original sound - Aurora AU',
    image: null,
    imageName: '',
    subscribed: false,
  };
}
