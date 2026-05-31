'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FolderKanban, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/auth-store';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
    setIsLoading(true);
    try {
      await login(demoEmail, 'password123');
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-black text-white flex-col justify-between p-12">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
            <FolderKanban className="w-4 h-4 text-black" />
          </div>
          <span className="text-lg font-bold tracking-tight">ProjectHub</span>
        </div>

        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">
            Manage projects.<br />
            Track progress.<br />
            Deliver results.
          </h1>
          <p className="text-gray-400 text-lg max-w-md">
            A modern project management tool built for teams that ship.
          </p>
        </div>

        <p className="text-gray-600 text-sm">© 2026 ProjectHub. All rights reserved.</p>
      </div>

      {/* Right side - form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-gray-50">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <FolderKanban className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">ProjectHub</span>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Sign in</h2>
            <p className="text-sm text-gray-500 mt-1">Enter your credentials to access your account</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
              {!isLoading && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
          </form>

          {/* Quick login */}
          <div className="mt-8">
            <div className="relative mb-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-gray-50 px-3 text-gray-400">Quick demo login</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => quickLogin('admin@example.com')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2.5 border rounded-lg text-sm font-medium text-gray-700 hover:bg-white hover:border-gray-300 transition-colors disabled:opacity-50"
              >
                <span className="w-2 h-2 rounded-full bg-red-500" />
                Admin
              </button>
              <button
                onClick={() => quickLogin('manager@example.com')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2.5 border rounded-lg text-sm font-medium text-gray-700 hover:bg-white hover:border-gray-300 transition-colors disabled:opacity-50"
              >
                <span className="w-2 h-2 rounded-full bg-black" />
                Manager
              </button>
              <button
                onClick={() => quickLogin('leader@example.com')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2.5 border rounded-lg text-sm font-medium text-gray-700 hover:bg-white hover:border-gray-300 transition-colors disabled:opacity-50"
              >
                <span className="w-2 h-2 rounded-full bg-gray-700" />
                Team Leader
              </button>
              <button
                onClick={() => quickLogin('senior@example.com')}
                disabled={isLoading}
                className="flex items-center justify-center gap-2 px-3 py-2.5 border rounded-lg text-sm font-medium text-gray-700 hover:bg-white hover:border-gray-300 transition-colors disabled:opacity-50"
              >
                <span className="w-2 h-2 rounded-full bg-gray-400" />
                Developer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
