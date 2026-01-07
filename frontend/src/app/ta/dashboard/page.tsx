'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usersApi, labsApi, gradesApi } from '@/lib/api';
import { Users, FlaskConical, GraduationCap, Clock, ArrowRight } from 'lucide-react';

export default function TADashboardPage() {
  const { data: students } = useQuery({ queryKey: ['students'], queryFn: () => usersApi.list('student') });
  const { data: submissions } = useQuery({ queryKey: ['submissions'], queryFn: () => labsApi.getSubmissions() });

  const pendingSubmissions = submissions?.filter((s: any) => !s.finalGrade) || [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">TA Dashboard</h1>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Students</p>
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
                <p className="text-sm text-slate-500">Pending Grading</p>
                <p className="text-2xl font-bold">{pendingSubmissions.length}</p>
              </div>
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Submissions</p>
                <p className="text-2xl font-bold">{submissions?.length || 0}</p>
              </div>
              <FlaskConical className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Pending Submissions
              <Link href="/ta/labs"><Button variant="ghost" size="sm">View All</Button></Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {pendingSubmissions.length > 0 ? (
              <div className="space-y-3">
                {pendingSubmissions.slice(0, 5).map((sub: any) => (
                  <div key={sub.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium">{sub.labTitle || `Lab ${sub.labId}`}</p>
                      <p className="text-sm text-slate-500">Student: {sub.studentId}</p>
                    </div>
                    <Link href={`/ta/labs?submission=${sub.id}`}>
                      <Button size="sm">Grade</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-4">No pending submissions</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Link href="/ta/students" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-slate-500" />
                <span>Manage Students</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link href="/ta/content" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3">
                <FlaskConical className="w-5 h-5 text-slate-500" />
                <span>Manage Content</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link href="/ta/grades" className="flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-5 h-5 text-slate-500" />
                <span>Enter Grades</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
