import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { useSession } from '@/features/auth/hooks';
import { useVerifyPayment } from './hooks';
import { payWithRazorpay, pendingOrders } from './razorpay';

/**
 * Runs Razorpay checkout for a booking's payment order, then asks booking-service to verify it.
 * Shared by the booking page (first attempt) and the ticket page ("Complete payment").
 *
 * Resolves `true` once paid. A dismissed or failed payment resolves `false`: the seats stay held
 * until `lockExpiresAt`, so the traveller can try again from the ticket page.
 */
export function usePayment() {
  const { user } = useSession();
  const verify = useVerifyPayment();
  const [stage, setStage] = useState('idle'); // idle → paying → verifying

  const pay = useCallback(
    async ({ bookingId, order, description }) => {
      pendingOrders.save(bookingId, order);
      setStage('paying');
      try {
        const payment = await payWithRazorpay({
          order,
          description,
          prefill: {
            name: [user?.firstName, user?.lastName].filter(Boolean).join(' '),
            email: user?.email,
            contact: user?.phone ?? undefined,
          },
        });
        setStage('verifying');
        // If this call fails the payment webhook still confirms the booking; the ticket page polls for it.
        await verify
          .mutateAsync({ bookingId, razorpayPaymentId: payment.paymentId, razorpaySignature: payment.signature })
          .catch(() => null);
        pendingOrders.clear(bookingId);
        return true;
      } catch (error) {
        if (error?.reason === 'failed') toast.error('Payment failed', { description: error.message });
        else if (error?.reason !== 'dismissed') toast.error(error?.message ?? "The payment window couldn't open");
        return false;
      } finally {
        setStage('idle');
      }
    },
    [user, verify],
  );

  return { pay, stage };
}
