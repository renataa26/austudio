import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as RKeyboardEvent, ReactNode, RefObject, SyntheticEvent } from 'react';
import type { Scene } from './data';

/** Update scene (sama seperti panel kanan) — null di thumbnail/landing. */
export const EditCtx = createContext<((fn: (d: Scene) => void) => void) | null>(null);
export const useEditable = () => useContext(EditCtx) !== null;

/** Navigasi antar-template dalam satu tool (mis. Inbox → Chat, Chat → Inbox). Null di thumbnail. */
export const GoCtx = createContext<((format: string) => void) | null>(null);
export const useGo = () => useContext(GoCtx);

/**
 * Edit teks langsung di layar HP.
 * Tidak ada input yang selalu tampak: teks tampil apa adanya, lalu di-klik
 * sekali → berubah jadi input di tempat (tanpa garis tepi, font & warna sama),
 * blur / Enter → simpan. Dipakai di semua layar platform.
 */
export function InlineText({
  value, onChange, style, className, placeholder, as = 'span', editing, onEditingChange, multiline = false, hideOnEdit, onEnter,
}: {
  value: string;
  onChange: (v: string) => void;
  style?: CSSProperties;
  className?: string;
  placeholder?: string;
  as?: 'span' | 'div' | 'small' | 'b' | 'strong' | 'p';
  editing?: boolean;
  onEditingChange?: (v: boolean) => void;
  multiline?: boolean;
  hideOnEdit?: ReactNode;
  /** dipanggil saat Enter ditekan (mode composer interaktif) */
  onEnter?: () => void;
}) {
  const editable = useEditable();
  const [internal, setInternal] = useState(false);
  const isEditing = editable && (editing ?? internal);
  const setEditing = (v: boolean) => { setInternal(v); onEditingChange?.(v); };
  const onEnterRef = useRef(onEnter);
  onEnterRef.current = onEnter;
  const ref = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const valRef = useRef(value);
  valRef.current = value;

  useEffect(() => {
    if (!isEditing) return;
    const el = ref.current;
    if (!el) return;
    el.focus();
    const len = el.value.length;
    el.setSelectionRange(len, len);
    if (el instanceof HTMLTextAreaElement) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [isEditing]);

  // Escape membatalkan perubahan
  const startVal = useRef(value);
  const begin = (e: SyntheticEvent) => {
    if (!editable) return;
    e.stopPropagation();
    startVal.current = value;
    setEditing(true);
  };
  const doneRef = useRef<() => void>(() => {});
  doneRef.current = () => { if (valRef.current !== startVal.current) onChange(valRef.current); setEditing(false); };

  // Klik di luar input = selesai (blur programatik tidak selalu terpicu di dalam layar HP yang di-scale)
  useEffect(() => {
    if (!isEditing) return;
    const onDown = (ev: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      if (ev.target instanceof Node && el.contains(ev.target)) return;
      doneRef.current();
    };
    document.addEventListener('pointerdown', onDown, true);
    return () => document.removeEventListener('pointerdown', onDown, true);
  }, [isEditing]);

  if (isEditing) {
    const base: CSSProperties = {
      ...style, background: 'transparent', border: 0, outline: 0, padding: 0, margin: 0,
      font: 'inherit', color: 'inherit', width: '100%', resize: 'none', overflow: 'hidden',
      whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'block', caretColor: 'currentColor',
      boxShadow: 'inset 0 -1.5px 0 rgba(127,127,127,.55)',
    };
    const stop = (e: SyntheticEvent) => e.stopPropagation();
    const done = () => doneRef.current();
    const onKey = (e: RKeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onChange(startVal.current); setEditing(false); }
      if (!multiline && e.key === 'Enter') { e.preventDefault(); if (onEnterRef.current) { onEnterRef.current(); setEditing(false); } else done(); }
    };
    return multiline ? (
      <textarea
        ref={ref as RefObject<HTMLTextAreaElement>}
        className={className} style={base} rows={1} value={value}
        onChange={(e) => onChange(e.target.value)} onBlur={done} onKeyDown={onKey}
        onPointerDown={stop} onClick={stop} onFocus={stop}
      />
    ) : (
      <input
        ref={ref as RefObject<HTMLInputElement>}
        className={className} style={base} value={value}
        onChange={(e) => onChange(e.target.value)} onBlur={done} onKeyDown={onKey}
        onPointerDown={stop} onClick={stop} onFocus={stop}
      />
    );
  }

  const Tag = as as 'span';
  return (
    <Tag
      className={className}
      style={{ ...style, cursor: editable ? 'text' : undefined }}
      title={editable ? 'Click to edit' : undefined}
      onClick={begin}
    >
      {value || <span style={{ opacity: .45 }}>{placeholder || (editable ? '…' : '')}</span>}
      {hideOnEdit}
    </Tag>
  );
}

/** Bungkus elemen agar klik-nya tidak menembus ke handler lain (mis. pilih bubble). */
export function Stop({ children }: { children: ReactNode }) {
  return <span onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>{children}</span>;
}

