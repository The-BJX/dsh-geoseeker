/** Small, dependency-free UI atoms for the GeoSeeker panel. */
import { translate } from './i18n';

const h = React.createElement;

export function useLocale(ctx: any) {
  const [active, setActive] = React.useState(() => {
    try {
      return ctx.locale.getSnapshot().active as string;
    } catch {
      return 'en';
    }
  });
  React.useEffect(() => {
    let alive = true;
    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = ctx.locale.subscribe(() => {
        if (!alive) return;
        try {
          setActive(ctx.locale.getSnapshot().active);
        } catch { /* keep the last locale */ }
      });
    } catch { /* no locale service */ }
    return () => {
      alive = false;
      unsubscribe?.();
    };
  }, [ctx]);
  const t = (key: string, vars?: Record<string, string | number>) => translate(active, key, vars);
  return { active, t };
}

export function Spinner({ size = 14 }: { size?: number }) {
  return h('span', { className: 'gs-spinner', style: { width: size, height: size }, 'aria-hidden': true });
}

type IconProps = { size?: number; className?: string };
const svg = (props: IconProps, ...children: any[]) =>
  h('svg', {
    viewBox: '0 0 24 24',
    width: props.size ?? 16,
    height: props.size ?? 16,
    className: props.className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  }, ...children);

