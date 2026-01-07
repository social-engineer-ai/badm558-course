'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { labsApi, gradesApi } from '@/lib/api';
import { formatDate, getDaysUntil, getDeadlineStatus } from '@/lib/utils';
import { FlaskConical, Clock, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';

export default function LabsPage() {
  const { data: labs, isLoading } = useQuery({ queryKey: ['labs'], queryFn: labsApi.list });
  const { data: grades } = useQuery({ queryKey: ['grades'], queryFn: gradesApi.getMyGrades });
  const { data: submissions } = useQuery({ queryKey: ['submissions'], queryFn: () => labsApi.getSubmissions() });

  const getLabStatus = (lab: any) => {
    const grade = grades?.find((g: any) => g.itemType === 'lab' && g.itemId === lab.id);
    const submission = submissions?.find((s: any) => s.labId === lab.id);
    if (grade) return { status: 'graded', grade: grade.score, maxScore: grade.maxScore };
    if (submission) return { status: 'submitted' };
    if (getDaysUntil(lab.dueDate) < 0) return { status: 'overdue' };
    return { status: 'pending' };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Labs</h1>
        <p className="text-slate-600">Hands-on data infrastructure assignments</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading labs...</div>
      ) : (
        <div className="grid gap-4">
          {labs?.map((lab: any) => {
            const labStatus = getLabStatus(lab);
            const deadlineStatus = getDeadlineStatus(lab.dueDate);
            const days = getDaysUntil(lab.dueDate);

            return (
              <Card key={lab.id}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center
                        ${labStatus.status === 'graded' ? 'bg-green-100' :
                          labStatus.status === 'submitted' ? 'bg-blue-100' :
                          labStatus.status === 'overdue' ? 'bg-red-100' : 'bg-slate-100'}`}>
                        <FlaskConical className={`w-6 h-6
                          ${labStatus.status === 'graded' ? 'text-green-600' :
                            labStatus.status === 'submitted' ? 'text-blue-600' :
                            labStatus.status === 'overdue' ? 'text-red-600' : 'text-slate-400'}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">Lab {lab.number}: {lab.title}</h3>
                          {labStatus.status === 'graded' && (
                            <Badge variant="success">{labStatus.grade}/{labStatus.maxScore} pts</Badge>
                          )}
                          {labStatus.status === 'submitted' && <Badge variant="info">Submitted</Badge>}
                          {labStatus.status === 'overdue' && <Badge variant="error">Overdue</Badge>}
                        </div>
                        <p className="text-slate-600 text-sm mb-2">{lab.description}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            Due: {formatDate(lab.dueDate)}
                            {days >= 0 && days <= 3 && labStatus.status === 'pending' && (
                              <span className={`ml-1 ${deadlineStatus === 'urgent' ? 'text-red-600' : 'text-yellow-600'}`}>
                                ({days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `${days} days left`})
                              </span>
                            )}
                          </span>
                          <span>{lab.points} points</span>
                        </div>
                        {lab.objectives?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-slate-700 mb-1">Objectives:</p>
                            <ul className="text-sm text-slate-600 list-disc list-inside">
                              {lab.objectives.slice(0, 3).map((obj: string, i: number) => (
                                <li key={i}>{obj}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    <Link href={`/labs/${lab.number}`}>
                      <Button variant={labStatus.status === 'pending' ? 'primary' : 'secondary'} size="sm"
                        rightIcon={<ArrowRight className="w-4 h-4" />}>
                        {labStatus.status === 'graded' ? 'View Results' :
                         labStatus.status === 'submitted' ? 'View Submission' : 'Start Lab'}
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
