'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import QuestionCard from './QuestionCard';
import ExpiryCountdown from './ExpiryCountdown';
import RatingBadge from './RatingBadge';

// 7-Pillar → Domain mapping
const PILLAR_CONFIG = [
  { id: 'P1', label: 'Resilience Foundations', domains: ['D1: Recovery Testing', 'D2: Backup Infrastructure'], color: '#0D9488' },
  { id: 'P2', label: 'Cloud & SaaS Protection', domains: ['D3: Disaster Recovery'], color: '#0EA5E9' },
  { id: 'P3', label: 'AI & Next-Gen Workloads', domains: ['D7: AI Resilience'], color: '#8B5CF6', conditional: true },
  { id: 'P4', label: 'Operational Readiness', domains: ['D4: Incident Response'], color: '#F59E0B' },
  { id: 'P5', label: 'Executive & Board Preparedness', domains: ['D5: Organizational Readiness'], color: '#EC4899' },
  { id: 'P6', label: 'Compliance & Risk Alignment', domains: ['D8: Compliance & Audit'], color: '#6366F1', conditional: true },
  { id: 'P7', label: 'Ecosystem & Dependency', domains: ['D6: Vendor & Supply Chain'], color: '#14B8A6' },
];

interface WorkshopAssessmentProps {
  assessmentId: string;
}

