import { redirect } from 'next/navigation';

/**
 * /assess/deep/[domain] — Redirect to main deep assessment page.
 * Domain navigation is handled client-side within DeepAssessment component.
 * This route exists to support direct links and bookmarks.
 */
export default function DomainAssessmentPage({
  params,
}: {
  params: { domain: string };
}) {
  // Redirect to main deep assessment page
  // The DeepAssessment component handles domain navigation internally
  redirect('/assess/deep');
}
