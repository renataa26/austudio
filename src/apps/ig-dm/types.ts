export interface IgDmMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  reaction: string;
  image: string | null;
}

export interface IgDmState {
  contactName: string;
  contactAvatar: string | null;
  contactStatus: string;
  messages: IgDmMessage[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newIgDmMessage(from: 'me' | 'them'): IgDmMessage {
  return { id: uid(), from, text: '', time: '21:14', reaction: '', image: null };
}

export function demoIgDm(): IgDmState {
  return {
    contactName: 'Aaron',
    contactAvatar: null,
    contactStatus: 'Active now',
    messages: [
      { id: uid(), from: 'them', text: 'kamu udah pulang?', time: '21:02', reaction: '', image: null },
      { id: uid(), from: 'me', text: 'udah, baru mandi. kenapa?', time: '21:04', reaction: '', image: null },
      { id: uid(), from: 'them', text: 'nggak papa, cuma mau mastiin kamu udah di rumah aja', time: '21:05', reaction: '❤️', image: null },
      { id: uid(), from: 'me', text: 'hmm kamu kenapa sih hari ini? biasanya nggak kayak gini', time: '21:07', reaction: '', image: null },
      { id: uid(), from: 'them', text: 'nggak apa-apa. besok aku jemput jam 7 ya', time: '21:09', reaction: '', image: null },
    ],
  };
}
