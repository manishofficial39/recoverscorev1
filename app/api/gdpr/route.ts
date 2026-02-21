import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase';
import { sendDeletionConfirmation } from '@/lib/email';

const COOLING_OFF_DAYS = 30; // DR-017
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.recoverscore.com';

/**
 * POST /api/gdpr — request account/company deletion
 * Body: { confirm: true }
 *
 * DR-017 Flow:
 * 1. Soft delete: set companies.deleted_at = NOW()
 * 2. 30-day cooling-off period
 * 3. After 30 days: gdpr_cleanup_expired() trigger CASCADE DELETEs
 * 4. User can cancel during cooling-off via DELETE /api/gdpr
 */
export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Verify company_admin
  const { data: profile } = await supabase
    .from('users')
    .select('company_id, role, full_name, email')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'company_admin') {
    return NextResponse.json({
      error: 'Only company_admin can request data deletion',
    }, { status: 403 });
  }

  const body = await request.json();
  if (!body.confirm) {
    return NextResponse.json({ error: 'Confirmation required' }, { status: 400 });
  }

  // Check if already in deletion
  const { data: company } = await supabase
    .from('companies')
    .select('id, name, deleted_at')
    .eq('id', profile.company_id)
    .single();

  if (!company) {
    return NextResponse.json({ error: 'Company not found' }, { status: 404 });
  }

  if (company.deleted_at) {
    return NextResponse.json({
      error: 'Deletion already in progress',
      deleted_at: company.deleted_at,
      final_deletion: getFinalDeletionDate(company.deleted_at),
    }, { status: 409 });
  }

  // Soft delete: set deleted_at
  const now = new Date().toISOString();
  const { error: updateError } = await supabase
    .from('companies')
    .update({ deleted_at: now })
    .eq('id', profile.company_id);

  if (updateError) {
    return NextResponse.json({ error: 'Failed to initiate deletion' }, { status: 500 });
  }

  const deletionDate = getFinalDeletionDate(now);

  // Audit log
  await supabase.from('audit_log').insert({
    company_id: profile.company_id,
    user_id: user.id,
    action: 'gdpr_deletion_requested',
    entity_type: 'company',
    entity_id: profile.company_id,
    details: {
      cooling_off_days: COOLING_OFF_DAYS,
      final_deletion_date: deletionDate,
    },
  });

  // Send confirmation email
  try {
    await sendDeletionConfirmation({
      to: profile.email,
      adminName: profile.full_name || 'Admin',
      companyName: company.name,
      deletionDate,
      cancelLink: `${APP_URL}/settings?action=cancel_deletion`,
      coolingOffDays: COOLING_OFF_DAYS,
    });
  } catch (emailError) {
    console.error('Failed to send deletion confirmation email:', emailError);
  }

  return NextResponse.json({
    success: true,
    deleted_at: now,
    final_deletion: deletionDate,
    cooling_off_days: COOLING_OFF_DAYS,
    message: `Deletion scheduled. Data will be permanently removed on ${deletionDate}. Cancel anytime during the ${COOLING_OFF_DAYS}-day cooling-off period.`,
  });
}

/**
 * DELETE /api/gdpr — cancel pending deletion (during cooling-off)
 */
export async function DELETE() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('users')
    .select('company_id, role')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'company_admin') {
    return NextResponse.json({ error: 'Only company_admin' }, { status: 403 });
  }

  // Verify deletion is pending
  const { data: company } = await supabase
    .from('companies')
    .select('id, deleted_at')
    .eq('id', profile.company_id)
    .single();

  if (!company?.deleted_at) {
    return NextResponse.json({ error: 'No pending deletion' }, { status: 400 });
  }

  // Check if still within cooling-off
  const deletedAt = new Date(company.deleted_at);
  const finalDate = new Date(deletedAt);
  finalDate.setDate(finalDate.getDate() + COOLING_OFF_DAYS);

  if (new Date() > finalDate) {
    return NextResponse.json({
      error: 'Cooling-off period has expired. Data has been permanently deleted.',
    }, { status: 410 });
  }

  // Cancel: clear deleted_at
  await supabase
    .from('companies')
    .update({ deleted_at: null })
    .eq('id', profile.company_id);

  // Audit log
  await supabase.from('audit_log').insert({
    company_id: profile.company_id,
    user_id: user.id,
    action: 'gdpr_deletion_cancelled',
    entity_type: 'company',
    entity_id: profile.company_id,
  });

  return NextResponse.json({ success: true, message: 'Deletion cancelled. Account restored.' });
}

function getFinalDeletionDate(deletedAt: string): string {
  const d = new Date(deletedAt);
  d.setDate(d.getDate() + COOLING_OFF_DAYS);
  return d.toISOString().split('T')[0];
}
