export type PauseReason = 'user' | 'offscreen' | 'hidden' | 'reduced';

/**
 * A clock that only counts time while nothing is holding it paused. Reasons are
 * tracked separately so one (say, scrolling back on-screen) can't undo another
 * (the visitor's own pause).
 */
export class MotionClock {
	#reasons = new Set<PauseReason>();
	#time = 0;
	#last: number | null = null;
	readonly #maxStep: number;

	// The step cap keeps a returning tab from jumping or bursting cards.
	constructor(maxStep = 0.05) {
		this.#maxStep = maxStep;
	}

	pause(reason: PauseReason): void {
		this.#reasons.add(reason);
	}

	resume(reason: PauseReason): void {
		this.#reasons.delete(reason);
		// Forget the baseline so the paused gap isn't counted as elapsed time.
		if (this.#reasons.size === 0) this.#last = null;
	}

	has(reason: PauseReason): boolean {
		return this.#reasons.has(reason);
	}

	get running(): boolean {
		return this.#reasons.size === 0;
	}

	get time(): number {
		return this.#time;
	}

	tick(nowMs: number): number {
		if (!this.running) {
			this.#last = null;
			return this.#time;
		}
		if (this.#last !== null) {
			const step = Math.min((nowMs - this.#last) / 1000, this.#maxStep);
			this.#time += Math.max(step, 0);
		}
		this.#last = nowMs;
		return this.#time;
	}
}

export const PAUSE_KEY = 'jcn:hero-motion-paused';

// Storage is fetched lazily because merely touching localStorage can throw
// (blocked site data, some private modes); the animation must still work.
export function readStoredPause(getStorage: () => Storage): boolean {
	try {
		return getStorage().getItem(PAUSE_KEY) === '1';
	} catch {
		return false;
	}
}

export function writeStoredPause(
	getStorage: () => Storage,
	paused: boolean,
): void {
	try {
		const storage = getStorage();
		if (paused) storage.setItem(PAUSE_KEY, '1');
		else storage.removeItem(PAUSE_KEY);
	} catch {
		// Pause still works for this visit; it just won't be remembered.
	}
}
