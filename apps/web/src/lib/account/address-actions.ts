'use server';

import { revalidatePath } from 'next/cache';
import { isValidUuid } from '@/lib/api/marketplace';
import {
  savedAddressSchema,
  type SavedAddressInput,
} from '@/lib/orders/validation';
import {
  ADDRESS_INSERT_COLUMNS,
  ADDRESS_UPDATE_COLUMNS,
  pickAllowedColumns,
} from '@/lib/supabase/allowlist';
import { createClient } from '@/lib/supabase/server';

export async function createAddressAction(
  input: SavedAddressInput,
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = savedAddressSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check the address fields.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to save an address.' };
  }

  const v = parsed.data;
  if (v.isDefault) {
    await supabase
      .from('addresses')
      .update(pickAllowedColumns({ is_default: false }, ADDRESS_UPDATE_COLUMNS))
      .eq('user_id', user.id);
  }

  const payload = pickAllowedColumns(
    {
      user_id: user.id,
      label: v.label ? v.label : null,
      recipient_name: v.recipientName,
      phone: v.phone,
      state: v.state,
      city: v.city,
      address_line: v.addressLine,
      landmark: v.landmark ? v.landmark : null,
      is_default: Boolean(v.isDefault),
    },
    ADDRESS_INSERT_COLUMNS,
  );

  const { error } = await supabase.from('addresses').insert(payload as never);
  if (error) {
    return { error: error.message || 'Could not save address.' };
  }

  revalidatePath('/account/addresses');
  revalidatePath('/checkout');
  return { ok: true };
}

export async function setDefaultAddressAction(
  addressId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(addressId)) {
    return { error: 'Invalid address ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in first.' };
  }

  await supabase
    .from('addresses')
    .update(pickAllowedColumns({ is_default: false }, ADDRESS_UPDATE_COLUMNS))
    .eq('user_id', user.id);

  const { error } = await supabase
    .from('addresses')
    .update(pickAllowedColumns({ is_default: true }, ADDRESS_UPDATE_COLUMNS))
    .eq('id', addressId)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message || 'Could not update default address.' };
  }

  revalidatePath('/account/addresses');
  revalidatePath('/checkout');
  return { ok: true };
}

export async function deleteAddressAction(
  addressId: string,
): Promise<{ ok?: boolean; error?: string }> {
  if (!isValidUuid(addressId)) {
    return { error: 'Invalid address ID.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in first.' };
  }

  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', user.id);

  if (error) {
    return { error: error.message || 'Could not delete address.' };
  }

  revalidatePath('/account/addresses');
  revalidatePath('/checkout');
  return { ok: true };
}
