import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase';
import NavSidebar from '@/components/NavSidebar';

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase
    .from('users')
    .select('*, companies(name)')
    .eq('id', user.id)
    .single();

  return (
    <div className="flex h-screen bg-[var(--rs-surface)]">
      <NavSidebar
        user={{
          email: user.email || '',
          fullName: profile?.full_name || '',
          role: profile?.role || 'member',
          companyName: (profile?.companies as any)?.name || '',
        }}
      />

      <main className="flex-1 overflow-y-auto rs-scroll pt-14 lg:pt-0">
        <div className="mx-auto max-w-[1120px] px-5 py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
