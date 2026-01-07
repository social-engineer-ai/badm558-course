'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { contentApi } from '@/lib/api';
import { formatDate, getDaysUntil } from '@/lib/utils';
import { Calendar, BookOpen, FlaskConical, CheckCircle, Clock, ArrowRight } from 'lucide-react';

export default function SyllabusPage() {
  const { data: weeks, isLoading } = useQuery({ queryKey: ['weeks'], queryFn: contentApi.getWeeks });

  const now = new Date();
  const getCurrentStatus = (week: any) => {
    const start = new Date(week.startDate);
    const end = new Date(week.dueDate);
    if (now < start) return 'upcoming';
    if (now >= start && now <= end) return 'current';
    return 'completed';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Course Syllabus</h1>
        <p className="text-slate-600">16-week curriculum for Big Data Infrastructure</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading syllabus...</div>
      ) : (
        <div className="space-y-4">
          {weeks?.map((week: any) => {
            const status = getCurrentStatus(week);
            return (
              <Card key={week.id} className={status === 'current' ? 'ring-2 ring-primary-500' : ''}>
                <CardContent className="py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-lg font-bold
                        ${status === 'completed' ? 'bg-green-100 text-green-600' :
                          status === 'current' ? 'bg-primary-100 text-primary-600' :
                          'bg-slate-100 text-slate-400'}`}>
                        {week.number}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-lg">{week.title}</h3>
                          {status === 'current' && <Badge variant="info">Current</Badge>}
                          {status === 'completed' && <Badge variant="success">Completed</Badge>}
                        </div>
                        <p className="text-slate-600 text-sm mb-2">{week.description}</p>
                        <div className="flex items-center gap-4 text-sm text-slate-500">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {formatDate(week.startDate)} - {formatDate(week.dueDate)}
                          </span>
                          <span className="flex items-center gap-1">
                            <BookOpen className="w-4 h-4" />
                            {week.materials?.length || 0} materials
                          </span>
                        </div>
                        {week.learningGoals?.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-slate-700 mb-1">Learning Goals:</p>
                            <ul className="text-sm text-slate-600 list-disc list-inside">
                              {week.learningGoals.slice(0, 3).map((goal: string, i: number) => (
                                <li key={i}>{goal}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    <Link href={`/week/${week.number}`}>
                      <Button variant="secondary" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
                        View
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
