import {
    act,
    cleanup,
    renderHook,
    waitFor
} from '@testing-library/react';
import {
    afterEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import {
    ERROR,
    LOADED,
    LOADING,
    UNINITIALIZED,
    useAjax
} from './useAjax.js';

describe('useAjax', () => {
    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it('goes from UNINITIALIZED through LOADING to LOADED, and can be reset', async () => {
        let resolveAjax;
        const ajaxCallAsync = vi.fn(() => new Promise((resolve) => {
            resolveAjax = resolve;
        }));
        const { result } = renderHook(() => useAjax({ ajaxCallAsync }));
        expect(result.current[0]).toEqual({ readyState: UNINITIALIZED, data: null });
        expect(ajaxCallAsync).not.toHaveBeenCalled();

        let promise;
        act(() => {
            promise = result.current[1].triggerAjaxAsync('a', 'b');
        });
        expect(ajaxCallAsync).toHaveBeenCalledExactlyOnceWith('a', 'b');
        expect(result.current[0]).toEqual({ readyState: LOADING, data: null });

        await act(async () => {
            resolveAjax([null, 'data']);
            expect(await promise).toEqual([null, 'data']);
        });
        expect(result.current[0]).toEqual({ readyState: LOADED, data: 'data' });

        act(() => {
            result.current[1].resetStatus();
        });
        expect(result.current[0]).toEqual({ readyState: UNINITIALIZED, data: null });
    });

    it('reports an error along with the data', async () => {
        vi.spyOn(console, 'log').mockImplementation(() => {});
        const error = new Error('failed');
        const { result } = renderHook(() => useAjax({ ajaxCallAsync: () => Promise.resolve([error, 'details']) }));

        await act(() => result.current[1].triggerAjaxAsync());
        expect(result.current[0]).toEqual({ readyState: ERROR, data: 'details', errorData: error });
    });

    it('with autoTrigger, calls once per refreshedAt, even for an inline ajaxCallAsync', async () => {
        const spy = vi.fn();
        const { result, rerender } = renderHook(
            ({ refreshedAt }) => useAjax({
                ajaxCallAsync: () => {
                    spy();
                    return Promise.resolve([null, 'data']);
                },
                autoTrigger: true,
                refreshedAt
            }),
            { initialProps: { refreshedAt: 1 } }
        );
        await waitFor(() => expect(result.current[0].readyState).toBe(LOADED));
        rerender({ refreshedAt: 1 });
        expect(spy).toHaveBeenCalledTimes(1);

        rerender({ refreshedAt: 2 });
        await waitFor(() => expect(result.current[0].readyState).toBe(LOADED));
        expect(spy).toHaveBeenCalledTimes(2);
    });
});
