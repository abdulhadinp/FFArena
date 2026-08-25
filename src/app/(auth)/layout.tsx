import type { Metadata } from 'next';
import Link from 'next/link';
import { Crosshair } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Sign In',
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* Top bar */}
      <header className="border-b border-gray-800/50 px-4 py-4">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center group-hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
            <Crosshair className="w-5 h-5 text-white" />
          </div>
          <span className="font-black text-lg text-white tracking-tight">
            FF<span className="text-emerald-400">Arena</span>
          </span>
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 py-12">
        {/* Background glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        </div>
        <div className="relative w-full max-w-md">
          {children}
        </div>
      </main>
    </div>
  );
}
