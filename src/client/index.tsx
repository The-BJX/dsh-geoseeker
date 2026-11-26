/** Browser half of GeoSeeker: one sidebar panel and its node canvas. */
import css from './styles.css';
import { GeoSeekerPanel } from './GeoSeekerPanel';
import { en, zh, NS } from './i18n';

const h = React.createElement;

function PanelIcon({ size, active }: any) {
  return h('svg', {
    viewBox: '0 0 24 24',
    width: size ?? 18,
    height: size ?? 18,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: active ? 2 : 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  },
  h('path', { d: 'M12 21s6-4.8 6-10.2A6 6 0 1 0 6 10.8C6 16.2 12 21 12 21Z' }),
  h('circle', { cx: 12, cy: 10.5, r: 2.1 }),
  h('path', { d: 'M3.5 4.2 5.2 5.9M20.5 4.2 18.8 5.9M12 2.2v2.1' }));
}

export const inject = ['slots', 'locale', 'connection'];

export function apply(ctx: any) {
  ctx.effect(() => ctx.locale.register(NS, { en, zh }), 'geoseeker: dictionaries');
  ctx.effect(() => {
    const element = document.createElement('style');
    element.dataset.geoseeker = '';
    element.textContent = css;
    document.head.appendChild(element);
    return () => element.remove();
  }, 'geoseeker: styles');
  const t = () => {
    try {
      return ctx.locale.bind(NS)('panel.label');
    } catch {
      return 'GeoSeeker';
    }
  };
  const Panel = () => h(GeoSeekerPanel, { ctx });
  ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
    name: 'sidebar.panellist',
    id: 'geoseeker',
    order: 20,
    label: t,
  }, PanelIcon));
  ctx.slots.inject('main', () => ctx.slots.register({
    name: 'main',
    key: 'geoseeker',
    locale: NS,
  }, Panel));
}
