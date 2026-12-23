export interface WaStatusState {
  myName: string;
  myAvatar: string | null;
  contactName: string;
  contactAvatar: string | null;
  timeAgo: string;
  image: string | null;
  imageName: string;
  background: string;
  textOverlay: string;
  caption: string;
  views: string;
  viewers: { id: string; name: string; avatar: string | null; time: string }[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function demoWaStatus(): WaStatusState {
  return {
    myName: 'Kirana',
    myAvatar: null,
    contactName: 'Aaron',
    contactAvatar: null,
    timeAgo: '2 menit lalu',
    image: null,
    imageName: '',
    background: 'linear-gradient(160deg, #075e54 0%, #128c7e 50%, #25d366 100%)',
    textOverlay: 'hujan pertama bulan ini ☔',
    caption: '',
    views: '48',
    viewers: [
      { id: uid(), name: 'Kirana', avatar: null, time: '2 menit lalu' },
      { id: uid(), name: 'Lira', avatar: null, time: '5 menit lalu' },
      { id: uid(), name: 'Kimi', avatar: null, time: '8 menit lalu' },
      { id: uid(), name: 'Sera', avatar: null, time: '10 menit lalu' },
    ],
  };
}
