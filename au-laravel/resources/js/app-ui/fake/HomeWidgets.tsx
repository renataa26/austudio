import type { Scene } from './data';
import { Icon } from './icons';

/* ------------------------------------------------------------------ */
/* Widget iOS untuk Home Screen                                        */
/* small = 2 kolom, medium = 4 kolom. Semua tinggi 158px (logical).    */
/* ------------------------------------------------------------------ */

export const IOS_WIDGETS: Record<string, { name: string; span: 2 | 4 }> = {
  weather: { name: 'Weather', span: 4 },
  calendar: { name: 'Calendar', span: 2 },
  clock: { name: 'Clock', span: 2 },
  photos: { name: 'Photos', span: 2 },
  battery: { name: 'Battery', span: 2 },
  music: { name: 'Music', span: 4 },
};

export const IOS_WIDGET_KEYS = Object.keys(IOS_WIDGETS);

const R = 24;

function WeatherWidget({ w }: { w: Scene['widget'] }) {
  return (
    <div style={{ height: 158, borderRadius: R, background: 'linear-gradient(180deg,#3f95e6 0%,#0a58b8 100%)', color: '#fff', padding: '12px 16px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, fontWeight: 600 }}>{w.weatherCity}</span>
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
          <circle cx="9" cy="9" r="3.6" fill="#ffd34d" />
          <path d="M7.4 17.6h9.8a3.2 3.2 0 00.15-6.39 4.4 4.4 0 00-8.35-.55A3.4 3.4 0 007.4 17.6z" fill="#fff" />
        </svg>
      </div>
      <div style={{ fontSize: 42, fontWeight: 300, lineHeight: 1.05, marginTop: 2, letterSpacing: '-.02em' }}>{w.weatherTemp}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'auto', fontSize: 12 }}>
        <span style={{ fontWeight: 600 }}>{w.weatherCond}</span>
        <span style={{ opacity: .9 }}>{w.weatherHiLo}</span>
      </div>
    </div>
  );
}

function CalendarWidget({ w }: { w: Scene['widget'] }) {
  return (
    <div style={{ height: 158, borderRadius: R, background: '#fff', color: '#111', padding: '12px 14px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', boxShadow: '0 1px 3px rgba(0,0,0,.18)' }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#ff3b30', letterSpacing: '.05em' }}>{w.calendarTop}</span>
      <span style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-.02em' }}>{w.calendarDay}</span>
      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#ff3b30', flex: 'none' }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.calendarEvent1}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 10.5 }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#0a84ff', flex: 'none' }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.calendarEvent2}</span>
        </div>
      </div>
    </div>
  );
}

function ClockWidget({ w }: { w: Scene['widget'] }) {
  return (
    <div style={{ height: 158, borderRadius: R, background: '#0b0b0d', color: '#fff', padding: '10px 12px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box' }}>
      <svg width="98" height="98" viewBox="0 0 24 24" aria-hidden>
        <circle cx="12" cy="12" r="11" fill="#fff" />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="11.78" y="1.6" width=".44" height={i % 3 === 0 ? '1.7' : '1'} rx=".22" fill="#111" transform={`rotate(${i * 30} 12 12)`} />
        ))}
        <path d="M12 12V6.4" stroke="#111" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M12 12l4 2.4" stroke="#111" strokeWidth="1.35" strokeLinecap="round" />
        <path d="M12 13.4V16.6" stroke="#ff9f0a" strokeWidth=".6" strokeLinecap="round" />
        <circle cx="12" cy="12" r=".6" fill="#111" />
      </svg>
      <span style={{ fontSize: 11, fontWeight: 600, marginTop: 3 }}>{w.clockCity}</span>
    </div>
  );
}

