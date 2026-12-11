import test from 'node:test';
import assert from 'node:assert/strict';
import { createTourController } from '../src/control-tour.js';

function createFakeTimers() {
  let nextId = 1;
  const pending = new Map();
  return {
    setTimer(fn) {
      const id = nextId++;
      pending.set(id, fn);
      return id;
    },
    clearTimer(id) {
      pending.delete(id);
    },
    tick() {
      const entry = pending.entries().next();
      if (entry.done) return false;
      const [id, fn] = entry.value;
      pending.delete(id);
      fn();
      return true;
    },
    get size() {
      return pending.size;
    }
  };
}

test('tour runs steps in order and emits a completion turn', () => {
  const timers = createFakeTimers();
  const events = [];
  const ran = [];
  const tour = createTourController({
    steps: [
      { label: 'one', run: () => ran.push('one') },
      { label: 'two', run: () => ran.push('two') },
      { label: 'three', run: () => ran.push('three') }
    ],
    intervalMs: 10,
    dispatch: (event) => events.push(event),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer,
    now: () => 1234
  });

  assert.equal(tour.start(), true);
  assert.deepEqual(ran, ['one']);
  assert.equal(events[0].type, 'state');
  assert.equal(events[0].label, 'tour-start');
  assert.equal(events[1].type, 'step');
  assert.equal(events[1].label, 'one');

  assert.equal(timers.tick(), true);
  assert.deepEqual(ran, ['one', 'two']);
  assert.equal(timers.tick(), true);
  assert.deepEqual(ran, ['one', 'two', 'three']);
  assert.equal(timers.tick(), true);

  const complete = events.find((event) => event.label === 'tour-complete');
  assert.ok(complete);
  assert.equal(complete.type, 'turn');
  assert.equal(tour.isActive(), false);
  assert.equal(tour.getState().finished, true);
});

test('stop cancels pending steps and reports the reason', () => {
  const timers = createFakeTimers();
  const events = [];
  const tour = createTourController({
    steps: [{ label: 'one', run() {} }, { label: 'two', run() {} }],
    dispatch: (event) => events.push(event),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer
  });

  tour.start();
  assert.equal(timers.size, 1);
  assert.equal(tour.stop('user-input'), true);
  assert.equal(timers.size, 0);
  assert.equal(tour.isActive(), false);
  const stop = events.find((event) => event.label === 'tour-stop');
  assert.equal(stop.reason, 'user-input');
  assert.equal(tour.getState().stopReason, 'user-input');
});

test('a step returning false stops early and a throwing step reports an error', () => {
  const timers = createFakeTimers();
  const events = [];
  const early = createTourController({
    steps: [{ label: 'one', run: () => false }],
    dispatch: (event) => events.push(event),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer
  });
  early.start();
  assert.equal(early.isActive(), false);
  assert.equal(events.some((event) => event.reason === 'step-aborted'), true);

  const errorEvents = [];
  const broken = createTourController({
    steps: [{ label: 'bad', run: () => { throw new Error('nope'); } }],
    dispatch: (event) => errorEvents.push(event),
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer
  });
  broken.start();
  assert.equal(broken.isActive(), false);
  const error = errorEvents.find((event) => event.label === 'tour-error');
  assert.ok(error);
  assert.equal(error.message, 'nope');
});

test('start is idempotent while a tour is active', () => {
  const timers = createFakeTimers();
  const tour = createTourController({
    steps: [{ label: 'one', run() {} }, { label: 'two', run() {} }],
    setTimer: timers.setTimer,
    clearTimer: timers.clearTimer
  });
  assert.equal(tour.start(), true);
  assert.equal(tour.start(), false);
  tour.stop();
});
