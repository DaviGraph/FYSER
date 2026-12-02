'use server';

import { createClient } from '@/lib/supabase/server';
import {
  pickAllowedColumns,
  REPORT_INSERT_COLUMNS,
} from '@/lib/supabase/allowlist';
import { reportSchema, type ReportInput } from '@/lib/sell/validation';

export async function submitReportAction(
  input: ReportInput,
): Promise<{ ok?: boolean; requiresAuth?: boolean; error?: string }> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? 'Please choose a valid report reason.',
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      requiresAuth: true,
      error: 'Please sign in to submit a report.',
    };
  }

  const insertPayload = pickAllowedColumns(
    {
      reporter_id: user.id,
      target_type: parsed.data.targetType,
      target_id: parsed.data.targetId,
      reason: parsed.data.reason,
      details: parsed.data.details ? parsed.data.details : null,
    },
    REPORT_INSERT_COLUMNS,
  );

  const { error } = await supabase.from('reports').insert(insertPayload as never);

  if (error) {
    return { error: error.message || 'Could not submit report. Please try again.' };
  }

  return { ok: true };
}
