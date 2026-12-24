import { redirect } from 'next/navigation';

export default function LegacyDepartmentRedirect() {
  redirect('/review');
}
