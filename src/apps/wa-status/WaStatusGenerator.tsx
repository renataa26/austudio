import { AppGlyph } from '../../components/AppGlyph';
import { useState } from 'react';
import type { WaStatusState } from './types';
import { demoWaStatus } from './types';
import { StatusBar } from '../../components/StatusBar';
import { Inline } from '../../components/Inline';
import { ArrowLeftIcon, DotsIcon, HeartIcon } from '../../components/TT';

export function WaStatusGenerator() {
  const [s, setS] = useState<WaStatusState>(() => demoWaStatus());
  const patch = (p: Partial<WaStatusState>) => setS((c) => ({ ...c, ...p }));

  return (
    <div className="absolute inset-0 flex flex-col bg-[#0b141a] text-white">
      {/* status image / bg */}
      <div className="absolute inset-0" style={{ background: s.background }}>
        {s.image && <img src={s.image} alt="" className="h-full w-full object-cover" />}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40" />
      </div>

      <StatusBar settings={{ battery: 76, clock: '21:14', operator: 'XL Axiata', wifi: true, darkMode: true, showWatermark: false }} light />

      {/* WA status header */}
      <div className="relative z-30 flex items-center gap-2.5 px-3 pt-1">
        <ArrowLeftIcon size={20} />
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-[#25d366]">
          {s.contactAvatar ? (
            <img src={s.contactAvatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-white/25 text-[13px] font-bold">
              {(s.contactName || '?').slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[13px] font-semibold">
            <Inline identity value={s.contactName} onCommit={(v) => patch({ contactName: v })} placeholder="Nama kontak" />
          </div>
          <div className="text-[10.5px] text-white/80">
            <Inline value={s.timeAgo} onCommit={(v) => patch({ timeAgo: v })} placeholder="2 menit lalu" />
          </div>
        </div>
        <DotsIcon size={18} />
      </div>

      {/* text overlay */}
      <div className="relative z-20 mt-14 flex justify-center px-6">
        <div className="rounded-lg bg-black/30 px-4 py-3 backdrop-blur-sm">
          <Inline
            value={s.textOverlay}
            onCommit={(v) => patch({ textOverlay: v })}
            placeholder="Tulis teks status…"
            multiline
            inputClassName="!bg-black/80 !text-white text-center"
            className="text-[19px] font-semibold leading-snug"
          />
        </div>
      </div>

      {/* caption */}
      {s.caption && (
        <div className="relative z-20 mt-3 px-6 text-center text-[12px] text-white/90">
          <Inline value={s.caption} onCommit={(v) => patch({ caption: v })} placeholder="caption…" multiline />
        </div>
      )}

      {/* bottom reactions */}
      <div className="relative z-30 mt-auto bg-[#0b141a]/95 px-3 pb-6 pt-3">
        <div className="flex items-center justify-center gap-8 pb-1">
          <HeartIcon size={22} />
          <span className="text-[19px]"><AppGlyph glyph="↗️" /></span>
        </div>
      </div>
    </div>
  );
}
