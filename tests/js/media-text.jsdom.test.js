/**
 * Tests for the media-text interactive store.
 *
 * Removed together with the `block-extension` example during init.
 */

/**
 * External dependencies
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * WordPress dependencies
 */
import { store, getContext, getElement } from '@wordpress/interactivity';

vi.mock('@wordpress/interactivity', () => ({
	store: vi.fn(),
	getContext: vi.fn(),
	getElement: vi.fn(),
}));

/**
 * Load the module and return the definition it handed to store().
 *
 * @return {Promise<Object>} Store definition.
 */
const loadStore = async () => {
	vi.resetModules();
	await import('../../src/js/frontend/modules/media-text');

	const [namespace, definition] = store.mock.calls.at(-1);
	expect(namespace).toBe('elementary/media-text');

	return definition;
};

/**
 * Give the store a region with a video in it.
 *
 * @return {Object} Spy on the video's play().
 */
const renderVideo = () => {
	const ref = document.createElement('div');
	ref.innerHTML = '<video></video>';
	getElement.mockReturnValue({ ref });

	return vi.spyOn(ref.querySelector('video'), 'play').mockResolvedValue();
};

describe('media-text interactive store', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('registers the elementary/media-text store', async () => {
		await loadStore();

		expect(store).toHaveBeenCalledTimes(1);
	});

	it('play() marks the context as playing', async () => {
		const context = { isPlaying: false };
		getContext.mockReturnValue(context);

		const { actions } = await loadStore();
		actions.play();

		expect(context.isPlaying).toBe(true);
	});

	it('playVideo() plays the video once and resets the flag', async () => {
		const play = renderVideo();
		const context = { isPlaying: true };
		getContext.mockReturnValue(context);

		const { callbacks } = await loadStore();
		callbacks.playVideo();

		expect(play).toHaveBeenCalledTimes(1);
		expect(context.isPlaying).toBe(false);
	});

	it('playVideo() does nothing while not playing', async () => {
		const play = renderVideo();
		getContext.mockReturnValue({ isPlaying: false });

		const { callbacks } = await loadStore();
		callbacks.playVideo();

		expect(play).not.toHaveBeenCalled();
	});

	it('playVideo() tolerates a region without a video element', async () => {
		const context = { isPlaying: true };
		getContext.mockReturnValue(context);
		getElement.mockReturnValue({ ref: document.createElement('div') });

		const { callbacks } = await loadStore();
		expect(() => callbacks.playVideo()).not.toThrow();
		expect(context.isPlaying).toBe(false);
	});
});
