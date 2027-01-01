import {
    act,
    cleanup,
    render
} from '@testing-library/react';
import { useEffect } from 'react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import { useMinHeight } from './useMinHeight.js';

const STORAGE_KEY = 'useMinHeight-box';

// jsdom has no ResizeObserver
const observers = new Set();
class ResizeObserverStub {
    targets = new Set();

    constructor(callback) {
        this.callback = callback;
        observers.add(this);
    }

    observe(target) {
        this.targets.add(target);
    }

    unobserve(target) {
        this.targets.delete(target);
    }

    disconnect() {
        this.targets.clear();
    }
}

const resizeTo = (element, height) => {
    element.getBoundingClientRect = () => ({ height });
    for (const observer of observers) {
        if (observer.targets.has(element)) {
            observer.callback([{ target: element }]);
        }
    }
};

const advance = (ms) => {
    act(() => {
        vi.advanceTimersByTime(ms);
    });
};

let latest;
const Box = function ({ withElement = true, ...options }) {
    const result = useMinHeight({ key: 'box', ...options });
    const { ref } = result;
    useEffect(() => {
        latest = result;
    });
    return withElement ? <div data-testid="box" ref={ref} /> : null;
};

describe('useMinHeight', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.stubGlobal('ResizeObserver', ResizeObserverStub);
        observers.clear();
        localStorage.clear();
    });

    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    it('applies the saved height and removes it after the timeout', () => {
        localStorage.setItem(STORAGE_KEY, '120.5');
        const { getByTestId } = render(<Box timeout={1000} />);
        expect(latest.heightFromLastRender).toBe('120.5');
        expect(getByTestId('box').style.minHeight).toBe('120.5px');

        advance(999);
        expect(getByTestId('box').style.minHeight).toBe('120.5px');
        advance(1);
        expect(getByTestId('box').style.minHeight).toBe('');
    });

    it('removes it earlier through removeMinHeight and removeMinHeightImmediately', () => {
        localStorage.setItem(STORAGE_KEY, '120');
        const { getByTestId, unmount } = render(<Box />);
        latest.removeMinHeight();
        advance(349);
        expect(getByTestId('box').style.minHeight).toBe('120px');
        advance(1);
        expect(getByTestId('box').style.minHeight).toBe('');
        unmount();

        const second = render(<Box />);
        latest.removeMinHeightImmediately();
        expect(second.getByTestId('box').style.minHeight).toBe('');
    });

    it('keeps the saved height until told otherwise when the timeout is 0', () => {
        localStorage.setItem(STORAGE_KEY, '120');
        const { getByTestId } = render(<Box timeout={0} />);
        advance(60_000);
        expect(getByTestId('box').style.minHeight).toBe('120px');
    });

    it('saves the height after it has stopped changing', () => {
        const { getByTestId } = render(<Box />);
        resizeTo(getByTestId('box'), 200);
        advance(200);
        resizeTo(getByTestId('box'), 300);
        advance(349);
        expect(localStorage.getItem(STORAGE_KEY)).toBe(null);
        advance(1);
        expect(localStorage.getItem(STORAGE_KEY)).toBe('300');
    });

    it('handles an element that appears after the first render', () => {
        localStorage.setItem(STORAGE_KEY, '120');
        const { getByTestId, rerender } = render(<Box withElement={false} />);
        rerender(<Box />);
        expect(getByTestId('box').style.minHeight).toBe('120px');

        resizeTo(getByTestId('box'), 250);
        advance(350);
        expect(localStorage.getItem(STORAGE_KEY)).toBe('250');
    });

    it('uses the ref and the baseKey of the caller', () => {
        localStorage.setItem('custom-box', '90');
        const ownRef = { current: null };
        render(<Box ref={ownRef} baseKey="custom-" />);
        expect(latest.ref).toBe(ownRef);
        expect(ownRef.current.style.minHeight).toBe('90px');
    });
});
