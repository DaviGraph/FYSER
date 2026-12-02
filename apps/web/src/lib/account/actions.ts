'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  pickAllowedColumns,
  PROFILE_UPDATE_COLUMNS,
} from '@/lib/supabase/allowlist';
import { profileFormSchema, type ProfileFormInput } from './validation';

export async function updateProfileAction(
  input: ProfileFormInput,
): Promise<{ ok?: boolean; error?: string }> {
  const parsed = profileFormSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please check your profile details.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Please sign in to update your profile.' };
  }

  const v = parsed.data;
  const updatePayload = pickAllowedColumns(
    {
      full_name: v.fullName,
      phone: v.phone ? v.phone : null,
      city: v.city ? v.city : null,
      state: v.state ? v.state : null,
    },
    PROFILE_UPDATE_COLUMNS,
  );

  const { error } = await supabase
    .from('profiles')
    .update(updatePayload as never)
    .eq('id', user.id);

  if (error) {
    return { error: error.message || 'Could not update your profile.' };
  }

  revalidatePath('/account');
  revalidatePath('/');
  return { ok: true };
}