export default function WorkshopAssessment({ assessmentId }: WorkshopAssessmentProps) {
  const supabase = createClient();

  const [questions, setQuestions] = useState<any[]>([]);
  const [responses, setResponses] = useState<Record<string, number>>({});
  const [activePillar, setActivePillar] = useState(0);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [displayId, setDisplayId] = useState('');
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [done, setDone] = useState(false);
  const [rating, setRating] = useState<any>(null);
  const [expired, setExpired] = useState(false);

  // Setup: AI & compliance toggles (from tech profile)
  const [includeAI, setIncludeAI] = useState(false);
  const [includeCompliance, setIncludeCompliance] = useState(false);
  const [setupDone, setSetupDone] = useState(false);

  useEffect(() => {
    loadAssessment();
  }, [assessmentId]);

  const loadAssessment = async () => {
    // Fetch assessment metadata
    const { data: assessment } = await supabase
      .from('assessments')
      .select('id, expires_at, assessment_display_id, status, locked_at')
      .eq('id', assessmentId)
      .single();

    if (!assessment) {
      setLoading(false);
      return;
    }

    if (assessment.locked_at || (assessment.expires_at && new Date() >= new Date(assessment.expires_at))) {
      setExpired(true);
      setLoading(false);
      return;
    }

    setExpiresAt(assessment.expires_at);
    setDisplayId(assessment.assessment_display_id || '');

    if (assessment.status === 'completed') {
      setDone(true);
      // Load score
      const { data: score } = await supabase
        .from('scores')
        .select('*')
        .eq('assessment_id', assessmentId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      if (score) setRating(score);
      setLoading(false);
      return;
    }

    // Fetch workshop questions
    const { data: qs } = await supabase
      .from('questions')
      .select('*')
      .eq('include_in_workshop', true)
      .eq('is_active', true)
      .order('question_id');

    setQuestions(qs || []);

    // Fetch existing responses
    const { data: resps } = await supabase
      .from('responses')
      .select('question_id, answer_value')
      .eq('assessment_id', assessmentId);

    const respMap: Record<string, number> = {};
    (resps || []).forEach((r) => { respMap[r.question_id] = r.answer_value; });
    setResponses(respMap);

    setLoading(false);
  };

  const activePillars = PILLAR_CONFIG.filter((p) => {
    if (p.id === 'P3' && !includeAI) return false;
    if (p.id === 'P6' && !includeCompliance) return false;
    return true;
  });

  const getQuestionsForPillar = (pillar: typeof PILLAR_CONFIG[0]) => {
    return questions.filter((q) => pillar.domains.includes(q.domain));
  };

  const totalQuestions = activePillars.reduce((sum, p) => sum + getQuestionsForPillar(p).length, 0);
  const answeredCount = Object.keys(responses).length;
  const allAnswered = answeredCount >= totalQuestions && totalQuestions > 0;

  const handleAnswer = useCallback(async (questionId: string, value: number) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }));

    // Save to DB
    const question = questions.find((q) => q.question_id === questionId);
    if (!question) return;

    await supabase.from('responses').upsert({
      assessment_id: assessmentId,
      question_id: questionId,
      answer_value: value,
    }, { onConflict: 'assessment_id,question_id' });
  }, [assessmentId, questions, supabase]);

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assessment_id: assessmentId }),
      });
      const data = await res.json();
      if (data.score) {
        setRating(data.score);
        setDone(true);
      }
    } catch (err) {
      console.error('Score calculation failed:', err);
    }
    setCalculating(false);
  };

  // Expired state
  if (expired) {
    return (
      <div className="max-w-lg mx-auto p-8 mt-20 text-center animate-fade-in">
        <div className="rs-card p-10">
          <div className="w-16 h-16 rounded-2xl bg-[var(--rs-critical-wash)] flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--rs-critical)" strokeWidth="2">
              <circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[var(--rs-text-primary)]">Assessment Expired</h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-2">
            The assessment window has closed. Contact your facilitator for a new access code.
          </p>
          {displayId && (
            <p className="text-[11px] font-mono text-[var(--rs-text-tertiary)] mt-4">{displayId}</p>
          )}
        </div>
      </div>
    );
  }

  // Loading
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="w-8 h-8 border-3 border-[var(--rs-border)] border-t-[var(--rs-teal)] rounded-full animate-spin" />
      </div>
    );
  }

  // Done state — show results
  if (done && rating) {
    return (
      <div className="max-w-lg mx-auto p-8 mt-20 text-center animate-fade-in">
        <div className="rs-card p-10">
          <div className="animate-badge-reveal">
            <RatingBadge rating={rating.overall_rating} size="xl" />
          </div>
          <p className="text-[13px] text-[var(--rs-text-secondary)] mt-4">
            Maturity Score: <span className="font-mono font-bold">{rating.overall_maturity?.toFixed(2)}</span>
          </p>
          {displayId && (
            <p className="text-[11px] font-mono text-[var(--rs-text-tertiary)] mt-2">
              Assessment ID: {displayId}
            </p>
          )}
          {rating.deal_breakers_found > 0 && (
            <div className="mt-4 p-3 rounded-[var(--radius-md)] bg-[var(--rs-critical-wash)] border-l-4 border-[var(--rs-critical)]">
              <p className="text-[12px] text-red-700">
                Rating capped by {rating.deal_breakers_found} deal-breaker{rating.deal_breakers_found > 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Setup screen — tech profile
  if (!setupDone) {
    return (
      <div className="max-w-lg mx-auto p-8 mt-20 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-[var(--rs-teal-wash)] flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[var(--rs-text-primary)] tracking-tight">Workshop Assessment</h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-2">
            7-pillar cyber resilience assessment across 60 curated questions.
          </p>
          {displayId && (
            <p className="text-[11px] font-mono text-[var(--rs-text-tertiary)] mt-1">{displayId}</p>
          )}
          {expiresAt && (
            <div className="flex justify-center mt-3">
              <ExpiryCountdown expiresAt={expiresAt} onExpired={() => setExpired(true)} />
            </div>
          )}
        </div>

        <div className="rs-card p-6 space-y-4">
          <p className="text-[13px] text-[var(--rs-text-secondary)]">
            Does your organization use any of the following? This determines which pillars are included.
          </p>

          <button
            onClick={() => setIncludeAI(!includeAI)}
            className={`rs-card rs-card-interactive w-full p-4 text-left transition-all ${includeAI ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)]' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--rs-text-primary)]">AI / ML Workloads</p>
                <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-0.5">Training models, inference pipelines, AI governance</p>
              </div>
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${includeAI ? 'bg-[var(--rs-teal)] border-[var(--rs-teal)]' : 'border-[var(--rs-border)]'}`}>
                {includeAI && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
              </div>
            </div>
          </button>

          <button
            onClick={() => setIncludeCompliance(!includeCompliance)}
            className={`rs-card rs-card-interactive w-full p-4 text-left transition-all ${includeCompliance ? 'border-[var(--rs-teal)] bg-[var(--rs-teal-wash)]' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--rs-text-primary)]">Regulated Industry</p>
                <p className="text-[12px] text-[var(--rs-text-tertiary)] mt-0.5">Compliance frameworks, audit requirements, regulatory obligations</p>
              </div>
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${includeCompliance ? 'bg-[var(--rs-teal)] border-[var(--rs-teal)]' : 'border-[var(--rs-border)]'}`}>
                {includeCompliance && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3"><path d="M20 6L9 17l-5-5" /></svg>}
              </div>
            </div>
          </button>

          <div className="rs-card p-4 bg-[var(--rs-surface)]">
            <p className="text-[12px] font-medium text-[var(--rs-text-secondary)] mb-2">Assessment scope</p>
            <div className="flex flex-wrap gap-1.5">
              {activePillars.map((p) => (
                <span key={p.id} className="text-[10px] font-mono font-medium px-2 py-1 rounded-full" style={{ backgroundColor: `${p.color}15`, color: p.color }}>
                  {p.id}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-[var(--rs-text-tertiary)] mt-2">
              {activePillars.length} pillars · {questions.filter((q) => activePillars.some((p) => p.domains.includes(q.domain))).length || '~52-62'} questions
            </p>
          </div>

          <button
            onClick={() => setSetupDone(true)}
            className="rs-btn rs-btn-primary w-full"
          >
            Begin Assessment
          </button>
        </div>
      </div>
    );
  }

  // Main assessment UI
  const currentPillar = activePillars[activePillar];
  const pillarQuestions = getQuestionsForPillar(currentPillar);
  const pillarAnswered = pillarQuestions.filter((q) => responses[q.question_id] !== undefined).length;
  const pillarComplete = pillarAnswered === pillarQuestions.length;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col p-4 border-r border-[var(--rs-border)] bg-[var(--rs-card)]">
        {/* Header */}
        <div className="mb-4">
          <p className="text-xs font-bold text-[var(--rs-text-primary)] tracking-tight">
            Recover<span className="text-[var(--rs-teal)]">Score</span>
          </p>
          {displayId && (
            <p className="text-[10px] font-mono text-[var(--rs-text-tertiary)] mt-0.5">{displayId}</p>
          )}
        </div>

        {/* Expiry */}
        {expiresAt && (
          <div className="mb-4">
            <ExpiryCountdown expiresAt={expiresAt} onExpired={() => setExpired(true)} />
          </div>
        )}

        {/* Overall progress */}
        <div className="mb-4">
          <div className="flex justify-between text-[11px] mb-1">
            <span className="text-[var(--rs-text-tertiary)]">Overall</span>
            <span className="font-mono text-[var(--rs-text-secondary)]">{answeredCount}/{totalQuestions}</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--rs-border)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--rs-teal)] transition-all animate-progress-fill"
              style={{ width: `${totalQuestions > 0 ? (answeredCount / totalQuestions) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Pillar nav */}
        <nav className="space-y-1 flex-1 overflow-y-auto rs-scroll">
          {activePillars.map((p, i) => {
            const pqs = getQuestionsForPillar(p);
            const pAns = pqs.filter((q) => responses[q.question_id] !== undefined).length;
            const pDone = pAns === pqs.length && pqs.length > 0;
            const isActive = i === activePillar;

            return (
              <button
                key={p.id}
                onClick={() => setActivePillar(i)}
                className={`w-full text-left p-2.5 rounded-[var(--radius-md)] transition-all ${
                  isActive
                    ? 'bg-[var(--rs-teal-wash)] shadow-[0_0_0_1px_var(--rs-teal)]'
                    : 'hover:bg-[var(--rs-surface)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: `${p.color}15`, color: p.color }}>
                      {p.id}
                    </span>
                    <span className="text-[12px] font-medium text-[var(--rs-text-primary)] truncate max-w-[130px]">
                      {p.label}
                    </span>
                  </div>
                  {pDone && (
                    <div className="w-5 h-5 rounded-full bg-[var(--rs-success-wash)] flex items-center justify-center">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--rs-success)" strokeWidth="3">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="h-1 rounded-full bg-[var(--rs-border)] mt-2 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${pqs.length > 0 ? (pAns / pqs.length) * 100 : 0}%`,
                      backgroundColor: pDone ? 'var(--rs-success)' : p.color,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </nav>

        {/* Submit */}
        {allAnswered && (
          <button
            onClick={handleCalculate}
            disabled={calculating}
            className="rs-btn rs-btn-primary w-full mt-4"
          >
            {calculating ? 'Calculating...' : 'Calculate Rating'}
          </button>
        )}
      </aside>

      {/* Main area */}
      <main className="flex-1 p-6 lg:p-8 max-w-3xl">
        {/* Mobile header */}
        <div className="lg:hidden mb-6">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-mono font-bold px-2 py-1 rounded" style={{ backgroundColor: `${currentPillar.color}15`, color: currentPillar.color }}>
              {currentPillar.id}
            </span>
            {expiresAt && <ExpiryCountdown expiresAt={expiresAt} onExpired={() => setExpired(true)} />}
          </div>
          {/* Mobile pillar selector */}
          <select
            value={activePillar}
            onChange={(e) => setActivePillar(Number(e.target.value))}
            className="rs-input mb-3"
          >
            {activePillars.map((p, i) => (
              <option key={p.id} value={i}>{p.id}: {p.label}</option>
            ))}
          </select>
        </div>

        {/* Pillar header */}
        <div className="mb-6">
          <h1 className="text-xl font-bold text-[var(--rs-text-primary)] tracking-tight">
            {currentPillar.label}
          </h1>
          <p className="text-[13px] text-[var(--rs-text-tertiary)] mt-1">
            {pillarAnswered} of {pillarQuestions.length} questions answered
          </p>
        </div>

        {/* Questions */}
        <div className="space-y-4 stagger">
          {pillarQuestions.map((q) => (
            <QuestionCard
              key={q.question_id}
              question={q}
              value={responses[q.question_id]}
              onAnswer={(v) => handleAnswer(q.question_id, v)}
            />
          ))}
        </div>

        {/* Bottom nav */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-[var(--rs-border)]">
          <button
            onClick={() => setActivePillar(Math.max(0, activePillar - 1))}
            disabled={activePillar === 0}
            className="rs-btn rs-btn-secondary rs-btn-sm"
          >
            ← Previous Pillar
          </button>

          {activePillar < activePillars.length - 1 ? (
            <button
              onClick={() => setActivePillar(activePillar + 1)}
              className="rs-btn rs-btn-primary rs-btn-sm"
            >
              Next Pillar →
            </button>
          ) : allAnswered ? (
            <button
              onClick={handleCalculate}
              disabled={calculating}
              className="rs-btn rs-btn-primary rs-btn-sm"
            >
              {calculating ? 'Calculating...' : 'Calculate Rating'}
            </button>
          ) : (
            <span className="text-[12px] text-[var(--rs-text-tertiary)]">
              {totalQuestions - answeredCount} questions remaining
            </span>
          )}
        </div>
      </main>
    </div>
  );
}
