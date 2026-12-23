export interface TtProfileState {
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
  bio: string;
  following: string;
  followers: string;
  likes: string;
  videos: { id: string; image: string | null; views: string; caption: string }[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoTtProfile(): TtProfileState {
  return {
    username: 'au.aurora',
    displayName: 'Aurora',
    avatar: null,
    verified: true,
    bio: 'AU writer · Aaron & Kirana · chapter baru tiap Jumat · DM untuk kolaborasi',
    following: '3',
    followers: '12.8K',
    likes: '98.2K',
    videos: [
      { id: uid(), image: null, views: '12.4K', caption: 'Chapter 1 · Hujan Pertama' },
      { id: uid(), image: null, views: '8.9K', caption: 'Chapter 2 · Ruang Tunggu' },
      { id: uid(), image: null, views: '21.7K', caption: 'Chapter 3 · Pulang' },
      { id: uid(), image: null, views: '15.2K', caption: 'Chapter 4 · Janji Kecil' },
      { id: uid(), image: null, views: '30.1K', caption: 'Chapter 5 · Yang Pulang' },
      { id: uid(), image: null, views: '9.8K', caption: 'Chapter 6 · Halte Itu' },
    ],
  };
}
