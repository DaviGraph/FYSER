'use client';

import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart } from '@/components/cart/CartProvider';
import { createClient } from '@/lib/supabase/client';

type VerifyState = 'verifying' | 'success' | 'pending' | 'failed';

export function CheckoutCompleteView({ reference }: { reference: string | null }) {
  const { clearCart } = useCart();
  const [state, setState] = useState<VerifyState>(
    reference ? 'verifying' : 'failed',
  );
  const [message, setMessage] = useState<string>(
    reference
      ? 'Verifying your payment with Paystack...'
      : 'No payment reference was provided.',
  );

  useEffect(() => {
    if (!reference) return;
    let cancelled = false;
    const supabase = createClient();

    async function verifyWithPolling() {
      const maxAttempts = 4;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        if (cancelled) return;
        const { data, error } = await supabase.functions.invoke(
          'paystack-verify',
          {
            body: { reference },
          },
        );

        if (cancelled) return;

        const payload = data as { status?: string; error?: string } | null;
        const status = payload?.status?.toLowerCase();

        if (status === 'paid' || status === 'success' || status === 'completed') {
          clearCart();
          setState('success');
          setMessage('Payment confirmed! Your order has been sent to the seller.');
          return;
        }

        if (status === 'failed' || status === 'abandoned' || status === 'cancelled') {
          setState('failed');
          setMessage('Payment was not completed. You can retry or check your orders.');
          return;
        }

        if (error) {
          const msg = payload?.error || error.message || '';
          if (msg.toLowerCase().includes('not configured')) {
            setState('pending');
            setMessage(
              'Payments are not configured yet on this environment. Check your Orders page for order status.',
            );
            return;
          }
        }

        if (attempt < maxAttempts) {
          await new Promise((r) => setTimeout(r, 2500));
        }
      }

      if (!cancelled) {
        setState('pending');
        setMessage(
          'Your payment is still being confirmed. Check your Orders page shortly for updates.',
        );
      }
    }

    verifyWithPolling();
    return () => {
      cancelled = true;
    };
  }, [reference, clearCart]);

  return (
    <div className="card-fyser p-8 sm:p-10 max-w-xl mx-auto text-center space-y-4">
      {state === 'verifying' && (
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" />
      )}
      {state === 'success' && (
        <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
      )}
      {state === 'pending' && (
        <Clock className="mx-auto h-12 w-12 text-amber-600" />
      )}
      {state === 'failed' && (
        <XCircle className="mx-auto h-12 w-12 text-red-600" />
      )}

      <h1 className="font-heading text-2xl sm:text-3xl font-bold text-ink">
        {state === 'verifying' && 'Confirming payment'}
        {state === 'success' && 'Payment successful'}
        {state === 'pending' && 'Payment pending'}
        {state === 'failed' && 'Payment failed'}
      </h1>

      <p className="text-sm text-fyser-muted leading-relaxed">{message}</p>

      {reference && (
        <p className="text-xs font-mono text-fyser-muted">
          Reference: {reference}
        </p>
      )}

      <div className="pt-4 flex flex-wrap justify-center gap-3">
        <Link href="/orders" className="btn-pill btn-primary text-sm">
          View my orders
        </Link>
        <Link href="/shop" className="btn-pill btn-secondary text-sm">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
