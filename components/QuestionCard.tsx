'use client';

import { useState, useCallback, useEffect, useRef } from 'react';

interface QuestionCardProps {
  question: {
    id: string;
    question_id: string;
    question_text: string;
    answer_type: string;
    score_map: Record<string, number> | null;
    sub_domain: string;
    weight: number;
    is_deal_breaker: boolean;
    deal_breaker_ceiling: string | null;
  };
  savedAnswer: string | null;
  savedEvidence: string | null;
  onAnswer: (questionId: string, answerRaw: string, answerValue: number) => void;
  onEvidence: (questionId: string, notes: string) => void;
}

const MATURITY_LABELS: Record<string, string> = {
  '1': 'No capability / unknown',
  '2': 'Initial / ad-hoc',
  '3': 'Developing / documented',
  '4': 'Managed / tested',
  '5': 'Optimized / continuous',
};

export default function QuestionCard({
  question, savedAnswer, savedEvidence, onAnswer, onEvidence,
}: QuestionCardProps) {
  const [evidence, setEvidence] = useState(savedEvidence || '');
  const [showEvidence, setShowEvidence] = useState(!!savedEvidence);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const handleEvidenceChange = useCallback((value: string) => {
    setEvidence(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onEvidence(question.id, value), 800);
  }, [question.id, onEvidence]);

  useEffect(() => {
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, []);

  function getOptions(): { key: string; label: string; value: number }[] {
    if (question.answer_type === 'maturity_1_5') {
      return ['1','2','3','4','5'].map((k) => ({ key: k, label: MATURITY_LABELS[k] || k, value: parseInt(k) }));
    }
    if (question.score_map) {
      return Object.entries(question.score_map)
        .sort(([, a], [, b]) => a - b)
        .map(([key, val]) => ({ key, label: formatLabel(key), value: val }));
    }
    return [];
  }

  const options = getOptions();
  const isAnswered = savedAnswer !== null;

  return (
    <div className={`rs-card p-5 transition-all duration-300 ${isAnswered ? 'border-l-[3px]' : ''}`}
      style={isAnswered ? { borderLeftColor: 'var(--rs-teal)' } : undefined}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono text-[var(--rs-text-tertiary)]">
            {question.question_id}
          </span>
          <span className="text-[11px] text-[var(--rs-text-tertiary)]">
            {question.sub_domain}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {question.is_deal_breaker && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rs-critical-wash)] px-2 py-0.5 text-[10px] font-semibold text-[var(--rs-critical)]">
              <span className="w-1 h-1 rounded-full bg-[var(--rs-critical)]" />
              DB &middot; {question.deal_breaker_ceiling}
            </span>
          )}
          {question.weight > 1 && (
            <span className="rounded-full bg-[var(--rs-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--rs-text-tertiary)]">
              &times;{question.weight}
            </span>
          )}
        </div>
      </div>

      {/* Question */}
      <p className="text-sm font-medium text-[var(--rs-text-primary)] leading-relaxed mb-4">
        {question.question_text}
      </p>

      {/* Options */}
      <div className="space-y-1.5 mb-3" role="radiogroup" aria-label={`Options for ${question.question_id}`}>
        {options.map((opt) => {
          const isSelected = savedAnswer === opt.key;
          return (
            <button
              key={opt.key}
              onClick={() => onAnswer(question.id, opt.key, opt.value)}
              role="radio"
              aria-checked={isSelected}
              className={`
                w-full text-left rounded-[var(--radius-md)] border px-3 py-2.5 text-sm transition-all duration-200
                ${isSelected
                  ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)] shadow-[var(--shadow-glow-teal)]'
                  : 'border-[var(--rs-border)] bg-[var(--rs-card)] hover:border-[var(--rs-text-tertiary)] hover:bg-[var(--rs-surface)]'
                }
              `}
            >
              <div className="flex items-center gap-2.5">
                <span className={`
                  flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all duration-200
                  ${isSelected
                    ? 'bg-[var(--rs-teal)] text-white'
                    : 'bg-[var(--rs-surface)] text-[var(--rs-text-tertiary)] border border-[var(--rs-border)]'
                  }
                `}>
                  {opt.value}
                </span>
                <span className={`transition-colors ${isSelected ? 'text-[var(--rs-text-primary)] font-medium' : 'text-[var(--rs-text-secondary)]'}`}>
                  {opt.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Evidence toggle + textarea */}
      {!showEvidence ? (
        <button
          onClick={() => setShowEvidence(true)}
          className="text-[12px] font-medium text-[var(--rs-text-tertiary)] hover:text-[var(--rs-teal)] transition-colors"
        >
          + Add evidence notes
        </button>
      ) : (
        <div className="animate-fade-in">
          <label className="block text-[11px] font-medium text-[var(--rs-text-tertiary)] mb-1.5 uppercase tracking-wider">
            Evidence / Notes
          </label>
          <textarea
            value={evidence}
            onChange={(e) => handleEvidenceChange(e.target.value)}
            placeholder="Tool names, last test date, supporting documentation..."
            rows={2}
            className="rs-input text-sm resize-none"
          />
        </div>
      )}
    </div>
  );
}

function formatLabel(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
