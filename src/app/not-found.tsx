import Link from 'next/link';
import { Crosshair, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-center px-4">
      <div className="w-16 h-16 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-gray-600" />
      </div>
      <h1 className="text-6xl font-black text-white mb-3">404</h1>
      <p className="text-xl font-bold text-gray-300 mb-2">Page not found</p>
      <p className="text-gray-500 text-sm mb-8 max-w-xs">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-xl transition-colors"
        >
          <Crosshair className="w-4 h-4" />
          Go Home
        </Link>
        <Link
          href="/dashboard"
          className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-300 font-semibold rounded-xl transition-colors"
        >
          Dashboard
        </Link>
      </div>
    </div>
  );
}
