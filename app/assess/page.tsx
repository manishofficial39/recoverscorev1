'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import CodeEntry from '@/components/CodeEntry';
import InfoCaptureForm from '@/components/InfoCaptureForm';

type Step = 'code' | 'info';

export default function AssessGateway() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('code');
  const [codeData, setCodeData] = useState<{
    code_id: string;
    assessment_type: string;
    company_label: string;
    partner_name: string | null;
    expires_at: string;
  } | null>(null);

  if (step === 'code' && !codeData) {
    return (
      <CodeEntry
        onValidated={(data) => {
          setCodeData(data);
          setStep('info');
        }}
      />
    );
  }

  if (step === 'info' && codeData) {
    return (
      <InfoCaptureForm
        assessmentType={codeData.assessment_type as 'workshop_60' | 'full_115'}
        codeId={codeData.code_id}
        companyLabel={codeData.company_label}
        partnerFromCode={codeData.partner_name || undefined}
        expiresAt={codeData.expires_at}
        onComplete={(data) => {
          const route = codeData.assessment_type === 'workshop_60'
            ? `/assess/workshop?id=${data.assessment_id}`
            : `/assess/full?id=${data.assessment_id}`;
          router.push(route);
        }}
      />
    );
  }

  return null;
}
