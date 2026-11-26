/** Documentation modal with the five host-rendered topics. */
import { Markdown, Modal, Button, Spinner, Icon } from './ui';

export function DocsView({ api, t, onClose, initialTopic = 'overview' }: any) {
  const [topic, setTopic] = React.useState(initialTopic);
  const [state, setState] = React.useState<any>({ status: 'loading' });
  React.useEffect(() => {
    let alive = true;
    setState({ status: 'loading' });
    api.docs(topic)
      .then((value: any) => { if (alive) setState({ status: 'ok', value }); })
      .catch((error: any) => { if (alive) setState({ status: 'error', error }); });
    return () => { alive = false; };
  }, [api, topic]);
  const tabs = [
    ['overview', t('docs.overview')],
    ['authoring', t('docs.authoring')],
    ['types', t('docs.types')],
    ['catalog', t('docs.catalog')],
    ['security', t('docs.security')],
  ];
  return <Modal title={t('docs.title')} wide onClose={onClose} closeLabel={t('common.close')}
    footer={<Button variant="subtle" onClick={onClose}>{t('common.close')}</Button>}>
    <div className="gs-docs">
      <nav className="gs-docs-nav">
        {tabs.map(([key, label]) => <button
          key={key}
          type="button"
          className={`gs-docs-tab${topic === key ? ' is-active' : ''}`}
          onClick={() => setTopic(key)}
        >{label}</button>)}
      </nav>
      <div className="gs-docs-body">
        {state.status === 'loading' ? <div className="gs-docs-loading"><Spinner size={18} />{t('common.loading')}</div> : null}
        {state.status === 'error' ? <div className="gs-error-box"><Icon.Alert size={15} />{state.error?.message ?? t('error.docs')}</div> : null}
        {state.status === 'ok' ? <Markdown text={state.value.markdown} /> : null}
      </div>
    </div>
  </Modal>;
}
