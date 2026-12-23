import { useState } from 'react';
import { LockKeyhole, Mic, MicOff, Phone, PhoneOff, Plus, Speaker, Video, VideoOff } from 'lucide-react';
import type { WaCallState } from './types';
import { demoWaCall } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';

const STATUS_LABEL: Record<WaCallState['status'], string> = {
  incoming: 'Panggilan WhatsApp masuk',
  ringing: 'Memanggil…',
  calling: 'Memanggil…',
  connected: 'WhatsApp audio',
  ended: 'Panggilan berakhir',
};

export function WaCallGenerator() {
  const [s, setS] = useState<WaCallState>(() => demoWaCall());
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(false);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const patch = (p: Partial<WaCallState>) => setS((c) => ({ ...c, ...p }));
  const connected = s.status === 'connected';

  const control = (label: string, active: boolean, onClick: () => void, icon: React.ReactNode) => (
    <button type="button" onClick={onClick} aria-label={label} className="flex min-w-0 flex-col items-center gap-2 text-white">
      <span className={`flex h-[58px] w-[58px] items-center justify-center rounded-full transition-colors ${active ? 'bg-white text-[#111]' : 'bg-[#292a2d] text-white'}`}>{icon}</span>
      <span className="text-[11px] leading-none text-white/90">{label}</span>
    </button>
  );

  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-[#111214] text-white" style={{ fontFamily: 'var(--color-ios-font)' }}>
      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      <div className="flex flex-col items-center px-6 pt-[clamp(20px,6vh,54px)] text-center">
        <div className="text-[27px] font-semibold tracking-[-0.035em]">
          <Inline identity value={s.contactName} onCommit={(v) => patch({ contactName: v })} placeholder="Nama kontak" />
        </div>
        <div className="mt-2 text-[15px] text-white/65">
          <Inline value={connected ? s.duration : STATUS_LABEL[s.status]} onCommit={(v) => patch(connected ? { duration: v } : {})} placeholder={connected ? '00:42' : 'Memanggil…'} />
        </div>

        <div className="mt-[clamp(28px,7vh,60px)] h-[132px] w-[132px] overflow-hidden rounded-full bg-[#303236] ring-1 ring-white/10">
          {s.contactAvatar ? <img src={s.contactAvatar} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#53616a] to-[#242a2e] text-[52px] font-medium text-white">{(s.contactName || '?').slice(0, 1).toUpperCase()}</div>}
        </div>

        <div className="mt-7 flex items-center gap-1.5 text-[12px] text-white/55">
          <LockKeyhole size={12} strokeWidth={1.8} />
          <Inline value={s.encryptionNote} onCommit={(v) => patch({ encryptionNote: v })} placeholder="End-to-end encrypted" />
        </div>
      </div>

      <div className="mt-auto px-7 pb-[max(30px,6vh)]">
        <div className="mx-auto grid max-w-[330px] grid-cols-3 gap-x-5 gap-y-7">
          {control(muted ? 'Unmute' : 'Mute', muted, () => setMuted((v) => !v), muted ? <MicOff size={23} /> : <Mic size={23} />)}
          {control(speaker ? 'Speaker aktif' : 'Speaker', speaker, () => setSpeaker((v) => !v), <Speaker size={23} />)}
          {control(videoEnabled ? 'Matikan video' : 'Video', videoEnabled, () => { setVideoEnabled((v) => !v); patch({ callType: videoEnabled ? 'voice' : 'video' }); }, videoEnabled ? <VideoOff size={23} /> : <Video size={23} />)}
          {control('Tambah', false, () => {}, <Plus size={24} />)}
          <div className="flex flex-col items-center gap-2">
            <button type="button" onClick={() => patch({ status: s.status === 'ended' ? 'ringing' : 'ended' })} aria-label={s.status === 'ended' ? 'Panggil lagi' : 'Akhiri panggilan'} className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[#ff3b30] text-white shadow-[0_5px_18px_rgba(0,0,0,.35)] active:scale-95">
              {s.status === 'ended' ? <Phone size={25} /> : <PhoneOff size={25} />}
            </button>
            <span className="text-[11px] leading-none text-white/90">{s.status === 'ended' ? 'Panggil lagi' : 'Akhiri'}</span>
          </div>
          {control('Pesan', false, () => {}, <span className="text-[19px] font-medium">•••</span>)}
        </div>
      </div>
    </div>
  );
}
