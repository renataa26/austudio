import { useContext } from 'react';
import type { Scene } from './data';
import { ctxOf, EditableImg, PhoneStatusBar } from './Screens';
import { Icon } from './icons';
import { InlineText, EditCtx } from './Inline';

/* ------------------------------------------------------------------ */
/* Ilustrasi langit + awan + bukit (dipakai Berita)                     */
/* ------------------------------------------------------------------ */

function SkyHills({ style, sheep }: { style?: React.CSSProperties; sheep?: boolean }) {
  return (
    <svg viewBox="0 0 375 812" preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', ...style }} aria-hidden>
      <defs>
        <linearGradient id="sky-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd4f5" />
          <stop offset=".55" stopColor="#d9eefb" />
          <stop offset=".72" stopColor="#f4fafd" />
        </linearGradient>
      </defs>
      <rect width="375" height="812" fill="url(#sky-g)" />
      <g fill="#ffffff">
        <ellipse cx="86" cy="120" rx="46" ry="20" />
        <ellipse cx="118" cy="108" rx="34" ry="18" />
        <ellipse cx="60" cy="112" rx="26" ry="14" />
        <ellipse cx="236" cy="210" rx="58" ry="24" />
        <ellipse cx="274" cy="196" rx="40" ry="22" />
        <ellipse cx="204" cy="200" rx="30" ry="16" />
      </g>
      <path d="M0 520 Q90 440 190 500 T375 470 V812 H0 Z" fill="#c9e58a" />
      <path d="M0 600 Q120 530 240 590 T375 570 V812 H0 Z" fill="#a8cf5f" />
      <path d="M0 690 Q140 620 260 680 T375 660 V812 H0 Z" fill="#7ba83a" />
      {sheep && (
        <g transform="translate(30 610)">
          <ellipse cx="14" cy="10" rx="14" ry="9" fill="#fff" />
          <circle cx="26" cy="6" r="5" fill="#f1f1f1" />
          <rect x="6" y="16" width="3" height="8" rx="1" fill="#555" />
          <rect x="20" y="16" width="3" height="8" rx="1" fill="#555" />
        </g>
      )}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* BeReal — layar kamera (2 foto: besar + kecil) dan layar post       */
/* ------------------------------------------------------------------ */

function BeRealPhoto({ s, big, inset }: { s: Scene; big?: boolean; inset?: boolean }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const b = s.bereal;
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#111', overflow: 'hidden' }}>
      <EditableImg src={b.photo} onPick={(v) => onUpdate((d) => { d.bereal.photo = v; })}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        fallback={<div style={{ width: '100%', height: '100%' }}><SkyHills /></div>} />
      {inset && (
        <div style={{ position: 'absolute', left: 14, top: 14, width: 92, height: 124, borderRadius: 14, border: '3px solid #111', overflow: 'hidden', background: '#222' }}>
          <EditableImg src={b.photoFront} onPick={(v) => onUpdate((d) => { d.bereal.photoFront = v; })}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            fallback={<div style={{ width: '100%', height: '100%' }}><SkyHills /></div>} />
        </div>
      )}
      {big && (
        <div style={{ position: 'absolute', right: 14, top: 14, width: 38, height: 38, borderRadius: '50%', background: 'rgba(90,90,90,.75)', display: 'grid', placeItems: 'center', color: '#fff' }}>
          <Icon name="xmark" size={18} />
        </div>
      )}
    </div>
  );
}

export function BeRealPostScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const b = s.bereal;
  const pill = { display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 14px', borderRadius: 99, background: 'rgba(60,60,60,.72)', color: '#fff', fontSize: 13.5, fontWeight: 700 } as const;
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      <div style={{ textAlign: 'center', fontSize: 26, fontWeight: 900, letterSpacing: '-.02em', paddingTop: 2 }}>BeReal.</div>
      <div style={{ padding: '10px 18px 12px', fontSize: 17, color: 'rgba(255,255,255,.55)', fontWeight: 500 }}>
        <InlineText value={b.caption} onChange={(v) => onUpdate((d) => { d.bereal.caption = v; })} placeholder="Add a caption..." />
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: '0 10px', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, borderRadius: 22, overflow: 'hidden' }}>
          <BeRealPhoto s={s} big inset />
          <div style={{ position: 'absolute', left: 12, right: 12, bottom: 12, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ ...pill, width: 36, padding: 0, justifyContent: 'center' }}><Icon name="user" size={17} /></span>
            <span style={pill}><Icon name="users" size={16} /> My Friends</span>
            <span style={pill}><Icon name="mute" size={16} /> Off</span>
            <span style={{ ...pill, width: 36, padding: 0, justifyContent: 'center' }}><Icon name="music" size={16} /></span>
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '18px 0 34px', fontSize: 20, fontWeight: 900, letterSpacing: '.04em' }}>
        SEND <Icon name="forward" size={20} strokeWidth={2.6} />
      </div>
    </div>
  );
}

