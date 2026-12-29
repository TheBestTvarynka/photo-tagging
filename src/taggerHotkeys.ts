import { Scope } from 'obsidian';

// Registers Ctrl+Shift+`key` to run `focus`. The combination types no text, so
// it works inside text fields too, e.g. to jump from one input to the other.
const registerFocusHotkey = (scope: Scope, key: string, focus: () => void) => {
    scope.register(['Ctrl', 'Shift'], key, () => {
        focus();
        return false;
    });
};

// Ctrl+Shift+S jumps to the person search.
export function registerFocusPersonSearchHotkey(scope: Scope, focusPersonSearch: () => void) {
    registerFocusHotkey(scope, 'S', focusPersonSearch);
}

// Ctrl+Shift+T jumps to the hashtag input.
export function registerFocusHashtagInputHotkey(scope: Scope, focusHashtagInput: () => void) {
    registerFocusHotkey(scope, 'T', focusHashtagInput);
}
