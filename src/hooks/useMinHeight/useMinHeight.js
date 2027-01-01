import {
    useLayoutEffect,
    useRef
} from 'react';
import { debounce } from 'throttle-debounce';

// Applies `minHeight` to the element, removes it after the `timeout` and saves the height of the element in
// `localStorage` whenever it changes. Returns a function to stop that.
const attachToElement = function ({
    element,
    storageKey,
    minHeight,
    timeout
}) {
    element.style.minHeight = minHeight + 'px';

    // Removing min-height after a timeout.
    // The `timeout` parameter has a default value as well in case someone doesn't pass a value for it and utilizes
    // this function without understanding potential side-effects of some combinations of the parameters for the
    // functionality.
    let timer = null;
    if (timeout) {
        timer = setTimeout(() => {
            element.style.minHeight = '';
        }, timeout);
    }

    // Debounce the saving of the height to localStorage
    const saveHeight = debounce(350, (newHeight) => {
        localStorage.setItem(storageKey, String(newHeight));
    });

    // Observe height change for the DOM element and save it in localStorage when the height changes
    const observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        const el = entry.target;

        // // NOTE: The following 3 approaches give different values for the height. Approach 3 is the most accurate one
        // //       from `min-height` perspective.
        // //       The example values are from a specific browser for a specific case for an element's height of 107px
        // //       with zoom level of 90% and the exact values may vary for different conditions.
        // const newHeight = el.offsetHeight;                // Approach 1 - example value 107
        // const newHeight = entry.contentRect.height;       // Approach 2 - example value 106.65625
        const newHeight = el.getBoundingClientRect().height; // Approach 3 - example value 106.66667175292969
        saveHeight(newHeight);
    });
    observer.observe(element);

    return () => {
        clearTimeout(timer);
        observer.disconnect();
        // A pending `saveHeight` is not cancelled, so that the last height gets saved even if the element goes away
    };
};

// `useMinHeight` remembers the height of the last render and saves it in `localStorage`.
// Utilize the `ref` to enure `min-height` is applied to the element.
// The `key` parameter is used to differentiate between different elements.
const useMinHeight = function ({
    ref: refFromCaller,
    key,
    baseKey = 'useMinHeight-',
    timeout = 5000,
    removeMinHeightTimeout = 350
}) {
    const ownRef = useRef(null);
    const ref = refFromCaller || ownRef;

    const attachedRef = useRef(null);
    const removalTimerRef = useRef(null);

    const computedKey = baseKey + key;

    const heightFromLastRender = localStorage.getItem(computedKey) || '0';

    const removeMinHeightImmediately = () => {
        const element = ref.current;
        if (element) {
            element.style.minHeight = ''; // Remove min-height
        }
    };

    const removeMinHeight = () => {
        // Removing min-height after a timeout to give the element some time to render properly (in case there is some
        // more activity/complexity is going on).
        if (removalTimerRef.current === null) {
            removalTimerRef.current = setTimeout(() => {
                removalTimerRef.current = null;
                removeMinHeightImmediately();
            }, removeMinHeightTimeout);
        }
    };

    // Runs after every render, since the element may appear, change or disappear in any of them, but does something only
    // when the element or the key has changed.
    useLayoutEffect(() => {
        const element = ref.current;
        const attached = attachedRef.current;
        if (attached?.element === element && attached?.storageKey === computedKey) {
            return;
        }

        attached?.detach();
        attachedRef.current = null;
        if (element) {
            attachedRef.current = {
                element,
                storageKey: computedKey,
                detach: attachToElement({
                    element,
                    storageKey: computedKey,
                    minHeight: heightFromLastRender,
                    timeout
                })
            };
        }
    });

    useLayoutEffect(() => {
        return () => {
            attachedRef.current?.detach();
            attachedRef.current = null;
            clearTimeout(removalTimerRef.current);
            removalTimerRef.current = null;
        };
    }, []);

    return {
        ref,
        heightFromLastRender,
        removeMinHeight,
        removeMinHeightImmediately
    };
};

export { useMinHeight };
