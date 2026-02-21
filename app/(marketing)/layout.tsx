import Link from 'next/link';

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-rs-navy text-gray-300">
      {/* Nav */}
      <nav className="border-b border-white/5 px-6 py-4">
        <div className="mx-auto max-w-4xl flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-white">
            Recover<span className="text-rs-teal">Score</span>
          </Link>
          <Link href="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
            Sign In
          </Link>
        </div>
      </nav>

      {/* Content */}
      <main className="mx-auto max-w-3xl px-6 py-16">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-8">
        <div className="mx-auto max-w-4xl flex items-center justify-between text-xs text-gray-600">
          <span>&copy; 2026 RecoverScore</span>
          <div className="flex gap-4">
            <Link href="/privacy-policy" className="hover:text-gray-400">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-400">Terms</Link>
            <Link href="/security" className="hover:text-gray-400">Security</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
