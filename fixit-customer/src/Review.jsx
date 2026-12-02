
import './styles/pages/jobs.css';
import { useEffect, useRef, useState } from 'react';
import avatarPlaceholder from './assets/avatar-placeholder.svg';

const RATING_LABELS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

function Review({ job, onClose, onSubmit }) {
    const dialogRef = useRef(null);
    const closeButtonRef = useRef(null);
    const onCloseRef = useRef(onClose);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [anonymous, setAnonymous] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        const previouslyFocused = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeButtonRef.current?.focus();

        function handleDialogKeyDown(event) {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCloseRef.current?.();
                return;
            }
            if (event.key !== 'Tab') return;
            const focusable = dialogRef.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])');
            if (!focusable?.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }

        document.addEventListener('keydown', handleDialogKeyDown);
        return () => {
            document.removeEventListener('keydown', handleDialogKeyDown);
            document.body.style.overflow = previousOverflow;
            if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
        };
    }, []);

    const handleSubmit = async () => {
        if (!rating || submitting) return;
        setSubmitting(true);
        setError('');
        try {
            await onSubmit?.({ rating, comment: comment.trim() || null, anonymous });
        } catch (submitError) {
            setError(submitError?.message || 'Your review could not be submitted. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const providerName = job?.provider?.name || job?.providerName || 'Assigned provider';

    return (
        <div className="review-overlay" role="presentation">
            <div ref={dialogRef} className="review" role="dialog" aria-modal="true" aria-labelledby="review-title" tabIndex="-1">
                <aside className="review-provider">
                    <div className="review-avatar">
                        <img src={avatarPlaceholder} alt="" />
                    </div>
                    <div className="review-provider-copy">
                        <h2>{providerName}</h2>
                        <p>{job?.provider?.title || job?.provider?.profession || 'Service provider'}</p>
                    </div>
                    <div className="review-meta">
                        <div><span>SERVICE PROVIDED</span><strong>{job?.title || 'Completed job'}</strong></div>
                        <div><span>SERVICE DATE</span><strong>{job?.dateStr || 'Not provided'}</strong></div>
                    </div>
                    <p className="review-note">Reviews help our community grow safely and fairly.</p>
                </aside>

                <section className="review-content">
                    <header className="review-header">
                        <h1 id="review-title">Write a Review</h1>
                        <button ref={closeButtonRef} type="button" className="plain-icon-button" aria-label="Close review" onClick={onClose}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </header>

                    <div className="review-section">
                        <p className="review-label">RATE YOUR OVERALL EXPERIENCE</p>
                        <div className="rating-row">
                            <div className="stars" role="group" aria-label="Rate your experience">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        className="rating-star-button"
                                        aria-label={`${value} out of 5 stars`}
                                        aria-pressed={rating === value}
                                        onClick={() => setRating(value)}
                                    >
                                        <i className={value <= rating ? 'fa-solid fa-star' : 'fa-regular fa-star'} aria-hidden="true"></i>
                                    </button>
                                ))}
                            </div>
                            <div className="rating-divider"></div>
                            <div>
                                <strong>{RATING_LABELS[rating] || 'Select a rating'}</strong>
                                <span>{rating ? `${rating}.0 out of 5.0` : 'No rating selected'}</span>
                            </div>
                        </div>
                    </div>

                    <div className="review-section">
                        <label className="review-label" htmlFor="review-details">SHARE MORE DETAILS</label>
                        <textarea
                            name="review-details"
                            id="review-details"
                            maxLength={2000}
                            value={comment}
                            onChange={(event) => setComment(event.target.value)}
                            placeholder="Was the provider punctual? Did they have the right tools? How satisfied are you with the quality of work?"
                        />
                        <small>{comment.length}/2000 characters</small>
                    </div>

                    <p className="review-note">Photo attachments are not supported yet.</p>
                    {error && <p className="job-action-error" role="alert">{error}</p>}

                    <div className="review-actions">
                        <label className="anonymous-option">
                            <input type="checkbox" name="anonymous" checked={anonymous} onChange={(event) => setAnonymous(event.target.checked)} />
                            <span>Post anonymously</span>
                        </label>
                        <button type="button" className="outline-button" onClick={onClose} disabled={submitting}>Cancel</button>
                        <button type="button" className="dark-button" onClick={handleSubmit} disabled={!rating || submitting}>
                            {submitting ? 'Submitting…' : 'Submit Review'}
                        </button>
                    </div>
                </section>
            </div>
        </div>
    );
}

export default Review;
