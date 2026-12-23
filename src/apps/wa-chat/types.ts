export interface WaMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  status: 'sent' | 'delivered' | 'read';
  reaction: string;
  image: string | null;
  imageName: string;
}

export interface WaChatState {
  contactName: string;
  contactAvatar: string | null;
  contactStatus: string;
  about: string;
  messages: WaMessage[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function newWaMessage(from: 'me' | 'them'): WaMessage {
  return {
    id: uid(),
    from,
    text: '',
    time: '10:30',
    status: 'read',
    reaction: '',
    image: null,
    imageName: '',
  };
}

export function demoWaChat(): WaChatState {
  return {
    contactName: 'Aaron',
    contactAvatar: null,
    contactStatus: 'online',
    about: 'Available',
    messages: [
      { id: uid(), from: 'them', text: 'Kamu sudah sampai rumah?', time: '21:02', status: 'read', reaction: '', image: null, imageName: '' },
      { id: uid(), from: 'me', text: 'Sudah, baru selesai mandi. Kenapa?', time: '21:04', status: 'read', reaction: '', image: null, imageName: '' },
      { id: uid(), from: 'them', text: 'Tidak apa-apa. Cuma mau memastikan kamu sampai dengan aman.', time: '21:05', status: 'read', reaction: '❤️', image: null, imageName: '' },
      { id: uid(), from: 'me', text: 'Kamu hari ini agak beda. Lagi ada masalah?', time: '21:07', status: 'read', reaction: '', image: null, imageName: '' },
      { id: uid(), from: 'them', text: 'Besok aku jemput jam 7, ya. Ada yang mau aku ceritakan.', time: '21:09', status: 'read', reaction: '', image: null, imageName: '' },
      { id: uid(), from: 'me', text: 'Oke. Sampai besok 🤍', time: '21:10', status: 'read', reaction: '', image: null, imageName: '' },
    ],
  };
}
