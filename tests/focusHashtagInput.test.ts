import { TemporaryVault } from 'obsidian-integration-testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import {
    copyImage,
    getInputValue,
    getSuggestions,
    HASHTAG_INPUT,
    HASHTAG_LIST,
    isFocused,
    openImageInTagger,
    PERSON_INPUT,
    pressKey,
    typeInto,
} from './driver';
import { openTestVault } from './testVault';

describe('hashtag input hotkey', () => {
    let vault: TemporaryVault;

    beforeAll(async () => {
        vault = await openTestVault('focus-hashtag-input');
    });

    afterAll(async () => {
        await vault?.dispose();
    });

    const openFreshImage = async (name: string) => {
        const imagePath = `images/${name}.png`;
        await copyImage(vault, 'images/Clerk_Maxwell.png', imagePath);
        await openImageInTagger(vault, imagePath);
    };

    // Types without clicking the input first, so the text only lands there if
    // the hotkey focused it.
    const typeKeys = async (text: string) => {
        for (const key of text) {
            await pressKey(vault, key);
        }
    };

    it('focuses the hashtag input on Shift+T', async () => {
        await openFreshImage('hotkey-focus');
        expect(await isFocused(vault, HASHTAG_INPUT)).toBe(false);

        await pressKey(vault, 'T', ['Shift']);

        await expect.poll(() => isFocused(vault, HASHTAG_INPUT)).toBe(true);
        await typeKeys('trip');
        // The hotkey itself is not typed into the input.
        await expect.poll(() => getInputValue(vault, HASHTAG_INPUT)).toBe('trip');
        await expect
            .poll(async () => (await getSuggestions(vault, HASHTAG_LIST)).map((row) => row.label))
            .toEqual(['Create «trip»']);
    });

    it('types a capital T in a text field instead', async () => {
        await openFreshImage('hotkey-text-field');
        await typeInto(vault, PERSON_INPUT, 'a');

        await pressKey(vault, 'T', ['Shift']);

        await expect.poll(() => getInputValue(vault, PERSON_INPUT)).toBe('aT');
        expect(await isFocused(vault, PERSON_INPUT)).toBe(true);
        expect(await getInputValue(vault, HASHTAG_INPUT)).toBe('');
    });
});
