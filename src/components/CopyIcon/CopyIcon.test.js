import {
    cleanup,
    fireEvent,
    render
} from '@testing-library/react';
import {
    afterEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import { CopyIcon } from './CopyIcon.js';

describe('CopyIcon', () => {
    afterEach(() => {
        cleanup();
        vi.unstubAllGlobals();
    });

    it('copies the data when clicked', () => {
        const writeText = vi.fn().mockResolvedValue();
        vi.stubGlobal('navigator', { clipboard: { writeText } });

        const { container } = render(<CopyIcon data="some text" />);
        expect(writeText).not.toHaveBeenCalled();

        fireEvent.click(container.querySelector('svg'));
        expect(writeText).toHaveBeenCalledExactlyOnceWith('some text');
    });
});
