import { it, expect, vi, afterEach } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useKeepAwakeStore } from './useKeepAwakeStore';
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
async function setup() {
  const release = vi.fn();
  const request = vi.fn(async () => Object.assign(new EventTarget(), { release }));
  vi.stubGlobal('navigator', { wakeLock: { request } });
  const hook = renderHook(useKeepAwakeStore);
  await act(async () => hook.result.current.start());
  return { ...hook, release, request };
}
it('suspend puis reprend et respecte la fin de session en arrière-plan', async () => {
  vi.useFakeTimers();
  const { result, request, release } = await setup();
  const hidden = vi.spyOn(document, 'hidden', 'get');
  async function change(value: boolean) {
    hidden.mockReturnValue(value);
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
  }
  await change(true);
  expect(release).toHaveBeenCalledOnce();
  await change(false);
  expect(request).toHaveBeenCalledTimes(2);
  await change(true);
  vi.setSystemTime(Date.now() + 1800000);
  await change(false);
  expect(result.current.status).toBe('finished');
  expect(request).toHaveBeenCalledTimes(2);
});
it('libère à expiration', async () => {
  vi.useFakeTimers();
  const { result, release } = await setup();
  act(() => {
    vi.advanceTimersByTime(1800000);
  });
  expect(result.current.running).toBe(false);
  expect(release).toHaveBeenCalledOnce();
});
it('signale un refus', async () => {
  vi.stubGlobal('navigator', { wakeLock: { request: vi.fn().mockRejectedValue(new Error()) } });
  const { result } = renderHook(useKeepAwakeStore);
  await act(async () => result.current.start());
  expect(result.current.status).toBe('failed');
});
