'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { gradesApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { GraduationCap, FlaskConical, FileText } from 'lucide-react';

export default function GradesPage() {
  const { data: grades, isLoading } = useQuery({ queryKey: ['grades'], queryFn: gradesApi.getMyGrades });

  const labGrades = grades?.filter((g: any) => g.itemType === 'lab') || [];
  const assignmentGrades = grades?.filter((g: any) => g.itemType === 'assignment') || [];

  const totalEarned = grades?.reduce((sum: number, g: any) => sum + g.score, 0) || 0;
  const totalPossible = grades?.reduce((sum: number, g: any) => sum + g.maxScore, 0) || 0;
  const percentage = totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Grades</h1>
        <p className="text-slate-600">Your course performance</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-1">Overall Grade</p>
              <p className="text-4xl font-bold text-primary-600">{percentage.toFixed(1)}%</p>
              <p className="text-sm text-slate-500 mt-1">{totalEarned} / {totalPossible} points</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-1">Labs Graded</p>
              <p className="text-4xl font-bold text-green-600">{labGrades.length}</p>
              <p className="text-sm text-slate-500 mt-1">of 6 labs</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-1">Assignments</p>
              <p className="text-4xl font-bold text-secondary-600">{assignmentGrades.length}</p>
              <p className="text-sm text-slate-500 mt-1">completed</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5" />
            Lab Grades
          </CardTitle>
        </CardHeader>
        <CardContent>
          {labGrades.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lab</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Percentage</TableHead>
                  <TableHead>Graded</TableHead>
                  <TableHead>Feedback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {labGrades.map((grade: any) => (
                  <TableRow key={grade.id}>
                    <TableCell className="font-medium">{grade.itemTitle}</TableCell>
                    <TableCell>{grade.score} / {grade.maxScore}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={grade.score} max={grade.maxScore} size="sm" className="w-20" />
                        <span className="text-sm">{((grade.score / grade.maxScore) * 100).toFixed(0)}%</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(grade.gradedAt)}</TableCell>
                    <TableCell className="text-sm text-slate-600 max-w-xs truncate">{grade.feedback || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-slate-500 text-center py-8">No lab grades yet</p>
          )}
        </CardContent>
      </Card>

      {assignmentGrades.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Assignment Grades
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Assignment</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Graded</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assignmentGrades.map((grade: any) => (
                  <TableRow key={grade.id}>
                    <TableCell className="font-medium">{grade.itemTitle}</TableCell>
                    <TableCell>{grade.score} / {grade.maxScore}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(grade.gradedAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
