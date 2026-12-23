import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { StoryState, Chapter, CommentItem, Profile, Settings } from './types';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS, newChapter } from './types';

const STORAGE_KEY = 'au-tiktok-studio:v1';

const demoAuthor = {
  username: 'lira.writes',
  name: 'Lira',
  handle: '@lira.writes',
  avatar: null,
};

function demoComments(): CommentItem[] {
  return [
    {
      id: 'c1',
      author: demoAuthor,
      text: 'CH 3 NYA NUNGGU DARI KEMARIN 😭💗',
      likes: '1.2K',
      time: '2j',
      liked: true,
      hasMoreReplies: true,
      replies: [
        {
          id: 'c1r1',
          author: { username: 'au.aurora', name: 'Aurora', handle: '@au.aurora', avatar: null },
          text: 'besok pagi palingan up!! makasih udah nunggu 🥹',
          likes: '312',
          time: '1j',
          liked: false,
          replies: [],
          hasMoreReplies: false,
        },
        {
          id: 'c1r2',
          author: demoAuthor,
          text: 'aku set alarm dulu ya',
          likes: '48',
          time: '1j',
          liked: false,
          replies: [],
          hasMoreReplies: false,
        },
      ],
    },
    {
      id: 'c2',
      author: { username: 'kimi.san', name: 'Kimi', handle: '@kimi.san', avatar: null },
      text: 'aaron capek banget sih ini mah, kasian 🥲',
      likes: '876',
      time: '3j',
      liked: false,
      hasMoreReplies: false,
      replies: [],
    },
    {
      id: 'c3',
      author: { username: 'seraphine', name: 'Sera', handle: '@seraphine', avatar: null },
      text: 'plsss the way he said "pulang" 😭😭',
      likes: '640',
      time: '5j',
      liked: false,
      hasMoreReplies: true,
      replies: [
        {
          id: 'c3r1',
          author: demoAuthor,
          text: 'SUMPAH aku baca ulang 3x',
          likes: '90',
          time: '4j',
          liked: false,
          replies: [],
          hasMoreReplies: false,
        },
      ],
    },
    {
      id: 'c4',
      author: { username: 'hujan.di.november', name: 'Hujan', handle: '@hujan.di.november', avatar: null },
      text: 'chapter 3 bikin aku nangis jam 2 pagi, tenang aja',
      likes: '401',
      time: '7j',
      liked: false,
      hasMoreReplies: false,
      replies: [],
    },
    {
      id: 'c5',
      author: { username: 'nala.reads', name: 'Nala', handle: '@nala.reads', avatar: null },
      text: 'author jangan hiatus ya pls, aku invest emosi di sini',
      likes: '233',
      time: '9j',
      liked: false,
      hasMoreReplies: false,
      replies: [],
    },
  ];
}

function demoStory(): StoryState {
  const mk = (n: number, title: string, caption: string, likes: string, comments: string): Chapter => ({
    ...newChapter(n),
    title,
    caption,
    likes,
    comments,
    sound: 'original sound - au.aurora',
    posted: '2-14',
  });
  return {
    title: 'AU · Aaron & Kirana',
    profile: { ...DEFAULT_PROFILE, displayName: 'Aurora', verified: true },
    chapters: [
      mk(
        1,
        'Chapter 1 · Hujan Pertama',
        'Aaron nggak pernah percaya hal-hal kecil. Sampai Kirana berdiri di halte itu, basah kuyup, dan menawarkan payungnya seperti itu hal paling wajar di dunia. #au #aaronxkirana',
        '12.4K',
        '842',
      ),
      mk(
        2,
        'Chapter 2 · Ruang Tunggu',
        'Tiga jam di ruang tunggu rumah sakit, dan satu-satunya yang dia pikirkan bukan lukanya. Tapi tangan yang menggenggam erat dari tadi. #au #aaronxkirana',
        '8.9K',
        '512',
      ),
      mk(
        3,
        'Chapter 3 · Pulang',
        '"Kamu nggak harus selalu kuat di depan aku," kata Kirana. Dan untuk pertama kalinya sejak lama, Aaron percaya. #au #aaronxkirana',
        '21.7K',
        '1.4K',
      ),
    ],
    settings: { ...DEFAULT_SETTINGS },
    comments: demoComments(),
    activeChapter: 0,
  };
}

