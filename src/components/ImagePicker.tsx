import { useRef } from 'react';
import { UploadIcon, TrashIcon } from 'lucide-react';

export function ImagePicker({
  value,
  name,
  onChange,
  label = 'Gambar',
}: {
  value: string | null;
  name?: string;
  onChange: (dataUrl: string | null, fileName: string) => void;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);

  const read = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => onChange(String(reader.result), file.name);
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="field-label">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => ref.current?.click()}
          aria-label={value ? `Ganti ${label}` : `Unggah ${label}`}
          className={`checker-bg relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl ring-1 ring-blush-100 ${
            value ? '' : 'bg-blush-50'
          }`}
        >
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <UploadIcon size={18} className="text-blush-400" />}
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => ref.current?.click()}
              className="rounded-lg bg-blush-100 px-3 py-1.5 text-[12px] font-bold text-blush-700 transition-colors hover:bg-blush-200"
            >
              {value ? 'Ganti' : 'Unggah'}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange(null, '')}
                className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-[12px] font-bold text-ink-500 ring-1 ring-blush-100 hover:text-blush-600"
              >
                <TrashIcon size={13} /> Hapus
              </button>
            )}
          </div>
          <span className="truncate text-[10.5px] text-ink-500">{name || 'PNG, JPG · rasio bebas'}</span>
        </div>
      </div>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) read(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}
