import { runInNewContext } from 'node:vm';

import {
    act,
    cleanup,
    renderHook
} from '@testing-library/react';
import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import { useLocalStorage } from './useLocalStorage.js';

describe('useLocalStorage', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it('uses the initial value until a value is stored', () => {
        const { result } = renderHook(() => useLocalStorage('key', 'initial'));
        expect(result.current[0]).toBe('initial');
        expect(localStorage.getItem('key')).toBe(null);

        act(() => {
            result.current[1]({ a: 1 });
        });
        expect(result.current[0]).toEqual({ a: 1 });
        expect(localStorage.getItem('key')).toBe('{"a":1}');
    });

    it('starts from the stored value and accepts an updater function', () => {
        localStorage.setItem('key', '5');
        const { result } = renderHook(() => useLocalStorage('key', 0));
        expect(result.current[0]).toBe(5);

        act(() => {
            result.current[1]((value) => value + 1);
        });
        expect(result.current[0]).toBe(6);
        expect(localStorage.getItem('key')).toBe('6');
    });

    it('accepts an updater function of another realm, such as an iframe', () => {
        const { result } = renderHook(() => useLocalStorage('key', 1));
        act(() => {
            result.current[1](runInNewContext('(value) => value + 1'));
        });
        expect(result.current[0]).toBe(2);
        expect(localStorage.getItem('key')).toBe('2');
    });

    it('falls back to the initial value when the stored one is not valid JSON', () => {
        vi.spyOn(console, 'log').mockImplementation(() => {});
        localStorage.setItem('key', '{broken');
        const { result } = renderHook(() => useLocalStorage('key', 'initial'));
        expect(result.current[0]).toBe('initial');
    });
});
