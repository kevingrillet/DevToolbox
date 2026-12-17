import { useI18n } from '../../i18n/I18nProvider';
import { Button } from '../../components/ui/Button';
import { Panel } from '../../components/ui/Panel';
import { Select } from '../../components/ui/Select';
import { useKeepAwakeStore } from './useKeepAwakeStore';

export default function KeepAwakePage() {
  const store = useKeepAwakeStore();
  return <KeepAwakeView {...store} />;
}

export function KeepAwakeView({
  minutes,
  setMinutes,
  status,
  running,
  start,
  stop,
  time,
}: ReturnType<typeof useKeepAwakeStore>) {
  const { t } = useI18n();
  return (
    <section aria-labelledby="awake-title">
      <h1 id="awake-title" className="text-2xl font-bold">
        {t('tools.keepAwake.title')}
      </h1>
      <p className="mt-2 text-sm text-fg-muted">{t('tools.keepAwake.description')}</p>
      <Panel className="mx-auto mt-8 max-w-md">
        <div className="flex flex-col gap-5 p-2">
          <div className="text-center">
            <span
              aria-hidden="true"
              className={
                status === 'active'
                  ? 'inline-block text-5xl motion-safe:animate-pulse'
                  : 'inline-block text-5xl'
              }
            >
              ☕
            </span>
            <div role="timer" className="my-4 font-mono text-4xl font-semibold">
              {time ?? t('tools.keepAwake.unlimited')}
            </div>
            <p role="status" className={status === 'active' ? 'text-success' : 'text-fg'}>
              {t(`tools.keepAwake.${status}`)}
            </p>
          </div>
          <Select
            label={t('tools.keepAwake.duration')}
            value={minutes}
            onChange={setMinutes}
            disabled={running}
            options={[15, 30, 60, 120, 0].map((n) => ({
              value: String(n),
              label: n === 0 ? t('tools.keepAwake.unlimited') : n < 60 ? n + ' min' : n / 60 + ' h',
            }))}
          />
          <Button disabled={status === 'unsupported'} onClick={running ? stop : start}>
            {t(running ? 'tools.keepAwake.stop' : 'tools.keepAwake.start')}
          </Button>
          <p className="text-sm text-fg-muted">{t('tools.keepAwake.hint')}</p>
        </div>
      </Panel>
    </section>
  );
}
