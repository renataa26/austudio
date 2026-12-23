export interface TgMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  image: string | null;
}

export interface TgChatState {
  contactName: string;
  contactAvatar: string | null;
  contactStatus: string;
  messages: TgMessage[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newTgMessage(from: 'me' | 'them'): TgMessage {
  return { id: uid(), from, text: '', time: '21:14', image: null };
}

export function demoTgChat(): TgChatState {
  return {
    contactName: 'Aaron',
    contactAvatar: null,
    contactStatus: 'terakhir dilihat 5 menit lalu',
    messages: [
      { id: uid(), from: 'them', text: 'kamu udah pulang?', time: '21:02', image: null },
      { id: uid(), from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04', image: null },
      { id: uid(), from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05', image: null },
      { id: uid(), from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07', image: null },
      { id: uid(), from: 'them', text: 'nggak apa-apa. besok aku jemput jam 7 ya', time: '21:09', image: null },
    ],
  };
}
