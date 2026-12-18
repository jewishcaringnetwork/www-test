import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
	MotionClock,
	PAUSE_KEY,
	readStoredPause,
	writeStoredPause,
} from './motion-clock.ts';

function stubStorage(): Storage {
	const data = new Map<string, string>();
	return {
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, v),
		removeItem: (k: string) => void data.delete(k),
	} as unknown as Storage;
}

function throwingStorage(): Storage {
	const boom = () => {
		throw new Error('blocked');
	};
	return {
		getItem: boom,
		setItem: boom,
		removeItem: boom,
	} as unknown as Storage;
}

describe('MotionClock', () => {
	it('sums small steps and clamps a long gap to maxStep', () => {
		const clock = new MotionClock();
		clock.tick(0);
		clock.tick(16);
		clock.tick(32);
		assert.ok(Math.abs(clock.time - 0.032) < 1e-9);
		clock.tick(32 + 5000);
		assert.ok(Math.abs(clock.time - 0.082) < 1e-9);
	});

	it('does not advance while paused and re-bases after resume', () => {
		const clock = new MotionClock();
		clock.tick(0);
		clock.tick(16);
		const before = clock.time;
		clock.pause('user');
		clock.tick(32);
		clock.tick(48);
		assert.equal(clock.time, before);
		clock.resume('user');
		clock.tick(5048);
		assert.equal(clock.time, before);
		clock.tick(5064);
		assert.ok(Math.abs(clock.time - (before + 0.016)) < 1e-9);
	});

	it('stays paused until every reason is released', () => {
		const clock = new MotionClock();
		clock.pause('user');
		clock.pause('offscreen');
		clock.resume('offscreen');
		assert.equal(clock.running, false);
		assert.equal(clock.has('user'), true);
		assert.equal(clock.has('offscreen'), false);
	});
});

describe('stored pause', () => {
	it('treats a throwing getter as not paused and swallows writes', () => {
		const getter = () => {
			throw new Error('blocked');
		};
		assert.equal(readStoredPause(getter), false);
		assert.doesNotThrow(() => writeStoredPause(getter, true));
	});

	it('survives storage whose methods throw', () => {
		const getter = () => throwingStorage();
		assert.equal(readStoredPause(getter), false);
		assert.doesNotThrow(() => writeStoredPause(getter, true));
		assert.doesNotThrow(() => writeStoredPause(getter, false));
	});

	it('round-trips true and false', () => {
		const storage = stubStorage();
		const getter = () => storage;
		writeStoredPause(getter, true);
		assert.equal(storage.getItem(PAUSE_KEY), '1');
		assert.equal(readStoredPause(getter), true);
		writeStoredPause(getter, false);
		assert.equal(storage.getItem(PAUSE_KEY), null);
		assert.equal(readStoredPause(getter), false);
	});
});
