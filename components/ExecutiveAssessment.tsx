'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { RATING_SCALE } from '@/lib/constants';
import type { Rating } from '@/lib/types';
import RatingBadge from '@/components/RatingBadge';

interface QuestionData {
  id: string;
  question_id: string;
  domain: string;
  sub_domain: string;
  question_text: string;
  score_map: Record<string, string> | null;
  weight: number;
  is_deal_breaker: boolean;
  deal_breaker_ceiling: string | null;
}

interface Props {
  questions: QuestionData[];
  companyId: string;
  userId: string;
  existingAssessmentId: string | null;
  existingResponses: Record<string, { answer_raw: string; id: string }>;
}

const DOMAIN_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  D1: { bg: 'rgba(37,99,235,0.08)',  text: '#2563EB', dot: '#2563EB' },
  D2: { bg: 'rgba(139,92,246,0.08)', text: '#7C3AED', dot: '#7C3AED' },
  D3: { bg: 'rgba(234,88,12,0.08)',  text: '#EA580C', dot: '#EA580C' },
  D4: { bg: 'rgba(220,38,38,0.08)',  text: '#DC2626', dot: '#DC2626' },
  D5: { bg: 'rgba(22,163,74,0.08)',  text: '#16A34A', dot: '#16A34A' },
  D6: { bg: 'rgba(202,138,4,0.08)',  text: '#CA8A04', dot: '#CA8A04' },
  D7: { bg: 'rgba(13,148,136,0.08)', text: '#0D9488', dot: '#0D9488' },
  D8: { bg: 'rgba(107,114,128,0.08)',text: '#4B5563', dot: '#4B5563' },
};

