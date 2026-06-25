'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

const schema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  remember: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; name: string; role: string };
}

export default function LoginPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await fetch(
        `${BASE}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: values.email, password: values.password }),
        },
      );

      if (!res.ok) {
        setError('root', { message: 'Invalid email or password' });
        return;
      }

      const data = (await res.json()) as AuthResponse;
      auth.setTokens(data.accessToken, data.refreshToken, values.remember);
      router.push('/dashboard');
    } catch {
      setError('root', { message: 'Something went wrong. Please try again.' });
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-[8px] shadow-sm border border-slate-200 p-8 w-full max-w-md">
        <h1 className="text-[28px] font-bold text-slate-900 mb-1">TeamSync</h1>
        <p className="text-[13px] text-slate-500 mb-6">Sign in to your account</p>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-[15px] font-medium text-slate-700 mb-1">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className="w-full border border-slate-300 rounded-[6px] px-3 py-2 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="you@example.com"
            />
            {errors.email && (
              <p className="text-danger text-[13px] mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-[15px] font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              className="w-full border border-slate-300 rounded-[6px] px-3 py-2 text-[15px] focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="text-danger text-[13px] mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="remember"
              type="checkbox"
              {...register('remember')}
              className="rounded border-slate-300"
            />
            <label htmlFor="remember" className="text-[15px] text-slate-600 select-none">
              Remember me
            </label>
          </div>

          {errors.root && (
            <div className="bg-red-50 border border-red-200 rounded-[6px] p-3">
              <p className="text-danger text-[13px]">{errors.root.message}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-primary hover:bg-primary-dark text-white font-medium rounded-[6px] py-2 text-[15px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p className="text-center text-[13px] text-slate-500 mt-6">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-primary hover:text-primary-dark hover:underline">
            Register
          </Link>
        </p>
      </div>
    </main>
  );
}
