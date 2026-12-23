import { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  BookMarkedIcon,
  DownloadIcon,
  MessageCircleIcon,
  PaletteIcon,
  PlusIcon,
  RotateCcwIcon,
  SmartphoneIcon,
  TrashIcon,
  UserIcon,
} from 'lucide-react';
import { useStore } from '../store';
import { Field, Section, Segmented, Slider, TextArea, TextInput, Toggle } from './ui';
import { ImagePicker } from './ImagePicker';
import { VerifiedBadge } from './TT';

export function EditorPanel({ captureRef }: { captureRef: React.RefObject<HTMLDivElement | null> }) {
  const {
    story,
    updateProfile,
    updateSettings,
    updateTitle,
    updateChapter,
    addChapter,
    removeChapter,
    moveChapter,
    setActiveChapter,
    reset,
  } = useStore();
  const { profile, settings, chapters, activeChapter } = story;
  const ch = chapters[activeChapter];
  const [exporting, setExporting] = useState(false);
  const [exportMsg, setExportMsg] = useState('');

  const exportPng = async () => {
    const node = captureRef.current;
    if (!node) return;
    setExporting(true);
    setExportMsg('');
    try {
      const dataUrl = await toPng(node, {
        pixelRatio: 3,
        cacheBust: true,
        style: { transform: 'none' },
        width: node.offsetWidth,
        height: node.offsetHeight,
      });
      const a = document.createElement('a');
      a.download = `au-${profile.username || 'post'}-ch${activeChapter + 1}.png`;
      a.href = dataUrl;
      a.click();
      setExportMsg('Tersimpan! Cek folder unduhan.');
    } catch (err) {
      setExportMsg('Gagal mengekspor: ' + (err instanceof Error ? err.message : 'unknown'));
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Section title="Profil AU" icon={<UserIcon size={14} />}>
        <ImagePicker
          label="Foto profil"
          value={profile.avatar}
          onChange={(v) => updateProfile({ avatar: v })}
        />
        <Field label="Username" hint="tanpa @">
          <TextInput value={profile.username} onChange={(e) => updateProfile({ username: e.target.value.replace(/^@+/, '') })} placeholder="au.aurora" />
        </Field>
        <Field label="Nama tampilan">
          <TextInput value={profile.displayName} onChange={(e) => updateProfile({ displayName: e.target.value })} placeholder="Aurora" />
        </Field>
        <Toggle checked={profile.verified} onChange={(v) => updateProfile({ verified: v })} label="Badge centang biru" />
      </Section>

      <Section title="Judul proyek" icon={<BookMarkedIcon size={14} />}>
        <TextInput value={story.title} onChange={(e) => updateTitle(e.target.value)} placeholder="AU · Aaron & Kirana" />
        <p className="text-[10.5px] leading-relaxed text-ink-500">
          Judul ini muncul di daftar chapter dan nama file ekspor. Setiap chapter punya judul, caption, angka engagement, dan gambar sendiri.
        </p>
      </Section>

      <Section
        title={`Chapter · ${chapters.length}`}
        icon={<BookMarkedIcon size={14} />}
        right={
          <button onClick={addChapter} className="flex items-center gap-1 rounded-lg bg-blush-100 px-2.5 py-1 text-[11.5px] font-bold text-blush-700 hover:bg-blush-200">
            <PlusIcon size={12} /> Tambah
          </button>
        }
      >
        <div className="flex flex-col gap-1.5">
          {chapters.map((c, i) => (
            <div
              key={c.id}
              onClick={() => setActiveChapter(i)}
              className={`group flex cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 transition-colors ${
                i === activeChapter ? 'bg-blush-100 ring-1 ring-blush-300' : 'bg-blush-50/60 hover:bg-blush-50'
              }`}
            >
              <span className={`w-4 text-[11px] font-extrabold ${i === activeChapter ? 'text-blush-600' : 'text-ink-500'}`}>{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink-900">{c.title || 'Tanpa judul'}</span>
              <span className="text-[10.5px] tabular-nums text-ink-500">{c.likes}</span>
              <button
                onClick={(e) => { e.stopPropagation(); moveChapter(i, i - 1); }}
                className="rounded p-0.5 text-ink-500 hover:text-blush-600 disabled:opacity-30"
                disabled={i === 0}
                aria-label="naik"
              >
                <ArrowUpIcon size={13} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); moveChapter(i, i + 1); }}
                className="rounded p-0.5 text-ink-500 hover:text-blush-600 disabled:opacity-30"
                disabled={i === chapters.length - 1}
                aria-label="turun"
              >
                <ArrowDownIcon size={13} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); removeChapter(i); }}
                className="rounded p-0.5 text-ink-500 hover:text-[#e11d48] disabled:opacity-30"
                disabled={chapters.length <= 1}
                aria-label="hapus"
              >
                <TrashIcon size={13} />
              </button>
            </div>
          ))}
        </div>

        {ch && (
          <div className="mt-1 flex flex-col gap-3 rounded-2xl border border-dashed border-blush-200 bg-white p-3">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-blush-500">
              Edit chapter {activeChapter + 1}
            </div>
            <ImagePicker
              label="Gambar chapter (thumbnail video)"
              value={ch.photo}
              name={ch.photoName}
              onChange={(v, n) => updateChapter(activeChapter, { photo: v, photoName: n })}
            />
            <Field label="Judul di layar">
              <TextInput value={ch.title} onChange={(e) => updateChapter(activeChapter, { title: e.target.value })} placeholder="Chapter 1 · Hujan Pertama" />
            </Field>
            <Field label="Caption">
              <TextArea value={ch.caption} onChange={(e) => updateChapter(activeChapter, { caption: e.target.value })} placeholder="Aaron nggak pernah percaya hal-hal kecil… #au" />
            </Field>
            <div className="grid grid-cols-2 gap-2.5">
              <Field label="Suka">
                <TextInput value={ch.likes} onChange={(e) => updateChapter(activeChapter, { likes: e.target.value })} placeholder="12.4K" />
              </Field>
              <Field label="Komentar">
                <TextInput value={ch.comments} onChange={(e) => updateChapter(activeChapter, { comments: e.target.value })} placeholder="842" />
              </Field>
              <Field label="Simpan">
                <TextInput value={ch.favorites} onChange={(e) => updateChapter(activeChapter, { favorites: e.target.value })} placeholder="300" />
              </Field>
              <Field label="Bagikan">
                <TextInput value={ch.shares} onChange={(e) => updateChapter(activeChapter, { shares: e.target.value })} placeholder="12" />
              </Field>
            </div>
            <Field label="Waktu unggah" hint="kosong = sembunyikan">
              <TextInput value={ch.posted} onChange={(e) => updateChapter(activeChapter, { posted: e.target.value })} placeholder="2-14" />
            </Field>
            <Field label="Nama musik">
              <TextInput value={ch.sound} onChange={(e) => updateChapter(activeChapter, { sound: e.target.value })} placeholder="original sound - au.aurora" />
            </Field>
            <div className="grid grid-cols-3 gap-2">
              <Toggle checked={ch.liked} onChange={(v) => updateChapter(activeChapter, { liked: v })} label="Disukai" />
              <Toggle checked={ch.favorited} onChange={(v) => updateChapter(activeChapter, { favorited: v })} label="Disimpan" />
              <Toggle checked={ch.following} onChange={(v) => updateChapter(activeChapter, { following: v })} label="Diikuti" />
            </div>
          </div>
        )}
      </Section>

      <Section title="Layar HP" icon={<SmartphoneIcon size={14} />}>
        <div className="grid grid-cols-2 gap-2.5">
          <Field label="Jam">
            <TextInput type="time" value={settings.clock} onChange={(e) => updateSettings({ clock: e.target.value })} />
          </Field>
          <Field label="Operator">
            <TextInput value={settings.operator} onChange={(e) => updateSettings({ operator: e.target.value })} />
          </Field>
        </div>
        <Slider label="Baterai" value={settings.battery} min={1} max={100} onChange={(v) => updateSettings({ battery: v })} suffix="%" />
        <Toggle checked={settings.wifi} onChange={(v) => updateSettings({ wifi: v })} label="Ikon Wi-Fi" />
        <Toggle checked={settings.showWatermark} onChange={(v) => updateSettings({ showWatermark: v })} label='Label "AU Studio" di layar' />
      </Section>

      <Section title="Ekspor" icon={<DownloadIcon size={14} />}>
        <button
          onClick={exportPng}
          disabled={exporting}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blush-500 to-blush-400 px-4 py-2.5 text-[13px] font-extrabold text-white shadow-lg shadow-blush-200 transition-transform hover:scale-[1.01] disabled:opacity-60"
        >
          <DownloadIcon size={15} />
          {exporting ? 'Mengekspor…' : 'Unduh PNG (layar HP)'}
        </button>
        {exportMsg && <p className="text-[11px] text-ink-500">{exportMsg}</p>}
        <button
          onClick={() => { if (confirm('Reset semua data dan kembali ke contoh AU?')) reset(); }}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-[12px] font-bold text-ink-500 ring-1 ring-blush-100 hover:text-blush-600"
        >
          <RotateCcwIcon size={13} /> Reset ke contoh
        </button>
      </Section>

      <Section title="Komentar" icon={<MessageCircleIcon size={14} />}>
        <div className="flex flex-col gap-2">
          {story.comments.slice(0, 3).map((c) => (
            <div key={c.id} className="flex items-start gap-2 rounded-lg bg-blush-50 p-2 text-[11.5px]">
              <span className="shrink-0 font-bold text-blush-600">{c.author.name.slice(0, 10)}</span>
              <span className="flex-1 text-ink-700 line-clamp-2">{c.text}</span>
              <span className="shrink-0 text-ink-500">{c.likes}</span>
            </div>
          ))}
        </div>
        <p className="text-[10.5px] leading-relaxed text-ink-500">
          Klik ikon komentar di layar HP, atau tab &quot;Komentar&quot; di atas untuk mengedit langsung.
        </p>
      </Section>

      <p className="px-1 text-[10.5px] leading-relaxed text-ink-500">
        Dibuat untuk mockup kreatif, AU, dan cerita fiksi. Bukan alat resmi TikTok dan tidak memposting apa pun ke akun asli.
      </p>
    </div>
  );
}