export function BeRealCaptureScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const b = s.bereal;
  return (
    <div className="screen" style={{ background: '#000', color: '#fff' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      <div style={{ textAlign: 'center', fontSize: 22, fontWeight: 900, letterSpacing: '-.02em', paddingTop: 2 }}>BeReal.</div>
      <div style={{ textAlign: 'center', fontSize: 30, fontWeight: 800, fontVariantNumeric: 'tabular-nums', paddingTop: 2 }}>
        <InlineText value={b.countdown} onChange={(v) => onUpdate((d) => { d.bereal.countdown = v; })} placeholder="00:00" />
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: '14px 10px 0', display: 'flex' }}>
        <div style={{ position: 'relative', flex: 1, borderRadius: 22, overflow: 'hidden' }}>
          <BeRealPhoto s={s} big inset />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 16, textAlign: 'center', fontSize: 26, fontWeight: 900, textShadow: '0 2px 10px rgba(0,0,0,.5)' }}>BeReal.</div>
        </div>
      </div>
      <div style={{ height: 74 }} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Saldo — layar saldo bank & e-wallet (angka saldo bisa diganti)      */
/* ------------------------------------------------------------------ */

type BankStyle = {
  bg: string; headerText: string; accent: string; cardTop: string; cardText: string;
  app: string; cardLabel: string; prefix: string; menu: string[]; extra?: string;
};

const BANKS: Record<string, BankStyle> = {
  bca: { bg: 'linear-gradient(170deg,#0060af 0%,#004b8f 55%,#003a73 100%)', headerText: '#fff', accent: '#0060af', cardTop: 'linear-gradient(135deg,#8fd3f4,#4aa8e0)', cardText: '#0b2a4a', app: 'myBCA', cardLabel: 'Saldo Aktif', prefix: 'IDR', menu: ['Transfer', 'Bayar & Isi Ulang', 'Investasi', 'Lifestyle', 'Flazz', 'Cardless', 'Produk Perbankan', 'Proteksi'], extra: 'The New Gebyar Hadiah BCA' },
  gopay: { bg: 'linear-gradient(170deg,#00AED6 0%,#0089b8 60%,#006e96 100%)', headerText: '#fff', accent: '#00AED6', cardTop: '#ffffff', cardText: '#0b3b4a', app: 'GoPay', cardLabel: 'Saldo GoPay', prefix: 'Rp', menu: ['Top Up', 'Transfer', 'Tarik Tunai', 'Bayar', 'Tagihan', 'Pulsa', 'GoPay Coins', 'Explore'], extra: 'GoPay Coins: 12.500' },
  bri: { bg: 'linear-gradient(170deg,#00529C 0%,#004080 60%,#002f60 100%)', headerText: '#fff', accent: '#00529C', cardTop: 'linear-gradient(135deg,#7cc4ff,#2f7fd6)', cardText: '#fff', app: 'BRImo', cardLabel: 'Saldo', prefix: 'IDR', menu: ['Info Saldo', 'Transfer', 'QRIS', 'BRIVA', 'Top Up', 'Poin', 'Kartu', 'Lainnya'], extra: 'BRImo · Poin 1.250' },
  dana: { bg: 'linear-gradient(170deg,#118EEA 0%,#0b7bd1 60%,#095fa6 100%)', headerText: '#fff', accent: '#118EEA', cardTop: '#ffffff', cardText: '#0b2a4a', app: 'DANA', cardLabel: 'Saldo DANA', prefix: 'Rp', menu: ['Kirim', 'Minta', 'Top Up', 'Bayar', 'Scan QR', 'Tagihan', 'Pulsa', 'Semua'], extra: 'DANA Goals · Rp 500.000' },
  mandiri: { bg: 'linear-gradient(170deg,#003D79 0%,#00305f 60%,#002347 100%)', headerText: '#fff', accent: '#FFB81C', cardTop: 'linear-gradient(135deg,#f5c84c,#e8a400)', cardText: '#1a1a1a', app: "Livin' by Mandiri", cardLabel: 'Saldo', prefix: 'IDR', menu: ['Transfer', 'Bayar', 'Top Up', 'QRIS', 'Investasi', 'Asuransi', 'Kartu', 'Lainnya'], extra: 'Livin\' Poin 2.400' },
  bni: { bg: 'linear-gradient(170deg,#005E6A 0%,#004d57 60%,#003b43 100%)', headerText: '#fff', accent: '#F36F21', cardTop: '#ffffff', cardText: '#0b2a4a', app: 'wondr by BNI', cardLabel: 'Saldo', prefix: 'IDR', menu: ['Transfer', 'QRIS', 'Top Up', 'Tagihan', 'Investasi', 'Kartu', 'Poin', 'Semua'], extra: 'BNI Poin 1.820' },
  ovo: { bg: 'linear-gradient(170deg,#4C3494 0%,#3d2a7a 60%,#2e1f5e 100%)', headerText: '#fff', accent: '#4C3494', cardTop: '#ffffff', cardText: '#2e1f5e', app: 'OVO', cardLabel: 'Saldo OVO', prefix: 'Rp', menu: ['Transfer', 'Tarik', 'Top Up', 'Bayar', 'Scan QR', 'Tagihan', 'Pulsa', 'Semua'], extra: 'OVO Points 3.150' },
};

