export interface LiPost {
  id: string;
  author: string;
  role: string;
  time: string;
  text: string;
  likes: string;
  comments: string;
  reposts: string;
}

export interface LinkedInFeedState {
  name: string;
  headline: string;
  posts: LiPost[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoLinkedInFeed(): LinkedInFeedState {
  return {
    name: 'Kirana',
    headline: 'AU Writer · Content Creator',
    posts: [
      {
        id: uid(),
        author: 'Kirana',
        role: 'AU Writer · Content Creator',
        time: '2j',
        text: 'Menulis AU Aaron & Kirana mengajarkan aku satu hal: konsistensi itu lebih penting dari inspirasi. 3 chapter dalam 3 minggu, dan masih banyak yang harus ditulis. #writing #creativeprocess',
        likes: '1.2K',
        comments: '84',
        reposts: '12',
      },
      {
        id: uid(),
        author: 'Lira Wibowo',
        role: 'Editor di Publishing House',
        time: '5j',
        text: 'Split pengetahuan: cara membangun karakter yang terasa nyata. Mulai dari kebiasaan kecil, bukan latar belakang besar. Contoh: Aaron selalu membeli kopi yang sama tiap Senin. #writingtips',
        likes: '3.4K',
        comments: '210',
        reposts: '98',
      },
    ],
  };
}
