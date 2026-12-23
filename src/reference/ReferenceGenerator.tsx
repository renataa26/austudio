import { useEffect, useId, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, AtSign, BatteryFull, Bell, Bookmark, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, Circle, Copy, Ellipsis, Heart, Home, Image, Lock, Menu, MessageCircle, Mic, Music2, Phone, Plus, Search, Send, Settings, Share2, Shield, Signal, Smile, Star, ThumbsUp, Trash2, User, Video, Wifi, X } from 'lucide-react';
import type { ReactNode } from 'react';
import { REFERENCE_META, referenceIds } from './referenceMeta';
import { useSimulation } from '../components/SimulationEditor';
import './reference.css';

export const isReferenceGenerator = (id: string) => referenceIds.has(id);
type Data = { name: string; handle: string; title: string; body: string; time: string; photo: string; avatar: string; rows: string; amount: string; location: string };
const initial: Data = { name: 'Nayla', handle: 'nayla.story', title: 'Cerita hari ini', body: 'Lagi menikmati hari ini ✨', time: '09:41', photo: '', avatar: '', rows: 'Alya\nDinda\nRaka\nNadia', amount: 'Rp 1.250.000,00', location: 'Jakarta, Indonesia' };
const key = (id: string) => 'au-reference-' + id;
function read(id: string): Data {
 try { return { ...initial, ...JSON.parse(localStorage.getItem(key(id)) || '{}') }; } catch { return initial; }
}
export function ReferenceEditor({ id }: { id: string }) {
 const [data, setData] = useState(() => read(id));
 const [notice, setNotice] = useState('');
 function update(patch: Partial<Data>) {
  const next = { ...data, ...patch }; setData(next);
  try { localStorage.setItem(key(id), JSON.stringify(next)); setNotice(''); } catch { setNotice('Penyimpanan penuh. Foto hanya tersedia selama halaman ini terbuka.'); }
  window.dispatchEvent(new CustomEvent('au-reference-change', { detail: { id, data: next } }));
 }
 function upload(field: 'photo' | 'avatar', file?: File) {
  if (!file) return;
  const reader = new FileReader(); reader.onload = () => update({ [field]: String(reader.result) }); reader.readAsDataURL(file);
 }
 const fields: [keyof Data, string][] = [['name','Nama karakter'],['handle','Nama pengguna'],['title','Judul'],['body','Isi teks'],['time','Jam'],['location','Lokasi'],['amount','Nominal contoh']];
 return <section className="panel mb-4 space-y-3 p-4">
  <h2 className="font-extrabold text-ink-900">Editor tampilan</h2>
  <p className="text-xs text-ink-500">Ubah isi mockup dan foto untuk generator ini.</p>
  {fields.map(([field,label]) => <label key={field} className="block text-xs font-semibold text-ink-600">{label}
   <input className="mt-1 w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm" value={data[field]} onChange={e => update({ [field]: e.target.value })}/></label>)}
  <label className="block text-xs font-semibold text-ink-600">Daftar (satu nama per baris)<textarea className="mt-1 w-full rounded-xl border border-blush-200 bg-white px-3 py-2 text-sm" rows={4} value={data.rows} onChange={e => update({ rows: e.target.value })}/></label>
  {(['photo','avatar'] as const).map(field => <label key={field} className="block text-xs font-semibold text-ink-600">{field === 'photo' ? 'Foto utama' : 'Foto profil'}<input className="mt-1 block w-full text-xs" type="file" accept="image/*" onChange={e => upload(field,e.target.files?.[0])}/>{data[field] && <button type="button" className="mt-1 text-pink-600" onClick={() => update({ [field]: '' })}>Hapus foto</button>}</label>)}
  {notice && <p className="text-xs text-rose-600">{notice}</p>}
  <button type="button" className="text-xs font-bold text-pink-600" onClick={() => update(initial)}>Reset tampilan</button>
 </section>;
}
function Landscape() {
 return <svg className="ref-land" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-label="Ilustrasi pemandangan">
  <rect width="400" height="300" fill="#a6d9ee"/><g fill="#f8fbf5"><path d="M30 95c-12 0-14-17 0-20 0-20 27-27 39-12 13-9 31-2 32 13 17-2 23 19 7 19z"/><path d="M249 70c-12 0-15-15-2-19 1-19 25-26 38-12 14-8 30-1 33 14 15-2 21 17 6 17z"/></g>
  <path d="M0 235Q80 140 170 208T400 177V300H0Z" fill="#83b875"/><path d="M0 248Q90 206 190 237T400 212V300H0Z" fill="#6da25c"/><path d="M0 277Q100 236 200 267T400 245V300H0Z" fill="#54894d"/>
 </svg>;
}
export function BrandIcon({ app, size = 26 }: { app: string; size?: number }) {
 const gradient = useId();
 const base = { width: size, height: size, viewBox: '0 0 40 40', 'aria-hidden': true as const };
 if (app === 'Instagram') return <svg {...base}><defs><linearGradient id={gradient} x2="0.9" y2="1"><stop stopColor="#7738b9"/><stop offset=".45" stopColor="#d82d82"/><stop offset=".8" stopColor="#f2603a"/><stop offset="1" stopColor="#ffbe45"/></linearGradient></defs><rect width="40" height="40" rx="10" fill={`url(#${gradient})`}/><rect x="8" y="8" width="24" height="24" rx="7" fill="none" stroke="white" strokeWidth="3"/><circle cx="20" cy="20" r="6" fill="none" stroke="white" strokeWidth="3"/><circle cx="28" cy="12" r="2" fill="white"/></svg>;
 if (app === 'WhatsApp') return <svg {...base}><rect width="40" height="40" rx="10" fill="#23c568"/><path d="M9 32l2-7a13 13 0 1 1 5 5z" fill="none" stroke="white" strokeWidth="2.5"/><path d="M15 13q2-2 4 4l-2 2q3 5 7 5l2-3 4 2q0 5-5 5-10-2-13-12z" fill="white"/></svg>;
 if (app === 'TikTok') return <svg {...base}><rect width="40" height="40" rx="9" fill="#101014"/><path d="M22 8v19a7 7 0 1 1-7-7v5a3 3 0 1 0 3 3V8zm0 0q1 9 10 9v5q-10-1-14-9" fill="#25f4ee" transform="translate(-1 1)"/><path d="M22 8v19a7 7 0 1 1-7-7v5a3 3 0 1 0 3 3V8zm0 0q1 9 10 9v5q-10-1-14-9" fill="#fe2c55" transform="translate(1 -1)"/><path d="M22 8v19a7 7 0 1 1-7-7v5a3 3 0 1 0 3 3V8zm0 0q1 9 10 9v5q-10-1-14-9" fill="white"/></svg>;
 if (app === 'X' || app.startsWith('X ') || app === 'Twitter') return <svg {...base}><rect width="40" height="40" rx="8" fill="#111"/><path d="M10 9h6l15 22h-6zm19 0h2L12 31h-2z" fill="white"/></svg>;
 if (app === 'Spotify') return <svg {...base}><rect width="40" height="40" rx="10" fill="#1ed760"/><circle cx="20" cy="20" r="14" fill="#121212"/><g fill="none" stroke="#1ed760" strokeWidth="2.5" strokeLinecap="round"><path d="M10 16q11-4 21 2"/><path d="M12 21q9-3 17 2"/><path d="M14 26q7-2 13 1"/></g></svg>;
 if (app === 'Telegram') return <svg {...base}><rect width="40" height="40" rx="10" fill="#229ed9"/><path d="M6 19l27-11-5 25-9-7-5 4 1-9 13-10-16 9z" fill="white"/></svg>;
 if (app === 'Discord') return <svg {...base}><rect width="40" height="40" rx="10" fill="#5865f2"/><path d="M13 12l4-2 1 2h4l1-2 4 2q5 7 5 15l-7 3-2-3 3-2q-6 3-12 0l3 2-2 3-7-3q0-8 5-15z" fill="white"/><ellipse cx="16" cy="21" rx="2" ry="2.5" fill="#5865f2"/><ellipse cx="24" cy="21" rx="2" ry="2.5" fill="#5865f2"/></svg>;
 if (app === 'Google') return <svg {...base}><rect width="40" height="40" rx="10" fill="white"/><path d="M31 20q0 10-11 12L17 27q7 2 9-5h-7v-5h12z" fill="#4285f4"/><path d="M20 32q-9 0-13-8l5-3q2 6 8 6z" fill="#34a853"/><path d="M7 24q-3-6 1-12l5 3q-3 5-1 8z" fill="#fbbc05"/><path d="M8 12q8-11 19-4l-4 4q-6-4-10 3z" fill="#ea4335"/></svg>;
 if (app === 'iMessage' || app === 'FaceTime') return <svg {...base}><rect width="40" height="40" rx="10" fill={app === 'FaceTime' ? '#32c759' : '#269ffa'}/>{app === 'FaceTime' ? <><rect x="8" y="13" width="17" height="14" rx="4" fill="white"/><path d="M24 17l8-5v16l-8-5z" fill="white"/></> : <path d="M32 19c0 7-6 11-13 11l-8 3 2-6c-8-7-3-19 7-19 7 0 12 5 12 11z" fill="white"/>}</svg>;
 if (app === 'BeReal') return <svg {...base}><rect width="40" height="40" rx="9" fill="#111"/><text x="20" y="25" textAnchor="middle" fill="white" fontSize="13" fontWeight="900">BeReal.</text></svg>;
 const colors: Record<string,string> = { iOS:'#707782', BCA:'#005cab' };
 return <span className="ref-brand" style={{ width:size,height:size,background:colors[app] || '#777',fontSize:size*.48 }}>{app === 'iMessage' ? <MessageCircle size={size*.65} fill="white"/> : app === 'FaceTime' ? <Video size={size*.65} fill="white"/> : app.slice(0,1)}</span>;
}

