import {
    cleanup,
    fireEvent,
    render,
    screen
} from '@testing-library/react';
import {
    afterEach,
    describe,
    expect,
    it,
    vi
} from 'vitest';

import { ClickToShow } from './ClickToShow.js';

describe('ClickToShow', () => {
    afterEach(cleanup);

    it('reveals and hides the children, and reports it', () => {
        const onShow = vi.fn();
        const onHide = vi.fn();
        const onToggle = vi.fn();
        const { container } = render(
            <ClickToShow onShow={onShow} onHide={onHide} onToggle={onToggle}>Content</ClickToShow>
        );
        expect(container.textContent).toBe('Show');

        fireEvent.click(screen.getByText('Show'));
        expect(container.textContent).toBe('HideContent');
        expect(onShow).toHaveBeenCalledTimes(1);
        expect(onToggle).toHaveBeenLastCalledWith({ show: true });

        fireEvent.click(screen.getByText('Hide'));
        expect(container.textContent).toBe('Show');
        expect(onHide).toHaveBeenCalledTimes(1);
        expect(onToggle).toHaveBeenLastCalledWith({ show: false });
    });

    it('respects showByDefault, showOnly and contentLocation', () => {
        const { container, rerender } = render(
            <ClickToShow showByDefault contentLocation="before">Content</ClickToShow>
        );
        expect(container.textContent).toBe('ContentHide');

        rerender(<ClickToShow showByDefault showOnly>Content</ClickToShow>);
        expect(container.textContent).toBe('Content');
    });

    it('renders buttons with custom texts for type "button"', () => {
        render(<ClickToShow type="button" clickToShowText="More" clickToHideText="Less">Content</ClickToShow>);

        fireEvent.click(screen.getByRole('button', { name: 'More' }));
        expect(screen.getByRole('button', { name: 'Less' }).className).toBe('ClickToHide');
    });

    it('renders the given components for type "custom"', () => {
        const { container } = render(
            <ClickToShow type="custom" CustomShowComponent={<i>Open</i>} CustomHideComponent={<i>Close</i>}>
                Content
            </ClickToShow>
        );

        fireEvent.click(screen.getByText('Open'));
        expect(container.textContent).toBe('CloseContent');
    });

    it('wraps the revealed content for scrollIntoView', () => {
        Element.prototype.scrollIntoView = vi.fn();
        const { container } = render(<ClickToShow scrollIntoView showByDefault>Content</ClickToShow>);
        expect(container.textContent).toBe('HideContent');
    });
});
