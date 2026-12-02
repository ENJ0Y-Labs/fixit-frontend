import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Review from './Review.jsx';

afterEach(() => cleanup());

describe('customer review dialog accessibility', () => {
    it('moves focus into the dialog, traps tab navigation, and closes on Escape', () => {
        const opener = document.createElement('button');
        opener.textContent = 'Open review';
        document.body.appendChild(opener);
        opener.focus();
        const onClose = vi.fn();

        const { unmount } = render(<Review job={{ title: 'Kitchen repair' }} onClose={onClose} onSubmit={vi.fn()} />);
        const closeButton = screen.getByRole('button', { name: 'Close review' });
        const submitButton = screen.getByRole('button', { name: 'Submit Review' });

        expect(closeButton).toHaveFocus();
        fireEvent.click(screen.getByRole('button', { name: '5 out of 5 stars' }));
        submitButton.focus();
        fireEvent.keyDown(submitButton, { key: 'Tab' });
        expect(closeButton).toHaveFocus();

        fireEvent.keyDown(closeButton, { key: 'Tab', shiftKey: true });
        expect(submitButton).toHaveFocus();

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledOnce();

        unmount();
        expect(opener).toHaveFocus();
        opener.remove();
    });

    it('submits the selected rating, comment, and anonymity preference', async () => {
        const onSubmit = vi.fn().mockResolvedValue({ id: 'review-123' });
        render(<Review job={{ title: 'Kitchen repair' }} onClose={vi.fn()} onSubmit={onSubmit} />);

        fireEvent.click(screen.getByRole('button', { name: '5 out of 5 stars' }));
        fireEvent.change(screen.getByLabelText('SHARE MORE DETAILS'), {
            target: { value: 'Excellent work.' },
        });
        fireEvent.click(screen.getByLabelText('Post anonymously'));
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }));
        });

        await vi.waitFor(() => {
            expect(onSubmit).toHaveBeenCalledWith({
                rating: 5,
                comment: 'Excellent work.',
                anonymous: true,
            });
        });
    });

    it('shows an API error and keeps the review draft when submission fails', async () => {
        const onSubmit = vi.fn().mockRejectedValue(new Error('Review is not available yet.'));
        render(<Review job={{ title: 'Kitchen repair' }} onClose={vi.fn()} onSubmit={onSubmit} />);

        fireEvent.click(screen.getByRole('button', { name: '4 out of 5 stars' }));
        fireEvent.change(screen.getByLabelText('SHARE MORE DETAILS'), {
            target: { value: 'Good service.' },
        });
        await act(async () => {
            fireEvent.click(screen.getByRole('button', { name: 'Submit Review' }));
        });

        expect(await screen.findByRole('alert')).toHaveTextContent('Review is not available yet.');
        expect(screen.getByLabelText('SHARE MORE DETAILS')).toHaveValue('Good service.');
    });
});
