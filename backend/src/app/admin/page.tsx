import { redirect } from 'next/navigation';
import { getServerAdminSession } from '@/lib/auth-server';

export default async function AdminIndexPage() {
  const session = await getServerAdminSession();
  if (session) {
    redirect('/admin/dashboard');
  }
  redirect('/admin/login');
}
