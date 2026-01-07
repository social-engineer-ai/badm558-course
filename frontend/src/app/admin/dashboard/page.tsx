'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usersApi } from '@/lib/api';
import { Users, BookOpen, Settings, ArrowRight } from 'lucide-react';

export default function AdminDashboardPage() {
  const { data: allUsers } = useQuery({ queryKey: ['all-users'], queryFn: () => usersApi.list() });

  const teachers = allUsers?.filter((u: any) => u.role === 'teacher') || [];
  const tas = allUsers?.filter((u: any) => u.role === 'ta') || [];
  const students = allUsers?.filter((u: any) => u.role === 'student') || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>

      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Teachers</p>
            <p className="text-3xl font-bold text-primary-600">{teachers.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">TAs</p>
            <p className="text-3xl font-bold text-secondary-600">{tas.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Students</p>
            <p className="text-3xl font-bold text-accent-600">{students.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Total Users</p>
            <p className="text-3xl font-bold">{allUsers?.length || 0}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <Link href="/admin/teachers" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
            <div className="flex items-center gap-3"><Users className="w-5 h-5 text-slate-500" /><span>Manage Teachers</span></div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
          <Link href="/admin/courses" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
            <div className="flex items-center gap-3"><BookOpen className="w-5 h-5 text-slate-500" /><span>Manage Courses</span></div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
          <Link href="/admin/system" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
            <div className="flex items-center gap-3"><Settings className="w-5 h-5 text-slate-500" /><span>System Settings</span></div>
            <ArrowRight className="w-4 h-4 text-slate-400" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
