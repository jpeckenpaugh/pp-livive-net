/**
 * Small, dependency-free scripted tour runner.
 *
 * A tour is an ordered list of `{ label, run }` steps. Steps run on a timer so
 * they can be stopped at any point (user input, API call, page teardown).
 * `run` may return `false` to stop the tour early. Nothing here touches the
 * DOM; games inject their own timer functions and event dispatcher.
 */
export function createTourController({
  steps = [],
  intervalMs = 900,
  dispatch = null,
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (id) => clearTimeout(id),
  onStart = null,
  onStop = null,
  now = () => Date.now()
} = {}) {
  let active = false;
  let index = 0;
  let timer = null;
  let label = null;
  let startedAt = null;
  let stopReason = null;
  let finished = false;

  function emit(detail) {
    if (typeof dispatch !== 'function') return;
    try {
      dispatch({ v: 1, ...detail });
    } catch {
      // A broken listener must never break the tour.
    }
  }

  function clearTimerHandle() {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
  }

  function complete() {
    clearTimerHandle();
    active = false;
    finished = true;
    index = steps.length;
    emit({
      type: 'turn',
      label: 'tour-complete',
      step: label,
      total: steps.length
    });
    if (typeof onStop === 'function') onStop('complete');
  }

  function scheduleNext() {
    if (!active) return;
    if (index >= steps.length) {
      complete();
      return;
    }
    const current = steps[index];
    index += 1;
    label = current?.label || `step-${index}`;
    let result;
    try {
      result = current?.run?.({ emit, index, total: steps.length });
    } catch (error) {
      emit({ type: 'state', label: 'tour-error', message: error?.message || String(error) });
      stop('error');
      return;
    }
    if (result === false) {
      stop('step-aborted');
      return;
    }
    if (!active) return;
    emit({ type: 'step', label, stepIndex: index - 1, total: steps.length });
    const delay = Number.isFinite(current?.delay) ? current.delay : intervalMs;
    timer = setTimer(scheduleNext, Math.max(0, delay));
  }

  function start() {
    if (active) return false;
    if (!steps.length) return false;
    active = true;
    finished = false;
    index = 0;
    label = null;
    stopReason = null;
    startedAt = now();
    emit({ type: 'state', label: 'tour-start', active: true, total: steps.length });
    if (typeof onStart === 'function') onStart();
    scheduleNext();
    return true;
  }

  function stop(reason = 'stop') {
    if (!active) return false;
    clearTimerHandle();
    active = false;
    stopReason = reason;
    emit({ type: 'state', label: 'tour-stop', active: false, reason });
    if (typeof onStop === 'function') onStop(reason);
    return true;
  }

  function getState() {
    return {
      active,
      finished,
      stepIndex: active ? Math.max(0, index - 1) : Math.min(index, steps.length),
      label,
      total: steps.length,
      startedAt,
      stopReason
    };
  }

  return {
    start,
    stop,
    getState,
    isActive: () => active,
    emit
  };
}
