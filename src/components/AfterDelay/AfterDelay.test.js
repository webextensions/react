import {
    act,
    cleanup,
    render
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import { AfterDelay } from './AfterDelay.js';

describe('AfterDelay', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('shows the children only after the delay', () => {
        const { container } = render(<AfterDelay delay={1000}><b>Ready</b></AfterDelay>);
        expect(container.textContent).toBe('');

        act(() => {
            vi.advanceTimersByTime(999);
        });
        expect(container.textContent).toBe('');

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(container.textContent).toBe('Ready');
    });

    it('clears its timer when unmounted', () => {
        const { unmount } = render(<AfterDelay delay={1000}>Ready</AfterDelay>);
        unmount();
        expect(vi.getTimerCount()).toBe(0);
    });
});
