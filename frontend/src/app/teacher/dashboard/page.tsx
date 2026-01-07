'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usersApi, labsApi, awsApi, settingsApi } from '@/lib/api';
import { Users, FlaskConical, Cloud, Settings, GraduationCap, ArrowRight, DollarSign } from 'lucide-react';

export default function TeacherDashboardPage() {
  const { data: students } = useQuery({ queryKey: ['students'], queryFn: () => usersApi.list('student') });
  const { data: tas } = useQuery({ queryKey: ['tas'], queryFn: () => usersApi.list('ta') });
  const { data: submissions } = useQuery({ queryKey: ['submissions'], queryFn: () => labsApi.getSubmissions() });
  const { data: budgets } = useQuery({ queryKey: ['budgets'], queryFn: awsApi.getBudgets });

  const pendingSubmissions = submissions?.filter((s: any) => !s.finalGrade).length || 0;
  const totalBudgetUsed = budgets?.reduce((sum: number, b: any) => sum + b.budgetUsed, 0) || 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Teacher Dashboard</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Students</p>
                <p className="text-2xl font-bold">{students?.length || 0}</p>
              </div>
              <Users className="w-8 h-8 text-primary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">TAs</p>
                <p className="text-2xl font-bold">{tas?.length || 0}</p>
              </div>
              <Users className="w-8 h-8 text-secondary-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Pending Grading</p>
                <p className="text-2xl font-bold">{pendingSubmissions}</p>
              </div>
              <GraduationCap className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total AWS Spend</p>
                <p className="text-2xl font-bold">${totalBudgetUsed.toFixed(2)}</p>
              </div>
              <DollarSign className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Link href="/teacher/tas" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3"><Users className="w-5 h-5 text-slate-500" /><span>Manage TAs</span></div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link href="/teacher/students" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3"><Users className="w-5 h-5 text-slate-500" /><span>Manage Students</span></div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link href="/teacher/batch-grade" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3"><GraduationCap className="w-5 h-5 text-slate-500" /><span>Batch Grading</span></div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link href="/teacher/settings" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3"><Settings className="w-5 h-5 text-slate-500" /><span>Course Settings</span></div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Budget Overview</CardTitle></CardHeader>
          <CardContent>
            {budgets?.length > 0 ? (
              <div className="space-y-2">
                {budgets.slice(0, 5).map((b: any) => (
                  <div key={b.studentId} className="flex items-center justify-between p-2 bg-slate-50 rounded">
                    <span className="font-mono text-sm">{b.studentId}</span>
                    <span className={b.budgetUsed / b.budgetLimit > 0.8 ? 'text-red-600' : ''}>
                      ${b.budgetUsed.toFixed(2)} / ${b.budgetLimit.toFixed(2)}
                    </span>
                  </div>
                ))}
                <Link href="/teacher/budgets"><Button variant="ghost" className="w-full">View All Budgets</Button></Link>
              </div>
            ) : (
              <p className="text-slate-500 text-center py-4">No budget data available</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
