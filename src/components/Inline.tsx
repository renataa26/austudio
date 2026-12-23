import { useEffect, useRef, useState } from 'react';
import { useSimulation } from './SimulationEditor';

/**
 * Text that becomes editable when clicked. While idle it renders as plain text,
 * so PNG export and screenshots stay clean.
 */
export function Inline({
  value,
  onCommit,
  placeholder = 'Tulis…',
  className = '',
  inputClassName = '',
  multiline = false,
  stop = true,
  as: Tag = 'span',
  identity = false,
}: {
  value: string;
  onCommit: (v: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  multiline?: boolean;
  /** stop pointer events from bubbling to the video (double-tap like) */
  stop?: boolean;
  as?: 'span' | 'div';
  identity?: boolean;
}) {
  const simulation = useSimulation();
  const displayValue = identity && simulation?.sim.contact ? (value.startsWith('@') ? '@' : '') + simulation.sim.contact.replace(/^@+/, '') : value;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setDraft(displayValue);
      requestAnimationFrame(() => {
        const el = ref.current;
        if (el) {
          el.focus();
          el.select();
        }
      });
    }
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const commit = () => {
    if (identity && simulation?.sim.contact) simulation.update({ contact: draft.replace(/^@+/, '') });
    else onCommit(draft);
    setEditing(false);
  };

  const swallow = (e: React.SyntheticEvent) => {
    if (stop) e.stopPropagation();
  };

  if (editing) {
    const shared = {
      value: draft,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
      onBlur: commit,
      onClick: swallow,
      onPointerDown: swallow,
      onDoubleClick: swallow,
      className: `editable-live ${className} ${inputClassName}`,
      placeholder,
    };
    return multiline ? (
      <textarea
        {...shared}
        ref={ref as React.RefObject<HTMLTextAreaElement>}
        rows={Math.max(1, Math.min(5, Math.ceil(draft.length / 34)))}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setEditing(false);
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) commit();
        }}
      />
    ) : (
      <input
        {...shared}
        ref={ref as React.RefObject<HTMLInputElement>}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') setEditing(false);
        }}
      />
    );
  }

  return (
    <Tag
      className={`editable-idle ${className}`}
      title="Klik untuk edit"
      onClick={(e) => {
        swallow(e);
        setEditing(true);
      }}
      onPointerDown={swallow}
      onDoubleClick={swallow}
    >
      {displayValue || <span className="opacity-50">{placeholder}</span>}
    </Tag>
  );
}
