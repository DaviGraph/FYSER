interface PostgrestLikeError {
  code?: string;
  message?: string;
  details?: string | null;
  hint?: string | null;
}

export function mapBecomeSellerError(err: PostgrestLikeError): string {
  const msg = (err.message ?? '').toLowerCase();
  const details = (err.details ?? '').toLowerCase();

  if (
    msg.includes('confirm') ||
    msg.includes('unconfirmed') ||
    msg.includes('verified email') ||
    msg.includes('email')
  ) {
    return 'Please confirm your email address before opening a store. Check your inbox for the confirmation link.';
  }

  if (
    err.code === '23505' ||
    msg.includes('store_slug') ||
    details.includes('store_slug') ||
    msg.includes('already exists') ||
    msg.includes('duplicate')
  ) {
    if (msg.includes('seller_profiles_pkey') || details.includes('(id)')) {
      return 'You already have a seller store on this account.';
    }
    return 'That store URL is already taken. Please choose a different slug.';
  }

  if (msg.includes('suspended') || msg.includes('inactive')) {
    return 'Your account is currently inactive or suspended and cannot open a store.';
  }

  if (msg.includes('authentication required') || err.code === '42501') {
    return 'Please sign in with a confirmed email address to open a store.';
  }

  return err.message || 'Could not create your store. Please try again.';
}

export function mapPublishProductError(err: PostgrestLikeError): string {
  const msg = (err.message ?? '').toLowerCase();

  if (msg.includes('photo') || msg.includes('image')) {
    return 'Add at least one product photo before publishing this listing.';
  }

  if (msg.includes('stock') || msg.includes('quantity')) {
    return 'This listing is out of stock. Set quantity to at least 1 before publishing.';
  }

  if (msg.includes('seller profile')) {
    return 'An active seller profile is required to publish listings.';
  }

  if (msg.includes('not found') || msg.includes('not owned') || err.code === 'P0002') {
    return 'This listing could not be published. Make sure it exists and belongs to your store.';
  }

  if (msg.includes('confirm') || msg.includes('email')) {
    return 'Please confirm your email address before publishing listings.';
  }

  return err.message || 'Could not publish this listing. Please try again.';
}

export function mapArchiveProductError(err: PostgrestLikeError): string {
  const msg = (err.message ?? '').toLowerCase();

  if (msg.includes('not found') || msg.includes('not owned') || err.code === 'P0002') {
    return 'This listing could not be archived. Make sure it belongs to your store.';
  }

  return err.message || 'Could not archive this listing. Please try again.';
}
