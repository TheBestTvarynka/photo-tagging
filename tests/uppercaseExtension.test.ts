import { evalInObsidian, TemporaryVault } from 'obsidian-integration-testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { ACTIVE_TAB_HEADER, copyImage, getContextMenuTitles, TAGGER_IMAGE } from './driver';
import { openTestVault } from './testVault';

// Cameras often write uppercase extensions, like `PA141866.JPG`.
const IMAGES = [
    { from: 'images/Albert_Einstein.jpg', to: 'images/PA141866.JPG' },
    { from: 'images/Albert_Einstein.jpg', to: 'images/PA141867.JPEG' },
    { from: 'images/Clerk_Maxwell.png', to: 'images/Screenshot.PNG' },
];

describe('image with an uppercase extension', () => {
    let vault: TemporaryVault;

    beforeAll(async () => {
        vault = await openTestVault('uppercase-extension');
        for (const { from, to } of IMAGES) {
            await copyImage(vault, from, to);
        }
    });

    afterAll(async () => {
        await vault?.dispose();
    });

    it.each(IMAGES.map(({ to }) => to))('opens %s in the tagger by the command', async (path) => {
        await evalInObsidian({
            input: { path, imageSelector: TAGGER_IMAGE },
            callback: async ({ app, path, imageSelector, lib: { waitUntil } }) => {
                const file = app.vault.getFileByPath(path);
                if (!file) {
                    throw new Error(`File not found: ${path}`);
                }

                await app.workspace.getLeaf('tab').openFile(file, { active: true });
                await waitUntil({
                    predicate: () => app.workspace.getActiveFile()?.path === path,
                    message: 'Image was not opened',
                });

                const ran = app.commands.executeCommandById(
                    'photo-tagging:open-active-image-in-tagger',
                );
                if (!ran) {
                    throw new Error('The command is not available for the image');
                }

                await waitUntil({
                    predicate: () => {
                        const image = document.querySelector<HTMLImageElement>(imageSelector);
                        return image !== null && image.complete && image.naturalWidth > 0;
                    },
                    message: 'Tagger image did not load',
                });
            },
            vaultPath: vault.path,
        });
    });

    it('shows the menu item for the tab of the image', async () => {
        const path = IMAGES[0].to;
        await evalInObsidian({
            input: { path },
            callback: async ({ app, path, lib: { waitUntil } }) => {
                const file = app.vault.getFileByPath(path);
                if (!file) {
                    throw new Error(`File not found: ${path}`);
                }

                await app.workspace.getLeaf('tab').openFile(file, { active: true });
                await waitUntil({
                    predicate: () => app.workspace.getActiveFile()?.path === path,
                    message: 'Image was not opened',
                });
            },
            vaultPath: vault.path,
        });

        expect(await getContextMenuTitles(vault, ACTIVE_TAB_HEADER)).toContain('Open in tagger');
    });
});