function Picture({ src, className = '' }: { src: string; className?: string }) {
 return <div className={'ref-picture ' + className}>{src ? <img src={src} alt="Foto pilihan"/> : <Landscape/>}</div>;
}
function Avatar({ src, name = '' }: { src: string; name?: string }) {
 return <span className="ref-avatar">{src ? <img src={src} alt=""/> : <User size={22}/>}<span className="sr-only">{name}</span></span>;
}
export function ReferenceGenerator({ id }: { id: string }) {
 const [d, setD] = useState(() => read(id));
 const sim = useSimulation()?.sim;
 useEffect(() => {
  const listener = (e: Event) => {
   const detail = (e as CustomEvent<{ id: string; data: Data }>).detail;
   if (detail.id === id) setD(detail.data);
  };
  window.addEventListener('au-reference-change', listener);
  return () => window.removeEventListener('au-reference-change', listener);
 }, [id]);
 const meta = REFERENCE_META.find(x => x.id === id)!;
 const rows = d.rows.split('\n').filter(Boolean);
 const time = sim?.overrides ? sim.clock : d.time;
 const name = sim?.contact || d.name;
 const avatar = <Avatar src={d.avatar} name={name}/>;
 const photo = <Picture src={d.photo}/>;
 const header = (title: string, right?: ReactNode) => <div className="ref-header"><ChevronLeft size={23}/><strong>{title}</strong><span>{right}</span></div>;
 const list = (follow = false) => <div className="ref-list">{rows.map((row,i) => <div className="ref-row" key={i}><Avatar src={d.avatar}/><div className="ref-grow"><b>{row}</b><small>{row.toLowerCase().replace(/\s/g,'.')}</small></div>{follow && <span className="ref-follow">{id === 'ig-following' ? 'Mengikuti' : 'Ikuti'}</span>}</div>)}</div>;
 let content: ReactNode;
 if (['ig-blocked','ig-followers','ig-following','ig-story-viewers'].includes(id)) {
  const title = ({'ig-blocked':'Akun Diblokir','ig-followers':'Pengikut','ig-following':'Mengikuti','ig-story-viewers':'Pemirsa story'} as Record<string,string>)[id];
  content = <>{header(title)}<div className="ref-search"><Search size={17}/> Cari</div>{list(id !== 'ig-blocked')}</>;
 } else if (id === 'ig-location') {
  content = <>{header(d.location)}<div className="ref-pad"><small>Lokasi</small><h2>{d.location}</h2><p>{rows.length} kiriman</p></div><div className="ref-grid">{rows.concat(rows,rows).map((r,i) => <Picture key={i} src={d.photo}/>)}</div></>;
 } else if (['ig-repost','ig-vote','ig-instant','ig-dm-story'].includes(id)) {
  content = <>{header(id === 'ig-instant' ? 'Instant' : name, <Video size={20}/>)}<div className="ref-pad"><div className="ref-row">{avatar}<div><b>{name}</b><small> · {time}</small></div></div><div className="ref-feature">{photo}</div><p>{d.body}</p>{id === 'ig-vote' && <div className="ref-poll">{rows.map((r,i) => <div key={i}>{r}</div>)}</div>}<div className="ref-actions"><Heart/><MessageCircle/><Send/><Bookmark/></div></div></>;
 } else if (['ios-gallery','ios-camera','bereal-camera'].includes(id)) {
  const camera = id !== 'ios-gallery';
  content = camera ? <div className="ref-camera"><div className="ref-camera-view">{photo}{id === 'bereal-camera' && <div className="ref-selfie">{<Picture src={d.avatar}/>}</div>}</div><div className="ref-camera-controls"><span>▣</span><i/><span>⟳</span></div><div className="ref-camera-modes">SLO-MO　 VIDEO　 <b>FOTO</b>　 POTRET</div></div> : <>{header('Foto', <span>•••</span>)}<div className="ref-pad"><h2>Perpustakaan</h2><small>Semua Foto</small></div><div className="ref-grid">{Array.from({length:24},(_,i) => <Picture key={i} src={d.photo}/>)}</div></>;
 } else if (['ios-lock','ios-home','ios-notifications'].includes(id)) {
  content = <div className="ref-wall">{photo}<div className="ref-wall-content"><small>{d.title}</small><h1>{time}</h1>{id === 'ios-home' ? <div className="ref-app-grid">{['Instagram','WhatsApp','TikTok','Spotify','Telegram','iMessage','Discord','Google'].map(a => <div key={a}><BrandIcon app={a} size={48}/><small>{a}</small></div>)}</div> : <div className="ref-notices">{rows.map((r,i) => <div key={i}>{avatar}<span><b>{r}</b><small>{d.body}</small></span></div>)}</div>}</div></div>;
 } else if (id === 'discord-profile') {
  content = <div className="ref-discord-card"><div className="ref-profile-banner"/><div className="ref-discord-body">{avatar}<h2>{name}</h2><small>{d.handle}</small><hr/><b>Tentang Saya</b><p>{d.body}</p><hr/><b>Member Sejak</b><p>{d.location}</p><b>Role</b><div className="ref-tags">{rows.map((r,i) => <span key={i}>{r}</span>)}</div></div></div>;
 } else if (id === 'x-profile-ios') {
  content = <>{header(name, <Search size={19}/>)}<div className="ref-x-banner">{photo}</div><div className="ref-x-body">{avatar}<div className="ref-x-edit">Edit profile</div><h2>{name}</h2><small>@{d.handle}</small><p>{d.body}</p><small>📍 {d.location}</small><div className="ref-x-counts"><b>{rows[0] || '120'} <small>Following</small></b><b>{rows[1] || '240'} <small>Followers</small></b></div></div><div className="ref-tabs">Posts　　 Replies　　 Media　　 Likes</div></>;
 } else if (id === 'tg-profile') {
  content = <>{header('Profil', <Ellipsis size={20}/>)}<div className="ref-profile">{avatar}<h2>{name}</h2><small>online</small><div className="ref-profile-actions"><MessageCircle/><Phone/><Video/></div></div><div className="ref-list"><div className="ref-row"><div><b>@{d.handle}</b><small>Username</small></div></div><div className="ref-row"><div><b>{d.body}</b><small>Bio</small></div></div></div><div className="ref-tabs">Media　　 File　　 Link</div><div className="ref-grid">{rows.concat(rows).map((r,i) => <Picture key={i} src={d.photo}/>)}</div></>;
 } else if (['ios-contact','wa-contact'].includes(id)) {
  content = <>{header(id === 'wa-contact' ? 'Kontak' : id === 'ios-contact' ? 'Kontak' : 'Profil', <span>•••</span>)}<div className="ref-profile">{avatar}<h2>{name}</h2><small>@{d.handle}</small><div className="ref-profile-actions"><Phone/><MessageCircle/><Video/></div></div><div className="ref-list"><div className="ref-row"><b>Nama</b><span>{name}</span></div><div className="ref-row"><b>Info</b><span>{d.body}</span></div><div className="ref-row"><b>Lokasi</b><span>{d.location}</span></div></div></>;
 } else if (id === 'tt-activity') {
  content = <>{header('Aktivitas', <Ellipsis size={20}/>)}<div className="ref-pad"><div className="ref-tabs">Semua　　 Suka　　 Komentar</div><h3>Terbaru</h3>{rows.map((r,i) => <div className="ref-row ref-activity-row" key={i}>{avatar}<div className="ref-grow"><b>{r}</b><small>{d.body} · {time}</small></div><Picture src={d.photo}/></div>)}</div></>;
 } else if (id === 'tt-repost') {
  content = <div className="ref-full-story">{photo}<div className="ref-story-head">{avatar}<b>{name} reposted</b><X size={21}/></div><div className="ref-story-text">{d.body}</div></div>;
 } else if (['tt-dm','tt-streak'].includes(id)) {
  content = <>{header(id === 'tt-activity' ? 'Aktivitas' : name, <Ellipsis size={20}/>)}<div className="ref-pad"><div className="ref-row">{avatar}<div><b>{name}</b><small>Aktif sekarang</small></div></div>{id === 'tt-streak' && <div className="ref-streak">🔥 <b>Streak</b><small>{d.title}</small></div>}{id === 'tt-repost' && <div className="ref-feature">{photo}</div>}<div className="ref-chat-bubble">{d.body}</div><small>{time}</small></div><div className="ref-compose"><Plus size={21}/><span>Kirim pesan...</span><Send size={20}/></div></>;
 } else if (id === 'tt-story') {
  content = <div className="ref-full-story">{photo}<div className="ref-story-head">{avatar}<b>{name}</b><X size={21}/></div><div className="ref-story-text">{d.body}</div></div>;
 } else if (id === 'x-image-reply') {
  content = <>{header('Post', <Ellipsis size={20}/>)}<div className="ref-pad"><div className="ref-row">{avatar}<div><b>{name}</b><small>@{d.handle}</small></div></div><p>{d.body}</p><div className="ref-feature">{photo}</div><small>{time}</small><div className="ref-actions"><MessageCircle/><Share2/><Heart/><Bookmark/></div><div className="ref-compose-inline">{avatar}<span>Post your reply</span></div></div></>;
 } else if (['google-search','tt-search'].includes(id)) {
  content = <><div className="ref-pad">{id === 'google-search' && <div className="ref-google">Google</div>}<div className="ref-search"><Search size={19}/> {d.title}</div></div><div className="ref-list">{rows.map((r,i) => <div className="ref-row" key={i}><Search size={19}/><div><b>{r}</b><small>{d.body}</small></div></div>)}</div></>;
 } else if (id === 'bca-balance') {
  content = <><div className="ref-bank-head">BCA mobile</div><div className="ref-pad"><div className="ref-bank-card"><small>Informasi Saldo</small><h2>{d.amount}</h2><p>{name}</p></div>{list()}</div></>;
 } else if (id === 'spotify-playlist') {
  content = <div className="ref-spotify"><div className="ref-album">{photo}</div><h2>{d.title}</h2><small>Oleh {name}</small><div className="ref-actions"><Music2/><Heart/><PlayIcon/></div>{rows.map((r,i) => <div className="ref-row" key={i}><span>{i+1}</span><div><b>{r}</b><small>{name}</small></div></div>)}</div>;
 } else if (id === 'facetime') {
  content = <div className="ref-full-story">{photo}<div className="ref-call-info"><h2>{name}</h2><p>FaceTime · {time}</p><div><Phone/><Video/><Mic/></div></div></div>;
 } else {
  content = <>{header(id === 'wa-ios' ? name : id === 'im-liquid' ? name : meta.name, <Video size={21}/>)}<div className="ref-pad"><small>{time}</small><div className="ref-chat-bubble">{d.body}</div><div className="ref-feature">{photo}</div></div><div className="ref-compose"><Plus size={20}/><span>Pesan</span><Mic size={20}/></div></>;
 }
 return <div className={'ref-screen ref-' + meta.app.toLowerCase().replace(/[^a-z]/g,'')}><div className="ref-status-space"/>{sim?.status !== false && <div className="ref-status"><b>{time}</b><span><Signal size={13}/>{sim?.wifi !== false && <Wifi size={13}/>}<BatteryFull size={19}/></span></div>}{content}</div>;
}
function PlayIcon() { return <span className="ref-play">▶</span>; }
