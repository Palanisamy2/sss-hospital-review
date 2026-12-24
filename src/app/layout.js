import { Toaster } from 'sonner';
import './globals.css';

export const metadata = {
  title: 'SSS Hospital — Patient Feedback Portal',
  description:
    'Department-wise patient feedback system for SSS Hospital. Share your experience in under a minute.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased bg-slate-50 text-slate-900">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
