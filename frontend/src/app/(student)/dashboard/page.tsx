'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress, BudgetProgress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth';
import { contentApi, labsApi, awsApi, gradesApi } from '@/lib/api';
import { formatDate, getDaysUntil, getDeadlineStatus } from '@/lib/utils';
import Link from 'next/link';
import { BookOpen, FlaskConical, Cloud, Trophy, Calendar, ArrowRight } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: weeks } = useQuery({ queryKey: ['weeks'], queryFn: contentApi.getWeeks });
  const { data: labs } = useQuery({ queryKey: ['labs'], queryFn: labsApi.list });
  const { data: awsStatus } = useQuery({ queryKey: ['aws-status'], queryFn: awsApi.getMyStatus });
  const { data: grades } = useQuery({ queryKey: ['grades'], queryFn: gradesApi.getMyGrades });

  const currentWeek = weeks?.find((w: any) => {
    const now = new Date();
    return new Date(w.startDate) <= now && new Date(w.dueDate) >= now;
  });

  const upcomingDeadlines = [
    ...(labs?.filter((l: any) => getDaysUntil(l.dueDate) >= 0 && getDaysUntil(l.dueDate) <= 14) || []),
  ].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).slice(0, 5);

  const completedLabs = grades?.filter((g: any) => g.itemType === 'lab').length || 0;
  const totalLabs = labs?.length || 6;
  const labProgress = totalLabs > 0 ? (completedLabs / totalLabs) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Welcome back, {user?.displayName || user?.studentId}</h1>
          <p className="text-slate-600">Here's your course progress overview</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Current Week</p>
                <p className="text-2xl font-bold">{currentWeek?.number || '-'}</p>
              </div>
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-primary-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Labs Completed</p>
                <p className="text-2xl font-bold">{completedLabs}/{totalLabs}</p>
              </div>
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <FlaskConical className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">AWS Budget</p>
                <p className="text-2xl font-bold">{awsStatus ? `${((awsStatus.budgetUsed / awsStatus.budgetLimit) * 100).toFixed(0)}%` : '-'}</p>
              </div>
              <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                <Cloud className="w-5 h-5 text-accent-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Cleanup Score</p>
                <p className="text-2xl font-bold">{awsStatus?.cleanupScore ? `${awsStatus.cleanupScore}%` : '-'}</p>
              </div>
              <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                <Trophy className="w-5 h-5 text-secondary-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Upcoming Deadlines</span>
              <Link href="/labs"><Button variant="ghost" size="sm">View All</Button></Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {upcomingDeadlines.length > 0 ? (
              <div className="space-y-3">
                {upcomingDeadlines.map((item: any) => {
                  const status = getDeadlineStatus(item.dueDate);
                  const days = getDaysUntil(item.dueDate);
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <FlaskConical className="w-5 h-5 text-slate-400" />
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-slate-500">{formatDate(item.dueDate)}</p>
                        </div>
                      </div>
                      <Badge variant={status === 'urgent' ? 'error' : status === 'upcoming' ? 'warning' : 'info'}>
                        {days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days`}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-slate-500 text-center py-4">No upcoming deadlines</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>AWS Status</span>
              <Link href="/aws-status"><Button variant="ghost" size="sm">Details</Button></Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {awsStatus ? (
              <>
                <div>
                  <p className="text-sm text-slate-600 mb-2">Budget Usage</p>
                  <BudgetProgress used={awsStatus.budgetUsed} limit={awsStatus.budgetLimit} />
                </div>
                <div>
                  <p className="text-sm text-slate-600 mb-2">Resources</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-slate-50 p-2 rounded">S3 Buckets: {awsStatus.resources?.s3Buckets?.length || 0}</div>
                    <div className="bg-slate-50 p-2 rounded">Glue Jobs: {awsStatus.resources?.glueJobs || 0}</div>
                    <div className="bg-slate-50 p-2 rounded">Crawlers: {awsStatus.resources?.glueCrawlers || 0}</div>
                    <div className="bg-slate-50 p-2 rounded">Queries: {awsStatus.resources?.athenaQueries || 0}</div>
                  </div>
                </div>
                {awsStatus.cleanupIssues?.length > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-yellow-800">Cleanup needed:</p>
                    <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
                      {awsStatus.cleanupIssues.slice(0, 3).map((issue: string, i: number) => (
                        <li key={i}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="text-slate-500 text-center py-4">No AWS data available</p>
            )}
          </CardContent>
        </Card>
      </div>

      {currentWeek && (
        <Card>
          <CardHeader>
            <CardTitle>Week {currentWeek.number}: {currentWeek.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">{currentWeek.description}</p>
            <Link href={`/week/${currentWeek.number}`}>
              <Button rightIcon={<ArrowRight className="w-4 h-4" />}>Go to Week Content</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
