import type { Metadata } from 'next';
import AdminApp from '@/components/AdminApp';

export const metadata: Metadata = {
  title: '관리자 | ZEPETO Thumbnail Studio',
};

export default function AdminPage() {
  return <AdminApp />;
}
