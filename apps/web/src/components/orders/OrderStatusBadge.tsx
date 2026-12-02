const STATUS_STYLES: Record<string, string> = {
  pending_payment: 'bg-amber-50 text-amber-800 border-amber-200',
  paid: 'bg-tint text-accent border-emerald-200',
  processing: 'bg-blue-50 text-blue-800 border-blue-200',
  shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  delivered: 'bg-tint text-accent border-emerald-200',
  completed: 'bg-accent text-ground border-accent',
  cancelled: 'bg-red-50 text-red-800 border-red-200',
  refund_pending: 'bg-amber-50 text-amber-800 border-amber-200',
  refunded: 'bg-gray-100 text-gray-800 border-gray-200',
};

export function OrderStatusBadge({ status }: { status: string }) {
  const style =
    STATUS_STYLES[status] ?? 'bg-tint-warm text-ink border-fyser-border';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${style}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}
