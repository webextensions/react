import React from 'react';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Loading } from './Loading.js';

describe('Loading', () => {
    afterEach(cleanup);

    it('renders the "line-scale" animation, dark unless the theme is "light"', () => {
        const { container, rerender } = render(<Loading type="line-scale" style={{ margin: '3px' }} />);
        expect(container.firstChild.style.margin).toBe('3px');

        const animation = container.querySelector('.la-line-scale');
        expect(animation.className).toBe('la-line-scale la-sm la-dark');
        expect(animation.children).toHaveLength(5);

        rerender(<Loading type="line-scale" theme="light" />);
        expect(container.querySelector('.la-line-scale').className).toBe('la-line-scale la-sm');
    });

    it('renders dots for any other type', () => {
        const { container } = render(<Loading />);
        expect(container.textContent).toBe('...');
    });
});
