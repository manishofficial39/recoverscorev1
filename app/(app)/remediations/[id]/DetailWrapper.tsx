'use client';

import { useState, useCallback } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';
import RemediationDetailClient from '@/components/RemediationDetailClient';
import AIConversation from '@/components/AIConversation';

interface DetailWrapperProps {
  remediation: any;
  teamMembers: Array<{ id: string; full_name: string; email: string }>;
  isAdmin: boolean;
}

export default function RemediationDetailWrapper({
  remediation: initialRemediation,
  teamMembers,
  isAdmin,
}: DetailWrapperProps) {
  const supabase = createBrowserSupabaseClient();
  const [remediation, setRemediation] = useState(initialRemediation);

  const reload = useCallback(async () => {
    const { data } = await supabase
      .from('remediations')
      .select('*')
      .eq('id', remediation.id)
      .single();
    if (data) setRemediation(data);
  }, [remediation.id]);

  return (
    <>
      <RemediationDetailClient
        remediation={remediation}
        teamMembers={teamMembers}
        isAdmin={isAdmin}
        onUpdate={reload}
      />

      <AIConversation
        remediationId={remediation.id}
        conversation={remediation.ai_conversation || []}
        status={remediation.status}
        aiVerified={remediation.ai_verified || false}
        rounds={remediation.ai_verification_rounds || 0}
        isAdmin={isAdmin}
        onUpdate={reload}
      />
    </>
  );
}
