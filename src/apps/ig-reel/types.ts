export interface IgReelState {
  username: string;
  displayName: string;
  avatar: string | null;
  caption: string;
  sound: string;
  likes: string;
  comments: string;
  shares: string;
  image: string | null;
  imageName: string;
}

export function demoIgReel(): IgReelState {
  return {
    username: 'au.aurora',
    displayName: 'Aurora',
    avatar: null,
    caption: 'Chapter 3 · Pulang. Aaron akhirnya percaya kalau dia nggak harus selalu kuat. #au #aaronxkirana',
    sound: 'original sound - au.aurora',
    likes: '21.7K',
    comments: '1.4K',
    shares: '982',
    image: null,
    imageName: '',
  };
}
