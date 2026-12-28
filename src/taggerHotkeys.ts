import { Scope } from 'obsidian';

// Whether a key pressed in `target` types text. Uses `instanceOf` because the
// tagger may live in a popout, whose elements fail a plain `instanceof` check.
const isTextField = (target: EventTarget | null): boolean => {
    if (!(target && 'instanceOf' in target)) {
        return false;
    }

    const node = target as Node;
    return (
        node.instanceOf(HTMLInputElement) ||
        node.instanceOf(HTMLTextAreaElement) ||
        (node.instanceOf(HTMLElement) && node.isContentEditable)
    );
};

// Registers Shift+`key` to run `focus`. A text field keeps the key, so the
// capital letter can still be typed into it.
const registerFocusHotkey = (scope: Scope, key: string, focus: () => void) => {
    scope.register(['Shift'], key, (evt) => {
        if (isTextField(evt.target)) {
            return true;
        }

        focus();
        return false;
    });
};

// Shift+S jumps to the person search.
export function registerFocusPersonSearchHotkey(scope: Scope, focusPersonSearch: () => void) {
    registerFocusHotkey(scope, 'S', focusPersonSearch);
}

// Shift+T jumps to the hashtag input.
export function registerFocusHashtagInputHotkey(scope: Scope, focusHashtagInput: () => void) {
    registerFocusHotkey(scope, 'T', focusHashtagInput);
}
