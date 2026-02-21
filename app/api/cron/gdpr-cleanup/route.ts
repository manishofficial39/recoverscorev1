import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase';

const COOLING_OFF_DAYS = 30;

/**
 * GET /api/cron/gdpr-cleanup
 * Runs daily via Vercel Cron (vercel.json: "0 3 * * *")
 *
 * DR-017: After 30-day cooling-off, CASCADE DELETE all company data.
 * Uses service role client to bypass RLS.
 *
 * Protected by CRON_SECRET to prevent unauthorized invocation.
 */
export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = await createServiceRoleClient();

    // Find companies past cooling-off period
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - COOLING_OFF_DAYS);

    const { data: expiredCompanies, error: findError } = await supabase
      .from('companies')
      .select('id, name, deleted_at')
      .not('deleted_at', 'is', null)
      .lt('deleted_at', cutoffDate.toISOString());

    if (findError) {
      return NextResponse.json({ error: findError.message }, { status: 500 });
    }

    if (!expiredCompanies || expiredCompanies.length === 0) {
      return NextResponse.json({ message: 'No expired companies to clean up', deleted: 0 });
    }

    const results = [];

    for (const company of expiredCompanies) {
      // Audit log BEFORE deletion (will be deleted with cascade)
      // Log to external system in production; here we just proceed

      // CASCADE DELETE: company deletion cascades to users, assessments,
      // responses, scores, remediations via foreign key constraints.
      // The gdpr_cleanup_expired() function in migration 012 also handles this.
      const { error: deleteError } = await supabase
        .from('companies')
        .delete()
        .eq('id', company.id);

      results.push({
        company_id: company.id,
        company_name: company.name,
        deleted_at: company.deleted_at,
        success: !deleteError,
        error: deleteError?.message || null,
      });
    }

    return NextResponse.json({
      message: `Processed ${expiredCompanies.length} expired companies`,
      deleted: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    });
  } catch (err) {
    console.error('GDPR cleanup error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
