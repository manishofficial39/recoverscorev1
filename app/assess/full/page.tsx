'use client';

import { useSearchParams } from 'next/navigation';
import DeepAssessment from '@/components/DeepAssessment';

export default function FullAssessPage() {
  const params = useSearchParams();
  const assessmentId = params.get('id');

  if (!assessmentId) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--rs-navy)' }}>
        <div className="rs-card p-8 max-w-sm text-center">
          <p className="text-[var(--rs-text-primary)] font-medium">Missing assessment ID</p>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-2">
            Please use a valid access code at{' '}
            <a href="/assess" className="text-[var(--rs-teal)] hover:underline">/assess</a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--rs-surface)' }}>
      <DeepAssessment assessmentId={assessmentId} isPublic={true} />
    </div>
  );
}
