import { it, expect, vi, afterEach } from 'vitest';
import { renderA11y } from '../../test/a11y';
import KeepAwakePage from './KeepAwakePage';
afterEach(() => vi.unstubAllGlobals());
it('permet le démarrage et l’arrêt au clavier', async () => {
  const release = vi.fn();
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      wakeLock: { value: { request: async () => Object.assign(new EventTarget(), { release }) } },
    }),
  );
  const { user, getByRole } = renderA11y(<KeepAwakePage />);
  await user.tab();
  expect(getByRole('combobox', { name: /Durée|Duration/ })).toHaveFocus();
  await user.tab();
  await user.keyboard('{Enter}');
  expect(getByRole('button', { name: /Arrêter|Stop/ })).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(release).toHaveBeenCalledOnce();
});
