import { useEffect, useId, useState } from 'react';
import { FORMATS, FORMATS_BY_PLATFORM, PLATFORMS, formatName } from './data';
import type { FormatId, PlatformId } from './data';
import { BrandLogo } from './BrandLogo';
import { Icon } from './icons';

/** Logo moondelu: bulan sabit hitam dengan huruf M latin pink soft di tengah. */
export function MoonLogo({ size = 28, radius }: { size?: number; radius?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="moondelu"
      style={{ display: 'block', borderRadius: radius ?? size * 0.28, flex: 'none' }}>
      <defs>
        <mask id={`moon-${id}`}>
          <rect width="48" height="48" fill="#fff" />
          <circle cx="35" cy="12" r="16.5" fill="#000" />
        </mask>
      </defs>
      <rect width="48" height="48" rx="12" fill="#FFD1DC" />
      <circle cx="24" cy="25" r="19" fill="#111114" mask={`url(#moon-${id})`} />
      <path d="M12 34V22.5L17.6 29.5L23.2 22.5V34" fill="none" stroke="#FFD1DC" strokeWidth="2.9"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** True saat berjalan di APK Android (jembatan AUStudioNative ada). */
export function isNativeApp(): boolean {
  return typeof window !== 'undefined' && !!(window as unknown as { AUStudioNative?: unknown }).AUStudioNative;
}

/** True saat layar sempit (HP) — studio memakai layout aplikasi HP. */
export function useIsPhone(): boolean {
  const [phone, setPhone] = useState<boolean>(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 820px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 820px)');
    const fn = () => setPhone(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);
  return phone;
}

/** Tambahkan watermark "moondelu" di pojok kanan bawah PNG hasil export. */
export async function watermarkDataUrl(src: string): Promise<string> {
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('img load')); img.src = src; });
    const w = img.width, h = img.height;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (!ctx) return src;
    ctx.drawImage(img, 0, 0, w, h);
    const fs = Math.max(14, Math.round(w * 0.030));
    ctx.font = `800 ${fs}px -apple-system, 'Segoe UI', Arial, sans-serif`;
    const label = 'moondelu';
    const tw = ctx.measureText(label).width;
    const padX = fs * 0.55, padY = fs * 0.34;
    const bw = tw + padX * 2, bh = fs + padY * 2;
    const bx = w - bw - fs * 0.55, by = h - bh - fs * 0.55;
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = 'rgba(20,20,26,0.55)';
    const r = bh / 2;
    ctx.beginPath();
    ctx.moveTo(bx + r, by); ctx.lineTo(bx + bw - r, by); ctx.arcTo(bx + bw, by, bx + bw, by + r, r);
    ctx.lineTo(bx + bw, by + bh - r); ctx.arcTo(bx + bw, by + bh, bx + bw - r, by + bh, r);
    ctx.lineTo(bx + r, by + bh); ctx.arcTo(bx, by + bh, bx, by + bh - r, r);
    ctx.lineTo(bx, by + r); ctx.arcTo(bx, by, bx + r, by, r); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + padX, by + bh / 2 + fs * 0.04);
    return c.toDataURL('image/png');
  } catch { return src; }
}

/** Beranda HP: daftar semua tools; pilih tools → muncul pilihan template-nya. */
export default function ToolsHome({
  session, onOpenTool, onRequireAuth, onLogout,
}: {
  session: { email: string; name: string } | null;
  onOpenTool: (p: PlatformId, f?: FormatId) => void;
  onRequireAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
}) {
  const [picked, setPicked] = useState<PlatformId | null>(null);
  const tool = picked ? PLATFORMS.find((x) => x.id === picked) : null;
  const templates = picked ? (FORMATS_BY_PLATFORM[picked] || []).map((id) => FORMATS.find((f) => f.id === id)).filter(Boolean) as { id: FormatId; name: string; desc: string }[] : [];
  return (
    <div className="mob-home">
      <header className="mob-home-top">
        <div className="mob-brand">
          <MoonLogo size={32} />
          <b>moondelu</b>
        </div>
        {session ? (
          <button className="mob-round" title="Keluar" onClick={onLogout}><Icon name="user" size={17} /></button>
        ) : (
          <button className="fk-btn sm primary" onClick={() => onRequireAuth('login')}>Masuk</button>
        )}
      </header>

      <div className="mob-home-greet">
        <h1>Semua tools</h1>
        <p>{session ? `Halo, ${session.name}. Pilih tools untuk mulai.` : 'Masuk atau daftar dulu untuk membuka studio.'}</p>
      </div>

      <div className="mob-tools">
        {PLATFORMS.map((p) => (
          <button key={p.id} className="mob-tool" onClick={() => setPicked(p.id)}>
            <BrandLogo id={p.id} size={52} radius={15} />
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      <div className="mob-home-foot">
        <span>moondelu · {PLATFORMS.length} tools</span>
      </div>

      {picked && tool && (
        <div className="mob-sheet-bg" onClick={() => setPicked(null)}>
          <div className="mob-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mob-sheet-head">
              <div className="mob-sheet-title-tool">
                <BrandLogo id={tool.id} size={26} radius={8} />
                <b>{tool.name}</b>
              </div>
              <button className="mob-sheet-x" onClick={() => setPicked(null)}><Icon name="close" size={17} /></button>
            </div>
            <div className="mob-sheet-body">
              <p className="fk-hint" style={{ margin: '0 4px 10px' }}>Pilih template — {templates.length} tersedia</p>
              <div className="mob-tpl-grid">
                {templates.map((f) => (
                  <button key={f.id} className="mob-tpl-card" onClick={() => { const p = picked; setPicked(null); onOpenTool(p, f.id); }}>
                    <span className="mob-tpl-ico"><Icon name="file" size={18} /></span>
                    <span className="mob-tpl-name">{formatName(tool.id, f.id)}</span>
                    <span className="mob-tpl-desc">{f.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
