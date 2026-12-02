import PropTypes from 'prop-types';

function formatNaira(value) {
    if (value === null || value === undefined || value === '') return 'Not available';
    const amount = Number(value);
    if (!Number.isFinite(amount)) return 'Not available';
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
}

function OrderSummary({
    icon = 'fa-solid fa-screwdriver-wrench',
    title = 'Service details unavailable',
    provider = 'Provider not assigned',
    id = 'Not available',
    price = null,
}) {
    return (
        <>
            <h2>Order Summary</h2>
            <div className="order-details">
                <div className="order-icon"><i className={icon} aria-hidden="true"></i></div>
                <div>
                    <strong>{title || 'Service details unavailable'}</strong>
                    <p>Provider: {provider || 'Not assigned'}</p>
                    <p>Job ID: #{id}</p>
                </div>
            </div>
            <hr />
            <div className="payment-breakdown">
                <div><span>Agreed service price</span><strong>{formatNaira(price)}</strong></div>
                <div><span>Platform fees and taxes</span><strong>Not calculated</strong></div>
            </div>
            <hr />
            <div className="confirm-submit">
                <div className="total-row">
                    <span>Payment status</span>
                    <strong>Unavailable</strong>
                </div>
                <button type="button" className="dark-button full-width" disabled>
                    Payments unavailable
                </button>
                <p className="ssl-note">No transaction has been created.</p>
                <p className="terms-copy">Fees, taxes, refunds, and payment timing will be shown only after the platform rules are approved.</p>
            </div>
        </>
    );
}

OrderSummary.propTypes = {
    icon: PropTypes.string,
    title: PropTypes.string,
    provider: PropTypes.string,
    id: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};

export default OrderSummary;