export function SaldoScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const st = BANKS[s.format] || BANKS.bca;
  const d = s.saldo;
  const isBca = s.format === 'bca';
  return (
    <div className="screen" style={{ background: st.bg, color: st.headerText }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: true }} iconColor="#fff" />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 18px 14px' }}>
        <div>
          <div style={{ fontSize: 11.5, fontWeight: 700, letterSpacing: '.06em', opacity: .8 }}>HALO,</div>
          <div style={{ fontSize: 17, fontWeight: 800, letterSpacing: '-.01em' }}>
            <InlineText value={d.name} onChange={(v) => onUpdate((x) => { x.saldo.name = v; })} placeholder="YOUR NAME" />
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12.5, fontWeight: 800, opacity: .92 }}>{st.app}</span>
          <span style={{ width: 34, height: 34, borderRadius: '50%', background: 'rgba(255,255,255,.22)', display: 'grid', placeItems: 'center' }}><Icon name="bell" size={17} /></span>
        </div>
      </div>

      {/* kartu saldo */}
      <div style={{ margin: '0 16px', borderRadius: 20, overflow: 'hidden', boxShadow: '0 16px 34px -16px rgba(0,0,0,.55)', flex: 'none' }}>
        <div style={{ background: st.cardTop, color: st.cardText, padding: '14px 16px 12px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 26, padding: '0 10px', borderRadius: 99, border: `1px solid ${isBca ? 'rgba(255,255,255,.85)' : 'rgba(0,0,0,.18)'}`, fontSize: 11.5, fontWeight: 700, color: isBca ? '#fff' : st.cardText }}>
            <Icon name="file" size={13} /> {isBca ? 'Lihat BCA ID' : st.app}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 13.5, fontWeight: 600 }}>
            {isBca ? 'Rekening: ' : 'No. '}
            <InlineText value={d.account} onChange={(v) => onUpdate((x) => { x.saldo.account = v; })} placeholder="000-000-0000" />
            <span style={{ opacity: .7 }}><Icon name="duplicate" size={14} /></span>
          </div>
        </div>
        <div style={{ background: '#fff', color: '#111', padding: '14px 16px 12px' }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: '#6b7280' }}>{st.cardLabel}</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ fontSize: 24, fontWeight: 800, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums', color: '#111' }}>
              <span style={{ fontSize: 15, fontWeight: 700, marginRight: 4, color: st.accent }}>{st.prefix}</span>
              <InlineText value={d.amount} onChange={(v) => onUpdate((x) => { x.saldo.amount = v; })} placeholder="10.000.000.000" />
            </div>
            <span style={{ color: '#6b7280' }}><Icon name="eye" size={19} /></span>
          </div>
          <div style={{ height: 1, background: '#e5e7eb', margin: '12px 0 10px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-around' }}>
            {[['file', isBca ? 'Mutasi Rekening' : 'Mutasi'], ['duplicate', isBca ? 'Rekening Lain' : 'Kartu Saya']].map(([ic, label]) => (
              <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 700, color: st.accent }}><Icon name={ic} size={15} /> {label}</span>
            ))}
          </div>
        </div>
      </div>

      {/* banner promo */}
      <div style={{ margin: '12px 16px 0', borderRadius: 14, padding: '10px 14px', background: isBca ? 'linear-gradient(100deg,#4aa8e0,#0060af)' : 'rgba(255,255,255,.16)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flex: 'none' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700 }}>
          <Icon name="gift" size={18} style={{ color: isBca ? '#ffd34d' : '#fff' }} />
          <InlineText value={st.extra || ''} onChange={() => {}} placeholder="" />
        </span>
        <span style={{ fontSize: 11.5, fontWeight: 700, opacity: .9, whiteSpace: 'nowrap' }}>Lihat <Icon name="forward" size={12} /></span>
      </div>

      {/* menu bawah */}
      <div style={{ marginTop: 14, flex: 1, minHeight: 0, background: '#fff', borderRadius: '22px 22px 0 0', color: '#111', padding: '16px 8px 10px', overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px 4px' }}>
          {st.menu.map((m, i) => (
            <div key={m} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 10.5, fontWeight: 600, color: '#374151', textAlign: 'center', lineHeight: 1.15, position: 'relative' }}>
              <span style={{ width: 44, height: 44, borderRadius: 14, background: `${st.accent}14`, color: st.accent, display: 'grid', placeItems: 'center' }}>
                <Icon name={['send', 'grid', 'chart', 'gift', 'file', 'bookmark', 'user', 'lock'][i % 8]} size={20} />
              </span>
              {m}
              {i === 1 && <span style={{ position: 'absolute', top: -2, right: 6, fontSize: 8, fontWeight: 800, background: '#f97316', color: '#fff', borderRadius: 99, padding: '1px 5px' }}>NEW</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Berita — TV live, Breaking News, Koran                              */
/* ------------------------------------------------------------------ */

export function NewsTvScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const n = s.news;
  return (
    <div className="screen" style={{ background: '#9fd4f5', color: '#111' }}>
      {n.image ? (
        <EditableImg src={n.image} onPick={(v) => onUpdate((d) => { d.news.image = v; })}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : <SkyHills sheep />}
      <PhoneStatusBar c={{ ...ctxOf(s), dark: false }} iconColor="#111" />
      {/* badge LIVE NEWS */}
      <div style={{ position: 'absolute', right: 16, top: 54, zIndex: 2, display: 'flex', alignItems: 'center', borderRadius: 8, overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,.25)', fontWeight: 900, fontSize: 15, letterSpacing: '.04em' }}>
        <span style={{ background: '#e01b24', color: '#fff', padding: '4px 8px', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#fff', display: 'inline-block' }} />LIVE
        </span>
        <span style={{ background: '#e9eef2', color: '#3a3f47', padding: '4px 8px' }}>NEWS</span>
      </div>
      <div style={{ position: 'absolute', left: 16, top: 54, zIndex: 2, fontSize: 12, fontWeight: 800, color: '#1f2a3a', background: 'rgba(255,255,255,.65)', padding: '5px 10px', borderRadius: 8 }}>
        <InlineText value={n.channel} onChange={(v) => onUpdate((d) => { d.news.channel = v; })} placeholder="MOONDELU NEWS" />
      </div>
      {/* lower third */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 120, zIndex: 2 }}>
        <div style={{ marginLeft: 14, display: 'inline-block', background: '#d62828', color: '#fff', fontSize: 13, fontWeight: 900, letterSpacing: '.06em', padding: '4px 16px 4px 12px', clipPath: 'polygon(0 0, 100% 0, 92% 100%, 0 100%)' }}>NEWS</div>
        <div style={{ background: '#f6f7f9', borderBottom: '5px solid #7a1a1f', padding: '10px 16px 12px', boxShadow: '0 10px 24px rgba(0,0,0,.28)' }}>
          <div style={{ fontSize: 17, fontWeight: 800, lineHeight: 1.2, color: '#111' }}>
            <InlineText as="div" multiline value={n.headline} onChange={(v) => onUpdate((d) => { d.news.headline = v; })} placeholder="Headline" />
          </div>
          <div style={{ fontSize: 12.5, lineHeight: 1.4, color: '#333', marginTop: 4 }}>
            <InlineText as="div" multiline value={n.text} onChange={(v) => onUpdate((d) => { d.news.text = v; })} placeholder="Detail berita" />
          </div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#7a1a1f', marginTop: 6 }}>
            <InlineText value={n.time} onChange={(v) => onUpdate((d) => { d.news.time = v; })} placeholder="19:41 WIB" />
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 92, background: '#6d8f2f' }} />
    </div>
  );
}

export function NewsBreakingScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const n = s.news;
  return (
    <div className="screen" style={{ background: '#9fd4f5', color: '#111' }}>
      {n.image ? (
        <EditableImg src={n.image} onPick={(v) => onUpdate((d) => { d.news.image = v; })}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      ) : <SkyHills />}
      <PhoneStatusBar c={{ ...ctxOf(s), dark: false }} iconColor="#111" />
      <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 18px', zIndex: 2 }}>
        <div style={{ position: 'relative', width: '100%', background: '#f7f8fa', borderRadius: 18, padding: '30px 16px 26px', textAlign: 'center', boxShadow: '0 14px 30px rgba(0,0,0,.22)' }}>
          <div style={{ position: 'absolute', top: -17, left: '50%', transform: 'translateX(-50%)', background: '#2f7fd6', color: '#fff', fontSize: 14, fontWeight: 900, fontStyle: 'italic', letterSpacing: '.03em', padding: '6px 18px', borderRadius: 10, whiteSpace: 'nowrap' }}>
            <InlineText value={n.badge} onChange={(v) => onUpdate((d) => { d.news.badge = v; })} placeholder="BREAKING NEWS" />
          </div>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#123a6b', lineHeight: 1.28 }}>
            <InlineText as="div" multiline value={n.title} onChange={(v) => onUpdate((d) => { d.news.title = v; })} placeholder="Headline" />
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.45, color: '#222', marginTop: 10 }}>
            <InlineText as="div" multiline value={n.body} onChange={(v) => onUpdate((d) => { d.news.body = v; })} placeholder="Isi berita" />
          </div>
          <div style={{ display: 'inline-block', marginTop: 16, background: '#2f7fd6', color: '#fff', fontSize: 14, fontWeight: 900, letterSpacing: '.03em', padding: '7px 22px', borderRadius: 99 }}>
            <InlineText value={n.button} onChange={(v) => onUpdate((d) => { d.news.button = v; })} placeholder="ACT NOW!" />
          </div>
        </div>
      </div>
      <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 8, padding: '0 18px 34px' }}>
        <span style={{ width: 22, height: 22, borderRadius: 5, background: '#1877f2', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 14 }}>f</span>
        <span style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,#f58529,#dd2a7b,#515bd4)', color: '#fff', display: 'grid', placeItems: 'center' }}><Icon name="camera" size={12} /></span>
        <span style={{ fontSize: 16, fontWeight: 800, color: '#1b1b1b' }}>
          <InlineText value={n.handle} onChange={(v) => onUpdate((d) => { d.news.handle = v; })} placeholder="breakingnewsinfo" />
        </span>
      </div>
    </div>
  );
}

export function NewsPaperScreen({ s }: { s: Scene }) {
  const onUpdate = useContext(EditCtx) ?? (() => {});
  const n = s.news;
  return (
    <div className="screen" style={{ background: '#fff', color: '#111', fontFamily: 'Georgia, "Times New Roman", serif' }}>
      <PhoneStatusBar c={{ ...ctxOf(s), dark: false }} iconColor="#111" />
      <div style={{ flex: 1, minHeight: 0, overflow: 'hidden', padding: '4px 16px 22px', display: 'flex', flexDirection: 'column' }}>
        <div style={{ textAlign: 'center', fontSize: 30, fontWeight: 900, letterSpacing: '.01em', borderBottom: '3px double #111', paddingBottom: 6 }}>
          <InlineText value={n.masthead} onChange={(v) => onUpdate((d) => { d.news.masthead = v; })} placeholder="THE DAILY NEWS" />
        </div>
        <div style={{ height: 150, margin: '12px 0', overflow: 'hidden', position: 'relative', flex: 'none' }}>
          <EditableImg src={n.image} onPick={(v) => onUpdate((d) => { d.news.image = v; })}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            fallback={<div style={{ position: 'relative', width: '100%', height: '100%' }}><SkyHills /></div>} />
        </div>
        <div style={{ textAlign: 'center', fontSize: 17, fontWeight: 800, lineHeight: 1.25, margin: '2px 0 10px' }}>
          <InlineText as="div" multiline value={n.title} onChange={(v) => onUpdate((d) => { d.news.title = v; })} placeholder="Judul berita" />
        </div>
        <div style={{ flex: 1, minHeight: 0, columnCount: 3, columnGap: 10, columnRule: '1px solid #bbb', fontSize: 9.5, lineHeight: 1.42, textAlign: 'justify', overflow: 'hidden' }}>
          <InlineText as="div" multiline value={n.columns} onChange={(v) => onUpdate((d) => { d.news.columns = v; })} placeholder="Isi kolom berita" />
        </div>
        <div style={{ height: 4, background: '#111', marginTop: 10, flex: 'none' }} />
      </div>
    </div>
  );
}
