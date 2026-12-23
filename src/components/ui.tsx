import type { ReactNode } from 'react';

export function Section({ title, icon, children, right }: { title: string; icon?: ReactNode; children: ReactNode; right?: ReactNode }) {  return (
    <section className="panel p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[13.5px] font-extrabold text-ink-900">
          {icon && <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blush-100 text-blush-600">{icon}</span>}
          {title}
        </h2>
        {right}
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="field-label flex items-baseline justify-between">
        {label}
        {hint && <span className="text-[10.5px] font-medium text-ink-500">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`text-input ${props.className ?? ''}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`text-input ${props.className ?? ''}`} />;
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[12.5px] font-semibold text-ink-700">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-[24px] w-[42px] shrink-0 rounded-full transition-colors ${checked ? 'bg-blush-500' : 'bg-blush-200'}`}
      >
        <span
          className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${checked ? 'left-[21px]' : 'left-[3px]'}`}
        />
      </button>
    </div>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, suffix }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; suffix?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <span className="field-label">{label}</span>
        <span className="text-[12px] font-bold tabular-nums text-blush-600">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-blush-100"
      />
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-xl bg-blush-50 p-1 ring-1 ring-blush-100">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-lg px-2 py-1.5 text-[12px] font-bold transition-all ${
            value === o.value ? 'bg-white text-blush-600 shadow-sm' : 'text-ink-500 hover:text-ink-700'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ColorSwatches({ colors, value, onChange }: { colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          className={`h-7 w-7 rounded-full ring-offset-2 transition-transform hover:scale-110 ${value === c ? 'ring-2 ring-blush-500' : 'ring-1 ring-black/10'}`}
          style={{ background: c }}
          aria-label={c}
        />
      ))}
    </div>
  );
}
