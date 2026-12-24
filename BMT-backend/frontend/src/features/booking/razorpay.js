const SRC = 'https://checkout.razorpay.com/v1/checkout.js';
let loading = null;

function loadCheckout() {
  loading ??= new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const script = document.createElement('script');
    script.src = SRC;
    script.async = true;
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => {
      loading = null;
      reject(new Error("The payment window couldn't load. Check your connection and try again."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** Warm the checkout script while the traveller fills in passengers. */
export const preloadCheckout = () => loadCheckout().catch(() => {});

/**
 * Opens Razorpay Checkout and settles once the traveller finishes:
 *   resolves { paymentId, signature } on success,
 *   rejects with { reason: 'dismissed' | 'failed', message }.
 */
export async function payWithRazorpay({ order, description, prefill }) {
  await loadCheckout();
  const { Razorpay } = window;
  return new Promise((resolve, reject) => {
    let settled = false;
    const checkout = new Razorpay({
      key: order.keyId,
      order_id: order.gatewayOrderId,
      amount: order.amount,
      currency: order.currency || 'INR',
      name: 'Book My Train',
      description,
      prefill,
      theme: { color: '#3647E6' },
      handler: (response) => {
        settled = true;
        resolve({ paymentId: response.razorpay_payment_id, signature: response.razorpay_signature });
      },
      modal: {
        ondismiss: () => {
          if (!settled) reject({ reason: 'dismissed', message: 'Payment was not completed.' });
        },
      },
    });
    checkout.on('payment.failed', (response) => {
      settled = true;
      reject({ reason: 'failed', message: response?.error?.description || 'Your payment failed. No money was taken.' });
    });
    checkout.open();
  });
}

// The gateway order is only returned when the booking is created. Keep it for this tab
// so an abandoned payment can be resumed from the ticket page while seats are still held.
const orderKey = (bookingId) => `bmt_payment_order_${bookingId}`;
export const pendingOrders = {
  save: (bookingId, order) => sessionStorage.setItem(orderKey(bookingId), JSON.stringify(order)),
  get: (bookingId) => {
    try {
      return JSON.parse(sessionStorage.getItem(orderKey(bookingId)));
    } catch {
      return null;
    }
  },
  clear: (bookingId) => sessionStorage.removeItem(orderKey(bookingId)),
};
