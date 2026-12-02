import './styles/pages/payment.css';
import OrderSummary from './payment/OrderSummary';

function Payment({ job, onBack }) {
    return (
        <div className="payment page-surface">
            <header className="page-header payment-header">
                <button type="button" className="back-button" aria-label="Go back" onClick={onBack}>
                    <i className="fa-solid fa-arrow-left"></i>
                </button>
                <h1>Checkout</h1>
            </header>

            <main className="payment-main">
                <div className="payment-left">
                    <section className="escrow-payment" role="status">
                        <div className="escrow-icon"><i className="fa-solid fa-circle-info"></i></div>
                        <div>
                            <h2>Payments are not connected yet</h2>
                            <p>FixIt cannot collect or verify payments at the moment. No charge will be made from this screen. Payment options will appear when a payment provider and the payment rules are approved.</p>
                        </div>
                    </section>
                </div>

                <aside className="payment-right">
                    <section className="order-summary">
                        <OrderSummary
                            title={job?.title}
                            provider={job?.provider?.name || job?.providerName || job?.provider}
                            id={job?.id || 'Not available'}
                            price={job?.agreedPrice ?? job?.agreedprice ?? job?.price ?? job?.priceValue ?? null}
                        />
                    </section>
                    <button type="button" className="help-card" onClick={onBack}>
                        <span className="help-icon"><i className="fa-solid fa-arrow-left"></i></span>
                        <span>
                            <strong>Return to job details</strong>
                            <small>No payment has been started</small>
                        </span>
                        <i className="fa-solid fa-angle-right"></i>
                    </button>
                </aside>
            </main>
        </div>
    );
}

export default Payment;
