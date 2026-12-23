export interface ThreadsPostState {
  username: string;
  displayName: string;
  verified: boolean;
  text: string;
  time: string;
  likes: string;
  replies: string;
  image: string | null;
}

export function demoThreadsPost(): ThreadsPostState {
  return {
    username: 'au.aurora',
    displayName: 'Aurora',
    verified: true,
    text: 'chapter 3 udah rilis!! Aaron akhirnya ngaku kalau dia nyaman sama Kirana. chapter 4 masih ditulis, sabar ya 🥹',
    time: '2j',
    likes: '12.4K',
    replies: '842',
    image: null,
  };
}