export default function ExecutiveAssessment({
  questions, companyId, userId, existingAssessmentId, existingResponses,
}: Props) {
  const router = useRouter();
  const supabase = createClient();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const [qId, resp] of Object.entries(existingResponses)) init[qId] = resp.answer_raw;
    return init;
  });
  const [assessmentId, setAssessmentId] = useState<string | null>(existingAssessmentId);
  const [phase, setPhase] = useState<'intro' | 'questions' | 'calculating' | 'result'>('intro');
  const [scoreResult, setScoreResult] = useState<{
    overallMaturity: number; overallRating: Rating; isCapped: boolean;
    cappedBy: string | null; preCapRating: Rating; remediations_created: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const allAnswered = answeredCount >= totalQuestions;

  // Timer
  useEffect(() => {
    if (phase === 'questions') timerRef.current = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  // Assessment creation
  const ensureAssessment = useCallback(async () => {
    if (assessmentId) return assessmentId;
    const { data, error } = await supabase.from('assessments').insert({
      company_id: companyId, initiated_by: userId, assessment_type: 'executive', status: 'in_progress',
    }).select('id').single();
    if (error || !data) { setError('Failed to create assessment'); return null; }
    setAssessmentId(data.id);
    return data.id;
  }, [assessmentId, companyId, userId, supabase]);

  // Answer
  const selectAnswer = useCallback(async (answerKey: string) => {
    if (!currentQuestion) return;
    const qId = currentQuestion.id;
    setAnswers((prev) => ({ ...prev, [qId]: answerKey }));
    const aId = await ensureAssessment();
    if (!aId) return;
    const answerValue = parseFloat(answerKey);
    const existing = existingResponses[qId];
    if (existing) {
      await supabase.from('responses').update({
        answer_raw: answerKey, answer_value: answerValue, answered_by: userId, answered_at: new Date().toISOString(),
      }).eq('id', existing.id);
    } else {
      await supabase.from('responses').upsert({
        assessment_id: aId, question_id: qId, answered_by: userId, answer_raw: answerKey, answer_value: answerValue,
      }, { onConflict: 'assessment_id,question_id' });
    }
    setTimeout(() => { if (currentIndex < totalQuestions - 1) setCurrentIndex((i) => i + 1); }, 300);
  }, [currentQuestion, currentIndex, totalQuestions, ensureAssessment, userId, existingResponses, supabase]);

  // Navigation
  const goBack = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const goForward = () => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1));

  // Keyboard
  useEffect(() => {
    if (phase !== 'questions') return;
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') goBack();
      if (e.key === 'ArrowRight') goForward();
      if (['1','2','3','4','5'].includes(e.key)) selectAnswer(e.key);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, currentIndex, selectAnswer]);

  // Submit
  const handleSubmit = async () => {
    if (answeredCount < totalQuestions) {
      setError(`Please answer all ${totalQuestions} questions. ${totalQuestions - answeredCount} remaining.`);
      return;
    }
    setPhase('calculating'); setError(''); setSaving(true);
    try {
      const res = await fetch('/api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ assessment_id: assessmentId }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Score calculation failed');
      setScoreResult(data); setPhase('result');
    } catch (err: any) { setError(err.message); setPhase('questions'); }
    finally { setSaving(false); }
  };

  function getAnswerOptions(q: QuestionData): { key: string; label: string }[] {
    if (!q.score_map) return [
      { key: '1', label: 'No capability' }, { key: '2', label: 'Initial / Ad-hoc' },
      { key: '3', label: 'Developing' }, { key: '4', label: 'Managed' }, { key: '5', label: 'Optimized' },
    ];
    return Object.entries(q.score_map).sort(([a], [b]) => parseInt(a) - parseInt(b)).map(([key, desc]) => ({ key, label: desc }));
  }

  // ==== INTRO ====
  if (phase === 'intro') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md text-center animate-fade-in">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-[var(--rs-teal-wash)] flex items-center justify-center mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--rs-text-primary)]">Executive Assessment</h1>
          <p className="mt-3 text-sm text-[var(--rs-text-secondary)] leading-relaxed max-w-sm mx-auto">
            {totalQuestions} scenario-based questions across 7 domains. Select the response that best describes your organization.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[{ v: String(totalQuestions), l: 'Questions' }, { v: '~15', l: 'Minutes' }, { v: '7', l: 'Domains' }].map(({ v, l }) => (
              <div key={l} className="rs-card p-3 text-center">
                <p className="text-lg font-bold text-[var(--rs-text-primary)] font-mono">{v}</p>
                <p className="text-[11px] text-[var(--rs-text-tertiary)]">{l}</p>
              </div>
            ))}
          </div>
          {existingAssessmentId && answeredCount > 0 && (
            <div className="mt-4 rounded-[var(--radius-md)] bg-[var(--rs-teal-wash)] border border-[var(--rs-teal)]/20 px-4 py-3">
              <p className="text-[12px] text-[var(--rs-teal)] font-medium">{answeredCount} of {totalQuestions} answers saved. Progress will be restored.</p>
            </div>
          )}
          <button onClick={() => setPhase('questions')} className="rs-btn rs-btn-primary mt-8">
            {existingAssessmentId && answeredCount > 0 ? 'Continue Assessment' : 'Begin Assessment'}
          </button>
          <p className="mt-4 text-[11px] text-[var(--rs-text-tertiary)]">Keyboard: 1-5 to answer &middot; &larr;&rarr; to navigate</p>
        </div>
      </div>
    );
  }

  // ==== CALCULATING ====
  if (phase === 'calculating') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="mx-auto w-14 h-14 rounded-full border-[3px] border-[var(--rs-border)] border-t-[var(--rs-teal)] animate-spin" />
          <p className="mt-6 text-lg font-semibold text-[var(--rs-text-primary)]">Calculating your rating</p>
          <p className="mt-2 text-sm text-[var(--rs-text-tertiary)]">Analyzing {totalQuestions} responses across 7 domains</p>
        </div>
      </div>
    );
  }

  // ==== RESULT ====
  if (phase === 'result' && scoreResult) {
    const ratingDef = RATING_SCALE[scoreResult.overallRating];
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="max-w-lg text-center">
          <p className="rs-section-label animate-fade-in">Your Ransomware Recovery Readiness Rating</p>
          <div className="mt-8 animate-badge-reveal">
            <RatingBadge rating={scoreResult.overallRating} size="xl" maturity={scoreResult.overallMaturity} showLabel />
          </div>
          <p className="mt-4 text-sm font-medium animate-fade-in" style={{ color: ratingDef.color, animationDelay: '400ms' }}>
            Maturity Score: {scoreResult.overallMaturity.toFixed(2)} / 5.00
          </p>
          {scoreResult.isCapped && (
            <div className="mt-6 rs-card p-4 text-left border-l-4 animate-slide-up" style={{ borderLeftColor: 'var(--rs-critical)', animationDelay: '600ms' }}>
              <p className="text-sm font-semibold text-[var(--rs-critical)]">Deal-Breaker Ceiling Active</p>
              <p className="text-[13px] text-[var(--rs-text-secondary)] mt-1">
                Rating capped at {scoreResult.overallRating} from {scoreResult.preCapRating} due to {scoreResult.cappedBy}-ceiling gaps.
              </p>
            </div>
          )}
          <div className="mt-6 flex items-center justify-center gap-6 text-sm text-[var(--rs-text-tertiary)] animate-fade-in" style={{ animationDelay: '700ms' }}>
            <span className="font-mono">{formatTime(elapsedSeconds)}</span>
            <span className="w-1 h-1 rounded-full bg-[var(--rs-border)]" />
            <span>{scoreResult.remediations_created} gaps identified</span>
          </div>
          <div className="mt-8 flex gap-3 justify-center animate-fade-in" style={{ animationDelay: '800ms' }}>
            <button onClick={() => router.push('/dashboard')} className="rs-btn rs-btn-primary">View Dashboard</button>
            {scoreResult.remediations_created > 0 && (
              <button onClick={() => router.push('/remediations')} className="rs-btn rs-btn-secondary">View Remediations</button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ==== QUESTIONS ====
  const options = getAnswerOptions(currentQuestion);
  const selectedAnswer = answers[currentQuestion.id];
  const ds = DOMAIN_COLORS[currentQuestion.domain.slice(0, 2)] || DOMAIN_COLORS.D1;

  return (
    <div className="mx-auto max-w-3xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-sm font-semibold text-[var(--rs-text-primary)] font-mono whitespace-nowrap">
            {currentIndex + 1}<span className="text-[var(--rs-text-tertiary)] font-normal">/{totalQuestions}</span>
          </span>
          <div className="flex-1 h-1.5 bg-[var(--rs-border-subtle)] rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progressPercent}%`, background: 'var(--rs-teal)' }} />
          </div>
          <span className="text-[12px] text-[var(--rs-text-tertiary)] font-medium whitespace-nowrap">{answeredCount} answered</span>
        </div>
        <span className="ml-4 text-[12px] text-[var(--rs-text-tertiary)] font-mono tabular-nums">{formatTime(elapsedSeconds)}</span>
      </div>

      {error && (
        <div className="mb-5 rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border border-red-200 px-4 py-3 flex items-center justify-between">
          <p className="text-[13px] text-red-700">{error}</p>
          <button onClick={() => setError('')} className="text-[12px] text-red-600 font-medium hover:text-red-800">Dismiss</button>
        </div>
      )}

      {/* Domain badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold" style={{ background: ds.bg, color: ds.text }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: ds.dot }} />
          {currentQuestion.domain}
        </span>
        {currentQuestion.is_deal_breaker && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rs-critical-wash)] px-2.5 py-1 text-[11px] font-semibold text-[var(--rs-critical)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--rs-critical)]" />
            Deal-Breaker &middot; {currentQuestion.deal_breaker_ceiling} ceiling
          </span>
        )}
      </div>

      {/* Question */}
      <h2 className="text-lg font-semibold text-[var(--rs-text-primary)] leading-relaxed mb-6">
        {currentQuestion.question_text}
      </h2>

      {/* Options */}
      <div className="space-y-2.5" role="radiogroup" aria-label="Answer options">
        {options.map((option) => {
          const isSelected = selectedAnswer === option.key;
          return (
            <button key={option.key} onClick={() => selectAnswer(option.key)} role="radio" aria-checked={isSelected}
              className={`w-full text-left rounded-[var(--radius-md)] border-2 p-4 transition-all duration-200 ${
                isSelected
                  ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)] shadow-[var(--shadow-glow-teal)]'
                  : 'border-[var(--rs-border)] bg-[var(--rs-card)] hover:border-[var(--rs-text-tertiary)] hover:bg-[var(--rs-surface)]'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-200 ${
                  isSelected ? 'bg-[var(--rs-teal)] text-white scale-110' : 'bg-[var(--rs-surface)] text-[var(--rs-text-tertiary)] border border-[var(--rs-border)]'
                }`}>
                  {option.key}
                </span>
                <span className={`text-sm leading-relaxed transition-colors ${isSelected ? 'text-[var(--rs-text-primary)] font-medium' : 'text-[var(--rs-text-secondary)]'}`}>
                  {option.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Navigation */}
      <div className="mt-8 flex items-center justify-between">
        <button onClick={goBack} disabled={currentIndex === 0} className="rs-btn rs-btn-secondary rs-btn-sm" aria-label="Previous question">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
          Back
        </button>

        <div className="flex gap-1" role="tablist" aria-label="Question navigation">
          {questions.map((q, i) => (
            <button key={q.id} onClick={() => setCurrentIndex(i)} role="tab" aria-selected={i === currentIndex}
              aria-label={`Question ${i + 1}${answers[q.id] ? ', answered' : ''}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === currentIndex ? 'w-6 bg-[var(--rs-teal)]' : answers[q.id] ? 'w-2 bg-[var(--rs-teal)]/40' : 'w-2 bg-[var(--rs-border)]'
              }`}
            />
          ))}
        </div>

        {currentIndex === totalQuestions - 1 && allAnswered ? (
          <button onClick={handleSubmit} disabled={saving} className="rs-btn rs-btn-primary rs-btn-sm">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Get My Rating'}
          </button>
        ) : (
          <button onClick={goForward} disabled={currentIndex === totalQuestions - 1} className="rs-btn rs-btn-secondary rs-btn-sm" aria-label="Next question">
            Next
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </button>
        )}
      </div>

      {allAnswered && currentIndex !== totalQuestions - 1 && (
        <div className="mt-5 text-center animate-fade-in">
          <button onClick={handleSubmit} disabled={saving} className="rs-btn rs-btn-primary">
            All {totalQuestions} answered &mdash; Get My Rating
          </button>
        </div>
      )}
    </div>
  );
}
