'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { gradesApi, usersApi } from '@/lib/api';
import { Search, Download } from 'lucide-react';

export default function TAGradesPage() {
  const [search, setSearch] = useState('');

  const { data: grades, isLoading } = useQuery({ queryKey: ['all-grades'], queryFn: gradesApi.getAllGrades });
  const { data: students } = useQuery({ queryKey: ['students'], queryFn: () => usersApi.list('student') });

  const studentGrades = students?.map((student: any) => {
    const studentGradeList = grades?.filter((g: any) => g.studentId === student.id) || [];
    const totalEarned = studentGradeList.reduce((sum: number, g: any) => sum + g.score, 0);
    const totalPossible = studentGradeList.reduce((sum: number, g: any) => sum + g.maxScore, 0);
    return {
      ...student,
      grades: studentGradeList,
      totalEarned,
      totalPossible,
      percentage: totalPossible > 0 ? (totalEarned / totalPossible) * 100 : 0,
    };
  }).filter((s: any) =>
    s.studentId.toLowerCase().includes(search.toLowerCase()) ||
    s.displayName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleExport = async () => {
    const csv = await gradesApi.exportGrades('csv');
    const url = window.URL.createObjectURL(csv);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'grades.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">All Grades</h1>
          <p className="text-slate-600">View all student grades</p>
        </div>
        <Button variant="secondary" onClick={handleExport} leftIcon={<Download className="w-4 h-4" />}>
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search students..." value={search}
              onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading grades...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Labs Graded</TableHead>
                  <TableHead>Points Earned</TableHead>
                  <TableHead>Overall %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentGrades?.map((student: any) => (
                  <TableRow key={student.id}>
                    <TableCell>
                      <div>
                        <p className="font-mono">{student.studentId}</p>
                        {student.displayName && <p className="text-sm text-slate-500">{student.displayName}</p>}
                      </div>
                    </TableCell>
                    <TableCell>{student.grades.filter((g: any) => g.itemType === 'lab').length}</TableCell>
                    <TableCell>{student.totalEarned} / {student.totalPossible}</TableCell>
                    <TableCell className="font-medium">{student.percentage.toFixed(1)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
