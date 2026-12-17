import { useEffect, useState } from 'react';
import { countdown } from './lib/countdown';

type Status = 'idle' | 'pending' | 'active' | 'paused' | 'failed' | 'finished' | 'unsupported';

export function useKeepAwakeStore() {
  const [minutes, setMinutes] = useState('30');
  const [deadline, setDeadline] = useState<number | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [status, setStatus] = useState<Status>(navigator.wakeLock ? 'idle' : 'unsupported');

  function start() {
    const duration = Number(minutes) * 60;
    setSeconds(duration);
    setDeadline(duration ? Date.now() + duration * 1000 : Infinity);
    setStatus('pending');
  }
  function stop() {
    setDeadline(null);
    setStatus('idle');
  }

  useEffect(() => {
    if (deadline === null) return;
    let lock: WakeLockSentinel | undefined;
    let generation = 0;
    function clearLock() {
      generation++;
      const previous = lock;
      lock = undefined;
      if (previous) void previous.release();
    }
    function end(reason: 'finished' | 'failed') {
      clearLock();
      setDeadline(null);
      setStatus(reason);
    }
    function tick() {
      const remaining = Math.ceil((deadline! - Date.now()) / 1000);
      if (remaining <= 0) {
        end('finished');
        return false;
      }
      setSeconds(remaining);
      return true;
    }
    async function sync() {
      clearLock();
      if (!tick()) return;
      if (document.hidden) {
        setStatus('paused');
        return;
      }
      const current = generation;
      setStatus('pending');
      try {
        const acquired = await navigator.wakeLock.request('screen');
        if (current !== generation || !tick()) {
          void acquired.release();
          return;
        }
        if (acquired.released) {
          end('failed');
          return;
        }
        lock = acquired;
        acquired.addEventListener(
          'release',
          () => {
            if (current !== generation) return;
            if (document.hidden) setStatus('paused');
            else end('failed');
          },
          { once: true },
        );
        setStatus('active');
      } catch {
        if (current === generation) end('failed');
      }
    }
    void sync();
    document.addEventListener('visibilitychange', sync);
    const timer = Number.isFinite(deadline) ? window.setInterval(tick, 1000) : undefined;
    return () => {
      document.removeEventListener('visibilitychange', sync);
      window.clearInterval(timer);
      clearLock();
    };
  }, [deadline]);
  return {
    minutes,
    setMinutes,
    status,
    running: deadline !== null,
    start,
    stop,
    time: minutes === '0' ? null : countdown(deadline === null ? Number(minutes) * 60 : seconds),
  };
}
