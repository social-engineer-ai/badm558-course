'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/stores/auth';
import { authApi } from '@/lib/api';

const loginSchema = z.object({
  studentId: z.string().min(1, 'Student ID is required'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');
    try {
      const response = await authApi.login(data.studentId, data.password);
      setAuth(response.user, response.token);
      const redirectMap: Record<string, string> = {
        admin: '/admin/dashboard',
        teacher: '/teacher/dashboard',
        ta: '/ta/dashboard',
        student: '/dashboard',
      };
      router.push(redirectMap[response.user.role] || '/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary-600">BADM 558</Link>
          <p className="text-slate-600 mt-2">Big Data Infrastructure</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">Sign In</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md">{error}</div>
              )}
              <Input label="Student ID" placeholder="STU-XXXXXX" {...register('studentId')} error={errors.studentId?.message} />
              <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
              <Button type="submit" className="w-full" isLoading={isLoading}>Sign In</Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-slate-500 mt-6">
          Contact your instructor if you need access credentials
        </p>

        {/* Demo Accounts Section */}
        <Card className="mt-6 bg-slate-100 border-dashed">
          <CardContent className="pt-4">
            <p className="text-xs font-semibold text-slate-600 mb-3 text-center">Demo Accounts (Development Only)</p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setIsLoading(true);
                  setError('');
                  authApi.login('ADMIN-001', 'admin123')
                    .then((response) => {
                      setAuth(response.user, response.token);
                      router.push('/admin/dashboard');
                    })
                    .catch((err) => {
                      setError(err.response?.data?.detail || 'Login failed');
                      setIsLoading(false);
                    });
                }}
              >
                Admin
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setIsLoading(true);
                  setError('');
                  authApi.login('TEACH-001', 'teacher123')
                    .then((response) => {
                      setAuth(response.user, response.token);
                      router.push('/teacher/dashboard');
                    })
                    .catch((err) => {
                      setError(err.response?.data?.detail || 'Login failed');
                      setIsLoading(false);
                    });
                }}
              >
                Teacher
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setIsLoading(true);
                  setError('');
                  authApi.login('TA-001', 'ta123')
                    .then((response) => {
                      setAuth(response.user, response.token);
                      router.push('/ta/dashboard');
                    })
                    .catch((err) => {
                      setError(err.response?.data?.detail || 'Login failed');
                      setIsLoading(false);
                    });
                }}
              >
                TA
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isLoading}
                onClick={() => {
                  setIsLoading(true);
                  setError('');
                  authApi.login('STU-00001', 'student123')
                    .then((response) => {
                      setAuth(response.user, response.token);
                      router.push('/dashboard');
                    })
                    .catch((err) => {
                      setError(err.response?.data?.detail || 'Login failed');
                      setIsLoading(false);
                    });
                }}
              >
                Student
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