interface StoreShape {
  story: StoryState;
  updateProfile: (p: Partial<Profile>) => void;
  updateSettings: (s: Partial<Settings>) => void;
  updateTitle: (t: string) => void;
  updateChapter: (idx: number, c: Partial<Chapter>) => void;
  addChapter: () => void;
  removeChapter: (idx: number) => void;
  moveChapter: (from: number, to: number) => void;
  setActiveChapter: (idx: number) => void;
  toggleCommentLike: (id: string) => void;
  patchComment: (id: string, patch: Partial<CommentItem>) => void;
  addComment: (text: string) => void;
  removeComment: (id: string) => void;
  reset: () => void;
}

const Store = createContext<StoreShape | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [story, setStory] = useState<StoryState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoryState>;
        return { ...demoStory(), ...parsed };
      }
    } catch {
      /* ignore corrupt saves */
    }
    return demoStory();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(story));
    } catch {
      /* quota */
    }
  }, [story]);

  const value = useMemo<StoreShape>(
    () => ({
      story,
      updateProfile: (p) => setStory((s) => ({ ...s, profile: { ...s.profile, ...p } })),
      updateSettings: (p) => setStory((s) => ({ ...s, settings: { ...s.settings, ...p } })),
      updateTitle: (t) => setStory((s) => ({ ...s, title: t })),
      updateChapter: (idx, c) =>
        setStory((s) => ({
          ...s,
          chapters: s.chapters.map((ch, i) => (i === idx ? { ...ch, ...c } : ch)),
        })),
      addChapter: () =>
        setStory((s) => ({
          ...s,
          chapters: [...s.chapters, newChapter(s.chapters.length + 1)],
          activeChapter: s.chapters.length,
        })),
      removeChapter: (idx) =>
        setStory((s) => {
          const chapters = s.chapters.filter((_, i) => i !== idx);
          return {
            ...s,
            chapters,
            activeChapter: Math.max(0, Math.min(s.activeChapter, chapters.length - 1)),
          };
        }),
      moveChapter: (from, to) =>
        setStory((s) => {
          const chapters = [...s.chapters];
          if (to < 0 || to >= chapters.length) return s;
          const [moved] = chapters.splice(from, 1);
          chapters.splice(to, 0, moved);
          return { ...s, chapters, activeChapter: to };
        }),
      setActiveChapter: (idx) => setStory((s) => ({ ...s, activeChapter: idx })),
      toggleCommentLike: (id) =>
        setStory((s) => ({
          ...s,
          comments: s.comments.map((c) =>
            c.id === id
              ? { ...c, liked: !c.liked }
              : { ...c, replies: c.replies.map((r) => (r.id === id ? { ...r, liked: !r.liked } : r)) },
          ),
        })),
      patchComment: (id, patch) =>
        setStory((s) => ({
          ...s,
          comments: s.comments.map((c) =>
            c.id === id
              ? { ...c, ...patch }
              : { ...c, replies: c.replies.map((r) => (r.id === id ? { ...r, ...patch } : r)) },
          ),
        })),
      addComment: (text) =>
        setStory((s) => ({
          ...s,
          comments: [
            {
              id: Math.random().toString(36).slice(2),
              author: {
                username: s.profile.username,
                name: s.profile.displayName,
                handle: `@${s.profile.username}`,
                avatar: s.profile.avatar,
              },
              text,
              likes: '0',
              time: 'baru',
              liked: false,
              replies: [],
              hasMoreReplies: false,
            },
            ...s.comments,
          ],
        })),
      removeComment: (id) =>
        setStory((s) => ({
          ...s,
          comments: s.comments.filter((c) => c.id !== id),
        })),
      reset: () => {
        localStorage.removeItem(STORAGE_KEY);
        setStory(demoStory());
      },
    }),
    [story],
  );

  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export function useStore() {
  const ctx = useContext(Store);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
