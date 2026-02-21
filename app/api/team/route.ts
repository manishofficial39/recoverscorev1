import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient, createServiceRoleClient } from '@/lib/supabase';
import { sendTeamInvitation } from '@/lib/email';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://app.recoverscore.com';
const MAX_USERS_PER_COMPANY = 20; // DR-018

/**
 * GET /api/team — list team members
 */
export async function GET() {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profile } = await supabase
    .from('users')
    .select('company_id')
    .eq('id', user.id)
    .single();

  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

  const { data: members, error } = await supabase
    .from('users')
    .select('id, full_name, email, role, created_at')
    .eq('company_id', profile.company_id)
    .is('deleted_at', null)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    members,
    count: members?.length || 0,
    max: MAX_USERS_PER_COMPANY,
  });
}

/**
 * POST /api/team — invite new member
 * Body: { email, full_name, role, assigned_domains? }
 */
export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // Verify company_admin role
  const { data: profile } = await supabase
    .from('users')
    .select('company_id, role, full_name')
    .eq('id', user.id)
    .single();

  if (!profile || profile.role !== 'company_admin') {
    return NextResponse.json({ error: 'Only company_admin can invite members' }, { status: 403 });
  }

  // Check current count (DR-018)
  const { count } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('company_id', profile.company_id)
    .is('deleted_at', null);

  if ((count || 0) >= MAX_USERS_PER_COMPANY) {
    return NextResponse.json({
      error: `Maximum ${MAX_USERS_PER_COMPANY} users per company reached (DR-018).`,
    }, { status: 400 });
  }

  const body = await request.json();
  const { email, full_name, role = 'member', assigned_domains } = body;

  if (!email) {
    return NextResponse.json({ error: 'Email is required' }, { status: 400 });
  }

  if (!['member', 'viewer'].includes(role)) {
    return NextResponse.json({ error: 'Role must be member or viewer' }, { status: 400 });
  }

  // Check if user already exists in this company
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', email)
    .eq('company_id', profile.company_id)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ error: 'User already in this company' }, { status: 409 });
  }

  // Generate magic link via Supabase Auth (service role)
  const serviceClient = await createServiceRoleClient();
  const { data: authData, error: authError } = await serviceClient.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: {
      redirectTo: `${APP_URL}/auth/callback?next=/dashboard`,
    },
  });

  if (authError) {
    return NextResponse.json({ error: 'Failed to generate invite link' }, { status: 500 });
  }

  // Create user profile
  const authUserId = authData.user?.id;
  if (authUserId) {
    await supabase.from('users').insert({
      id: authUserId,
      company_id: profile.company_id,
      email,
      full_name: full_name || email.split('@')[0],
      role,
    });
  }

  // Send invitation email
  const { data: company } = await supabase
    .from('companies')
    .select('name')
    .eq('id', profile.company_id)
    .single();

  try {
    await sendTeamInvitation({
      to: email,
      inviterName: profile.full_name || 'Your team admin',
      companyName: company?.name || 'Your organization',
      role,
      assignedDomains: assigned_domains || 'All domains',
      magicLink: authData.properties?.action_link || `${APP_URL}/login`,
      expiryHours: 72,
    });
  } catch (emailError) {
    console.error('Failed to send invitation email:', emailError);
    // Non-fatal: user was created, they can log in via magic link
  }

  // Audit log
  await supabase.from('audit_log').insert({
    company_id: profile.company_id,
    user_id: user.id,
    action: 'team_member_invited',
    entity_type: 'user',
    entity_id: authUserId || email,
    details: { email, role, assigned_domains },
  });

  return NextResponse.json({ success: true, email, role });
}

/**
 * PATCH /api/team — update member role or remove
 * Body: { user_id, action: 'update_role' | 'remove', role? }
 */
export async function PATCH(request: NextRequest) {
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

  const body = await request.json();
  const { user_id, action, role } = body;

  if (!user_id || !action) {
    return NextResponse.json({ error: 'user_id and action required' }, { status: 400 });
  }

  // Prevent self-removal
  if (user_id === user.id && action === 'remove') {
    return NextResponse.json({ error: 'Cannot remove yourself' }, { status: 400 });
  }

  if (action === 'update_role') {
    if (!['company_admin', 'member', 'viewer'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    await supabase
      .from('users')
      .update({ role })
      .eq('id', user_id)
      .eq('company_id', profile.company_id);

    await supabase.from('audit_log').insert({
      company_id: profile.company_id,
      user_id: user.id,
      action: 'team_member_role_changed',
      entity_type: 'user',
      entity_id: user_id,
      details: { new_role: role },
    });

    return NextResponse.json({ success: true });
  }

  if (action === 'remove') {
    // Soft delete
    await supabase
      .from('users')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', user_id)
      .eq('company_id', profile.company_id);

    await supabase.from('audit_log').insert({
      company_id: profile.company_id,
      user_id: user.id,
      action: 'team_member_removed',
      entity_type: 'user',
      entity_id: user_id,
    });

    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