export const Icon = {
  Logo: (p: IconProps) => svg(p,
    h('path', { d: 'M12 21s6.5-5.2 6.5-11a6.5 6.5 0 1 0-13 0c0 5.8 6.5 11 6.5 11Z' }),
    h('circle', { cx: 12, cy: 10, r: 2.2 }),
    h('path', { d: 'M3.5 4.5 5 6M20.5 4.5 19 6M12 2v2' })),
  Play: (p: IconProps) => svg(p, h('path', { d: 'M8 5.5v13l10-6.5L8 5.5Z' })),
  Plus: (p: IconProps) => svg(p, h('path', { d: 'M12 5v14M5 12h14' })),
  Trash: (p: IconProps) => svg(p,
    h('path', { d: 'M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v5M14 11v5' })),
  Refresh: (p: IconProps) => svg(p,
    h('path', { d: 'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7' })),
  Book: (p: IconProps) => svg(p,
    h('path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5V5.5Z' }),
    h('path', { d: 'M8 7h8M8 11h6' })),
  Edit: (p: IconProps) => svg(p,
    h('path', { d: 'M4 20h4L19 9l-4-4L4 16v4Z' }),
    h('path', { d: 'm13.5 6.5 4 4' })),
  Search: (p: IconProps) => svg(p,
    h('circle', { cx: 11, cy: 11, r: 6.5 }), h('path', { d: 'm16 16 4.5 4.5' })),
  X: (p: IconProps) => svg(p, h('path', { d: 'M6 6l12 12M18 6 6 18' })),
  Check: (p: IconProps) => svg(p, h('path', { d: 'm5 12 4.5 4.5L19 7' })),
  Alert: (p: IconProps) => svg(p,
    h('path', { d: 'M12 3 2.8 20h18.4L12 3Z' }), h('path', { d: 'M12 9v5M12 17.2v.1' })),
  Copy: (p: IconProps) => svg(p,
    h('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
    h('path', { d: 'M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3' })),
  Upload: (p: IconProps) => svg(p,
    h('path', { d: 'M12 16V4M7 9l5-5 5 5M4 16v3h16v-3' })),
  MapPin: (p: IconProps) => svg(p,
    h('path', { d: 'M12 21s6.5-5.2 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.8 12 21 12 21Z' }),
    h('circle', { cx: 12, cy: 10, r: 2.2 })),
  Image: (p: IconProps) => svg(p,
    h('rect', { x: 3, y: 4, width: 18, height: 16, rx: 2 }),
    h('circle', { cx: 8.5, cy: 9, r: 1.3 }), h('path', { d: 'm3 16 5-5 4 4 2.5-2.5L21 19' })),
  Eye: (p: IconProps) => svg(p,
    h('path', { d: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z' }),
    h('circle', { cx: 12, cy: 12, r: 3 })),
  Sun: (p: IconProps) => svg(p,
    h('circle', { cx: 12, cy: 12, r: 4 }),
    h('path', { d: 'M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8' })),
  Camera: (p: IconProps) => svg(p,
    h('path', { d: 'M4 7h3l1.5-2h7L17 7h3v12H4V7Z' }), h('circle', { cx: 12, cy: 13, r: 3.6 })),
  Function: (p: IconProps) => svg(p,
    h('path', { d: 'M7 20c1.8 0 2.4-1.3 2.8-3l2.4-10c.4-1.7 1-3 2.8-3M6 10h8' })),
  Compass: (p: IconProps) => svg(p,
    h('circle', { cx: 12, cy: 12, r: 9 }), h('path', { d: 'm15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z' })),
  Link: (p: IconProps) => svg(p,
    h('path', { d: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.2 1.2' }),
    h('path', { d: 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.2-1.2' })),
  Fit: (p: IconProps) => svg(p,
    h('path', { d: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5' })),
  ZoomIn: (p: IconProps) => svg(p,
    h('circle', { cx: 11, cy: 11, r: 6.5 }), h('path', { d: 'M11 8v6M8 11h6m2 5 4.5 4.5' })),
  ZoomOut: (p: IconProps) => svg(p,
    h('circle', { cx: 11, cy: 11, r: 6.5 }), h('path', { d: 'M8 11h6m2 5 4.5 4.5' })),
  Chevron: (p: IconProps) => svg(p, h('path', { d: 'm6 9 6 6 6-6' })),
  More: (p: IconProps) => svg(p, h('path', { d: 'M5 12h.01M12 12h.01M19 12h.01' })),
  Settings: (p: IconProps) => svg(p,
    h('circle', { cx: 12, cy: 12, r: 3 }),
    h('path', { d: 'M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1' })),
  Maximize: (p: IconProps) => svg(p,
    h('path', { d: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5' })),
  Dot: (p: IconProps) => svg(p, h('circle', { cx: 12, cy: 12, r: 4, fill: 'currentColor', stroke: 'none' })),
};

export function Button({ children, onClick, variant = 'ghost', disabled, title, type = 'button', className = '', ariaLabel }: any) {
  return h('button', {
    type,
    className: `gs-button gs-button-${variant} ${className}`,
    onClick,
    disabled,
    title,
    'aria-label': ariaLabel,
  }, children);
}

export function IconButton({ label, onClick, children, disabled, variant = 'ghost', className = '' }: any) {
  return h('button', {
    type: 'button',
    className: `gs-icon-button gs-icon-button-${variant} ${className}`,
    onClick,
    disabled,
    title: label,
    'aria-label': label,
  }, children);
}

export function Modal({ title, children, footer, onClose, wide, fullscreen, closeLabel = 'Close' }: any) {
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  React.useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const body = contentRef.current?.querySelector('.gs-modal-body');
    const focusTarget = body?.querySelector<HTMLElement>('input, textarea, select, button')
      ?? contentRef.current?.querySelector<HTMLElement>('button');
    focusTarget?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      previous?.focus?.();
    };
  }, []);
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = contentRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return h('div', { className: 'gs-modal-backdrop', onPointerDown: event => { if (event.target === event.currentTarget) onClose?.(); } },
    h('div', { ref: contentRef, className: `gs-modal${wide ? ' gs-modal-wide' : ''}${fullscreen ? ' gs-modal-fullscreen' : ''}`, role: 'dialog', 'aria-modal': true, 'aria-label': title },
      h('div', { className: 'gs-modal-head' },
        h('h2', null, title),
        h(IconButton, { label: closeLabel, onClick: onClose }, h(Icon.X, { size: 16 }))),
      h('div', { className: 'gs-modal-body' }, children),
      footer ? h('div', { className: 'gs-modal-foot' }, footer) : null));
}

export function Field({ label, hint, children, inline }: any) {
  return h('label', { className: `gs-field${inline ? ' gs-field-inline' : ''}` },
    h('span', { className: 'gs-field-label' }, label),
    h('span', { className: 'gs-field-control' }, children),
    hint ? h('span', { className: 'gs-field-hint' }, hint) : null);
}

/** A numeric text input that keeps intermediate "-", "", and "0." while typing. */
export function DraftNumberInput({ value, onChange, min, max, placeholder, disabled }: any) {
  const [text, setText] = React.useState(() => (value === undefined || value === null ? '' : String(value)));
  const focused = React.useRef(false);
  React.useEffect(() => {
    if (!focused.current) setText(value === undefined || value === null ? '' : String(value));
  }, [value]);
  const commit = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') return;
    const number = Number(trimmed);
    if (!Number.isFinite(number)) return;
    let next = number;
    if (typeof min === 'number' && next < min) next = min;
    if (typeof max === 'number' && next > max) next = max;
    onChange(next);
  };
  return h('input', {
    type: 'text',
    inputMode: 'decimal',
    value: text,
    placeholder,
    disabled,
    onFocus: () => { focused.current = true; },
    onBlur: () => {
      focused.current = false;
      const number = Number(text);
      if (text.trim() === '' || !Number.isFinite(number)) {
        setText(value === undefined || value === null ? '' : String(value));
        return;
      }
      let next = number;
      if (typeof min === 'number' && next < min) next = min;
      if (typeof max === 'number' && next > max) next = max;
      setText(String(next));
      onChange(next);
    },
    onChange: event => {
      const raw = event.target.value;
      setText(raw);
      if (/^-?\d*(?:\.\d*)?(?:[eE][-+]?\d*)?$/.test(raw)) commit(raw);
    },
  });
}

export function Section({ title, actions, children, className = '' }: any) {
  return h('section', { className: `gs-section ${className}` },
    title || actions ? h('div', { className: 'gs-section-head' },
      title ? h('h3', null, title) : null,
      actions ? h('div', { className: 'gs-section-actions' }, actions) : null) : null,
    h('div', { className: 'gs-section-body' }, children));
}

export function SpinnerLabel({ label }: { label: string }) {
  return h('span', { className: 'gs-spinner-label' }, h(Spinner, null), label);
}

export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied' }: any) {
  const [copied, setCopied] = React.useState(false);
  return h(Button, {
    variant: 'ghost',
    className: 'gs-copy',
    title: copied ? copiedLabel : label,
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    },
  }, copied ? h(Icon.Check, { size: 14 }) : h(Icon.Copy, { size: 14 }));
}

function inline(text: string, key: string) {
  const nodes: any[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let index = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith('**')) {
      nodes.push(h('strong', { key: `${key}-b${index}` }, token.slice(2, -2)));
    } else if (token.startsWith('`')) {
      nodes.push(h('code', { key: `${key}-c${index}` }, token.slice(1, -1)));
    } else {
      const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      nodes.push(link
        ? h('a', { key: `${key}-a${index}`, href: link[2], target: '_blank', rel: 'noreferrer' }, link[1])
        : token);
    }
    last = match.index + token.length;
    index += 1;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes.length > 0 ? nodes : [text];
}

/** A deliberately small Markdown renderer for docs and node references. */
export function Markdown({ text }: { text: string }) {
  if (!text) return null;
  const blocks: any[] = [];
  const lines = String(text).split(/\r?\n/);
  let i = 0;
  let key = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('```')) {
      const language = line.slice(3).trim();
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(h('pre', { key: `code-${key++}`, className: 'gs-code', 'data-lang': language },
        h('code', null, code.join('\n'))));
      continue;
    }
    if (line.startsWith('#')) {
      const level = Math.min(4, (line.match(/^#+/) ?? ['#'])[0].length);
      const content = line.replace(/^#+\s*/, '');
      blocks.push(h(`h${level + 1}`, { key: `h-${key++}` }, inline(content, `h-${key}`)));
      i += 1;
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: any[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(h('li', { key: `li-${key++}` }, inline(lines[i].replace(/^\s*[-*]\s+/, ''), `li-${key}`)));
        i += 1;
      }
      blocks.push(h('ul', { key: `ul-${key++}` }, items));
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: any[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(h('li', { key: `oli-${key++}` }, inline(lines[i].replace(/^\s*\d+\.\s+/, ''), `oli-${key}`)));
        i += 1;
      }
      blocks.push(h('ol', { key: `ol-${key++}` }, items));
      continue;
    }
    if (line.trim() === '') {
      i += 1;
      continue;
    }
    const paragraph: string[] = [line];
    i += 1;
    while (i < lines.length && lines[i].trim() !== '' && !/^(#|```|\s*[-*]\s+|\s*\d+\.\s+)/.test(lines[i])) {
      paragraph.push(lines[i]);
      i += 1;
    }
    blocks.push(h('p', { key: `p-${key++}` }, inline(paragraph.join(' '), `p-${key}`)));
  }
  return h('div', { className: 'gs-markdown' }, blocks);
}

export function statusLabel(t: (key: string) => string, status?: string) {
  if (status === 'ok') return t('status.ready');
  if (status === 'error') return t('status.error');
  if (status === 'blocked') return t('status.error');
  return status ?? '';
}
