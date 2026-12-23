export interface Chapter {
  id: string;
  title: string;
  caption: string;
  likes: string;
  comments: string;
  shares: string;
  favorites: string;
  posted: string;
  sound: string;
  captionTags: string[];
  photo: string | null;
  photoName: string;
  liked: boolean;
  favorited: boolean;
  following: boolean;
}

export interface Profile {
  username: string;
  displayName: string;
  avatar: string | null;
  verified: boolean;
}

export interface Settings {
  battery: number;
  clock: string;
  operator: string;
  wifi: boolean;
  darkMode: boolean;
  showWatermark: boolean;
}

export interface Author {
  username: string;
  name: string;
  handle: string;
  avatar: string | null;
}

export interface CommentItem {
  id: string;
  author: Author;
  text: string;
  likes: string;
  time: string;
  liked: boolean;
  replies: CommentItem[];
  hasMoreReplies: boolean;
}

export interface StoryState {
  title: string;
  profile: Profile;
  chapters: Chapter[];
  settings: Settings;
  comments: CommentItem[];
  activeChapter: number;
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newChapter(n: number): Chapter {
  return {
    id: uid(),
    title: `Chapter ${n}`,
    caption: '',
    likes: '1.2K',
    comments: '84',
    shares: '12',
    favorites: '300',
    posted: '2-14',
    sound: 'original sound - username',
    captionTags: [],
    photo: null,
    photoName: '',
    liked: false,
    favorited: false,
    following: false,
  };
}

export const DEFAULT_PROFILE: Profile = {
  username: 'au.aurora',
  displayName: 'AU Writer',
  avatar: null,
  verified: false,
};

export const DEFAULT_SETTINGS: Settings = {
  battery: 76,
  clock: '21:14',
  operator: 'XL Axiata',
  wifi: true,
  darkMode: true,
  showWatermark: true,
};