function PhotosWidget({ s }: { s: Scene }) {
  const cells = [0, 1, 2, 3].map((i) => s.profile.grid?.[i]);
  const cols = ['#f3b0c3', '#9fc7e8', '#f4d58d', '#b7d7a8'];
  return (
    <div style={{ height: 158, borderRadius: R, background: '#fff', padding: '10px 10px 8px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', boxShadow: '0 1px 3px rgba(0,0,0,.18)' }}>
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '1fr 1fr', gap: 4 }}>
        {cells.map((src, i) => (
          <div key={i} style={{ borderRadius: 9, overflow: 'hidden', background: cols[i], display: 'grid', placeItems: 'center' }}>
            {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Icon name="image" size={16} style={{ color: 'rgba(0,0,0,.25)' }} />}
          </div>
        ))}
      </div>
      <span style={{ fontSize: 10.5, fontWeight: 700, color: '#111', letterSpacing: '.02em', marginTop: 5, textTransform: 'uppercase' }}>Memories</span>
    </div>
  );
}

function BatteryWidget({ w }: { w: Scene['widget'] }) {
  const pct = Math.max(0, Math.min(100, parseInt(w.batteryPct, 10) || 82));
  return (
    <div style={{ height: 158, borderRadius: R, background: '#fff', padding: '12px 14px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', boxShadow: '0 1px 3px rgba(0,0,0,.18)' }}>
      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.03em', color: '#6e6e73' }}>BATTERY</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
        <div style={{ position: 'relative', width: 30, height: 46, borderRadius: 8, border: '2px solid #7a7a80', padding: 2, boxSizing: 'border-box' }}>
          <span style={{ position: 'absolute', top: -5, left: '50%', transform: 'translateX(-50%)', width: 10, height: 4, borderRadius: 2, background: '#7a7a80' }} />
          <div style={{ width: '100%', height: `${pct}%`, borderRadius: 5, background: pct <= 20 ? '#ff3b30' : '#30d158', position: 'absolute', bottom: 2, left: 0, right: 0 }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <b style={{ fontSize: 22, fontWeight: 700, color: '#111', lineHeight: 1 }}>{w.batteryPct}%</b>
          <span style={{ fontSize: 10.5, color: '#6e6e73', marginTop: 2 }}>{w.batteryDevice}</span>
        </div>
      </div>
      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, color: '#6e6e73' }}>
        <Icon name="music" size={12} /> {w.batteryOther}
      </div>
    </div>
  );
}

function MusicWidget({ w }: { w: Scene['widget'] }) {
  return (
    <div style={{ height: 158, borderRadius: R, background: 'rgba(255,255,255,.22)', backdropFilter: 'blur(24px) saturate(160%)', color: '#fff', padding: '12px 14px', display: 'flex', gap: 12, boxSizing: 'border-box', boxShadow: '0 1px 2px rgba(0,0,0,.18)' }}>
      <div style={{ width: 112, height: 112, borderRadius: 14, overflow: 'hidden', background: 'linear-gradient(160deg,#ffd76a,#ff7a59 55%,#a2407d)', flex: 'none', display: 'grid', placeItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,.3)', flexDirection: 'column', gap: 6 }}>
        {w.musicCover ? (
          <img src={w.musicCover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : (
          <Icon name="music" size={34} style={{ color: 'rgba(255,255,255,.85)' }} />
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <b style={{ fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.musicTitle}</b>
        <span style={{ fontSize: 12.5, opacity: .82, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{w.musicArtist}</span>
        <div style={{ height: 3, borderRadius: 2, background: 'rgba(255,255,255,.28)', marginTop: 10, overflow: 'hidden' }}>
          <div style={{ width: /^\d+(\.\d+)?$/.test(w.musicProgress.trim()) ? `${Math.min(100, Number(w.musicProgress))}%` : w.musicProgress, height: '100%', background: '#fff', borderRadius: 2 }} />
        </div>
      </div>
    </div>
  );
}

export function IOSWidget({ kind, s }: { kind: string; s: Scene }) {
  const w = s.widget;
  switch (kind) {
    case 'weather': return <WeatherWidget w={w} />;
    case 'calendar': return <CalendarWidget w={w} />;
    case 'clock': return <ClockWidget w={w} />;
    case 'photos': return <PhotosWidget s={s} />;
    case 'battery': return <BatteryWidget w={w} />;
    case 'music': return <MusicWidget w={w} />;
    default: return null;
  }
}
