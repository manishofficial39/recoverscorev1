'use client';

import { useState } from 'react';
import InfoCaptureForm from '@/components/InfoCaptureForm';
import ExecutiveAssessment from '@/components/ExecutiveAssessment';

export default function ExecutiveAssessPage() {
  const [assessmentData, setAssessmentData] = useState<{
    assessment_id: string;
    display_id: string;
    participant_id: string;
  } | null>(null);

  if (!assessmentData) {
    return (
      <InfoCaptureForm
        assessmentType="executive"
        onComplete={(data) => {
          setAssessmentData({
            assessment_id: data.assessment_id,
            display_id: data.display_id,
            participant_id: data.participant_id,
          });
        }}
      />
    );
  }

  // Once info captured, render the assessment
  // ExecutiveAssessment needs assessment_id for saving responses
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--rs-surface)' }}>
      <ExecutiveAssessment
        assessmentId={assessmentData.assessment_id}
        displayId={assessmentData.display_id}
        isPublic={true}
      />
    </div>
  );
}
