'use client';

import { useState, useRef, useEffect } from 'react';

interface AIConversationProps {
  remediationId: string;
  conversation: Array<{ role: string; content: string; timestamp?: string }>;
  status: string;
  aiVerified: boolean;
  rounds: number;
  isAdmin: boolean;
  onUpdate: () => void;
}

export default function AIConversation({
  remediationId,
  conversation,
  status,
  aiVerified,
  rounds,
  isAdmin,
  onUpdate,
}: AIConversationProps) {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [forceAccepting, setForceAccepting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation, result]);

  const handleSubmit = async () => {
    if (notes.length < 50) return;
    setLoading(true);
    setResult(null);

    const res = await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remediation_id: remediationId, resolution_notes: notes }),
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
    setNotes('');
    onUpdate();
  };

  const handleForceAccept = async () => {
    if (!confirm('Force-accept this remediation without AI verification? This action is audit-logged.')) return;
    setForceAccepting(true);

    await fetch('/api/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remediation_id: remediationId, resolution_notes: 'Force-accepted by admin', force_accept: true }),
    });

    setForceAccepting(false);
    onUpdate();
  };

  const isResolved = status === 'resolved' || status === 'wont_fix';
  const canSubmit = !isResolved && notes.length >= 50;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rs-section-label">AI Verification</span>
          {aiVerified && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--rs-success-wash)] border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M20 6L9 17l-5-5" />
              </svg>
              VERIFIED
            </span>
          )}
          {!aiVerified && rounds > 0 && (
            <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
              Round {rounds} of 3
            </span>
          )}
        </div>

        {isAdmin && !isResolved && !aiVerified && (
          <button
            onClick={handleForceAccept}
            disabled={forceAccepting}
            className="rs-btn rs-btn-secondary rs-btn-xs text-[var(--rs-warning)]"
          >
            {forceAccepting ? 'Accepting...' : 'Force Accept'}
          </button>
        )}
      </div>

      {/* Conversation thread */}
      {conversation.length > 0 && (
        <div className="rs-card p-4 max-h-[400px] overflow-y-auto rs-scroll space-y-3">
          {conversation.map((msg, i) => (
            <ChatBubble key={i} role={msg.role} content={msg.content} />
          ))}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Latest result */}
      {result && (
        <ResultCard result={result} />
      )}

      {/* Input area */}
      {!isResolved && !aiVerified && (
        <div className="rs-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[12px] font-medium text-[var(--rs-text-secondary)]">
              {rounds === 0 ? 'Describe what you did to remediate this gap' : 'Provide additional details'}
            </label>
            <span className={`text-[11px] font-mono ${notes.length >= 50 ? 'text-[var(--rs-success)]' : 'text-[var(--rs-text-tertiary)]'}`}>
              {notes.length}/50 min
            </span>
          </div>

          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rs-input !h-28 resize-none"
            placeholder="Describe the specific actions taken, tools configured, procedures documented, and any testing performed to address this gap..."
          />

          <div className="flex items-center justify-between">
            <p className="text-[11px] text-[var(--rs-text-tertiary)]">
              AI will verify your remediation claim using the Socratic method
            </p>
            <button
              onClick={handleSubmit}
              disabled={!canSubmit || loading}
              className="rs-btn rs-btn-primary rs-btn-sm"
            >
              {loading ? (
                <>
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : (
                'Submit for Verification'
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatBubble({ role, content }: { role: string; content: string }) {
  const isUser = role === 'user';
  const isSystem = role === 'system';

  if (isSystem) {
    return (
      <div className="text-center py-2">
        <span className="text-[11px] text-[var(--rs-text-tertiary)] italic">{content}</span>
      </div>
    );
  }

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-[13px] leading-relaxed ${
          isUser
            ? 'bg-[var(--rs-teal)] text-white rounded-br-md'
            : 'bg-[var(--rs-surface)] border border-[var(--rs-border)] text-[var(--rs-text-primary)] rounded-bl-md'
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--rs-teal)" strokeWidth="2">
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            <span className="text-[10px] font-bold text-[var(--rs-teal)] uppercase tracking-wider">AI Assessor</span>
          </div>
        )}
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}

function ResultCard({ result }: { result: any }) {
  const statusConfig: Record<string, { bg: string; border: string; text: string; icon: React.ReactNode }> = {
    VERIFIED: {
      bg: 'bg-[var(--rs-success-wash)]',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5" /></svg>,
    },
    NEEDS_MORE_INFO: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>,
    },
    INSUFFICIENT: {
      bg: 'bg-[var(--rs-critical-wash)]',
      border: 'border-red-200',
      text: 'text-red-700',
      icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" /></svg>,
    },
  };

  const cfg = statusConfig[result.status] || statusConfig.NEEDS_MORE_INFO;

  return (
    <div className={`rounded-[var(--radius-lg)] ${cfg.bg} border ${cfg.border} p-4 animate-slide-up`}>
      <div className="flex items-center gap-2 mb-2">
        <span className={cfg.text}>{cfg.icon}</span>
        <span className={`text-sm font-bold ${cfg.text}`}>{result.status.replace(/_/g, ' ')}</span>
      </div>
      <p className="text-[13px] text-[var(--rs-text-secondary)] leading-relaxed">{result.message}</p>

      {result.followup_questions?.length > 0 && (
        <div className="mt-3 space-y-2">
          <p className="text-[11px] font-semibold text-[var(--rs-text-tertiary)] uppercase tracking-wider">Follow-up questions</p>
          {result.followup_questions.map((q: string, i: number) => (
            <div key={i} className="flex gap-2 text-[13px]">
              <span className={`shrink-0 font-mono font-bold ${cfg.text}`}>{i + 1}.</span>
              <span className="text-[var(--rs-text-secondary)]">{q}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
