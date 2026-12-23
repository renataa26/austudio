export interface PinItem {
  id: string;
  title: string;
  image: string | null;
  height: number;
}

export interface PinterestHomeState {
  title: string;
  items: PinItem[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

const GRADS = [
  'from-[#e60023] to-[#8c0015]',
  'from-[#ff8a8a] to-[#e60023]',
  'from-[#f5c6d0] to-[#e60023]',
  'from-[#8c0015] to-[#3d0009]',
  'from-[#ffd3e2] to-[#ff8a8a]',
  'from-[#3d0009] to-[#e60023]',
];

export function pinGrad(i: number) {
  return GRADS[i % GRADS.length];
}

export function demoPinterestHome(): PinterestHomeState {
  return {
    title: 'Untuk kamu',
    items: [
      { id: uid(), title: 'Ide AU hujan di halte', image: null, height: 200 },
      { id: uid(), title: 'Outfit chapter 3', image: null, height: 150 },
      { id: uid(), title: 'Aaron aesthetic', image: null, height: 240 },
      { id: uid(), title: 'Moodboard Kirana', image: null, height: 180 },
      { id: uid(), title: 'Payung kuning', image: null, height: 210 },
      { id: uid(), title: 'Quote romantis', image: null, height: 140 },
      { id: uid(), title: 'Setting rumah sakit', image: null, height: 190 },
      { id: uid(), title: 'Half up hair', image: null, height: 230 },
    ],
  };
}
