import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useSimulation } from './SimulationEditor';

const NATURAL_W = 397; // 375 screen + 2 * 11 padding
const NATURAL_H = 834; // 812 screen + 2 * 11 padding

export function PhoneFrame({ children, innerRef, showCharacter }: { children: ReactNode; innerRef?: React.Ref<HTMLDivElement>; showCharacter?: boolean }) {
  const sim = useSimulation()?.sim;
  const simulation = useSimulation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setScale(Math.min(1, el.clientWidth / NATURAL_W));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const screen = wrapRef.current?.querySelector('.phone-screen');
    if (!screen || !simulation) return;
    const images = Array.from(screen.querySelectorAll('img'));
    images.forEach((img, index) => {
      img.dataset.auPhotoIndex = String(index);
      img.title = 'Ketuk untuk mengganti foto';
      img.style.cursor = 'pointer';
      if (!img.dataset.auOriginalSrc) img.dataset.auOriginalSrc = img.src;
      const replacement = simulation.sim.photos[index];
      if (replacement) img.src = replacement;
      else if (img.dataset.auOriginalSrc) img.src = img.dataset.auOriginalSrc;
    });
    const activate = (event: Event) => {
      const img = (event.target as HTMLElement).closest('img[data-au-photo-index]') as HTMLImageElement | null;
      if (!img) return;
      event.preventDefault(); event.stopPropagation();
      const index = Number(img.dataset.auPhotoIndex);
      simulation.update({ selectedPhoto: index });
      if (photoInputRef.current) { photoInputRef.current.dataset.index = String(index); photoInputRef.current.click(); }
    };
    screen.addEventListener('click', activate, true);
    return () => screen.removeEventListener('click', activate, true);
  }, [simulation, sim?.photos]);

  return (
    <div ref={wrapRef} className="w-full" style={{ maxWidth: NATURAL_W }}>
      <div style={{ height: NATURAL_H * scale, width: NATURAL_W * scale, margin: '0 auto' }}>
        <div
          className="phone-frame p-[11px]"
          style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: NATURAL_W }}
        >
          <div ref={innerRef} className={`phone-screen h-[812px] w-[375px] bg-black ${sim ? `simulation-${sim.theme}` : ''}`}>
            {sim?.island !== false && <div className="dynamic-island" style={{ zIndex: 100 }} />}
            {children}
            {showCharacter && sim?.contact && <div className="absolute bottom-7 left-3 z-[90] rounded-full bg-pink-100 px-3 py-1 text-[11px] font-semibold text-pink-900 shadow">{sim.contact}</div>}
            {sim?.home !== false && <div className={`home-indicator ${sim?.theme === 'light' ? 'dark' : ''}`} style={{ zIndex: 100 }} />}
          </div>
          <input ref={photoInputRef} type="file" accept="image/*" className="hidden" onChange={event => {
            const file = event.target.files?.[0];
            const index = Number(event.target.dataset.index);
            if (file && Number.isFinite(index) && simulation) {
              const reader = new FileReader();
              reader.onload = () => simulation.update({ selectedPhoto: index, photos: { ...simulation.sim.photos, [index]: String(reader.result) } });
              reader.readAsDataURL(file);
            }
            event.target.value = '';
          }} />
        </div>
      </div>
    </div>
  );
}
