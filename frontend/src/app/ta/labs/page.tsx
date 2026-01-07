'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { labsApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { Search, CheckCircle, Clock } from 'lucide-react';

export default function TALabsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'graded'>('all');
  const [gradingSubmission, setGradingSubmission] = useState<any>(null);
  const [gradeData, setGradeData] = useState({ grade: 0, feedback: '' });

  const { data: submissions, isLoading } = useQuery({
    queryKey: ['all-submissions'],
    queryFn: () => labsApi.getSubmissions(),
  });

  const gradeMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => labsApi.gradeSubmission(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['all-submissions'] });
      setGradingSubmission(null);
      setGradeData({ grade: 0, feedback: '' });
    },
  });

  const filteredSubmissions = submissions?.filter((s: any) => {
    const matchesSearch = s.studentId.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'all' || (filter === 'pending' ? !s.finalGrade : !!s.finalGrade);
    return matchesSearch && matchesFilter;
  });

  const pendingCount = submissions?.filter((s: any) => !s.finalGrade).length || 0;
  const gradedCount = submissions?.filter((s: any) => s.finalGrade).length || 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lab Submissions</h1>
        <p className="text-slate-600">Review and grade student lab submissions</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="cursor-pointer" onClick={() => setFilter('all')}>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Total</p>
            <p className="text-2xl font-bold">{submissions?.length || 0}</p>
          </CardContent>
        </Card>
        <Card className={`cursor-pointer ${filter === 'pending' ? 'ring-2 ring-yellow-500' : ''}`} onClick={() => setFilter('pending')}>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card className={`cursor-pointer ${filter === 'graded' ? 'ring-2 ring-green-500' : ''}`} onClick={() => setFilter('graded')}>
          <CardContent className="pt-6 text-center">
            <p className="text-sm text-slate-500">Graded</p>
            <p className="text-2xl font-bold text-green-600">{gradedCount}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input placeholder="Search by student ID..." value={search}
                onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading submissions...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lab</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubmissions?.map((sub: any) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">Lab {sub.labNumber || sub.labId}</TableCell>
                    <TableCell className="font-mono">{sub.studentId}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDateTime(sub.submittedAt)}</TableCell>
                    <TableCell>
                      {sub.finalGrade ? (
                        <Badge variant="success"><CheckCircle className="w-3 h-3 mr-1" />Graded</Badge>
                      ) : (
                        <Badge variant="warning"><Clock className="w-3 h-3 mr-1" />Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell>{sub.finalGrade ? `${sub.finalGrade} pts` : '-'}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant={sub.finalGrade ? 'secondary' : 'primary'}
                        onClick={() => { setGradingSubmission(sub); setGradeData({ grade: sub.finalGrade || 0, feedback: sub.feedback || '' }); }}>
                        {sub.finalGrade ? 'Edit' : 'Grade'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!gradingSubmission} onClose={() => setGradingSubmission(null)} title="Grade Submission" size="lg">
        {gradingSubmission && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-lg">
              <p><strong>Student:</strong> {gradingSubmission.studentId}</p>
              <p><strong>Lab:</strong> Lab {gradingSubmission.labNumber}</p>
              <p><strong>Submitted:</strong> {formatDateTime(gradingSubmission.submittedAt)}</p>
              {gradingSubmission.files?.length > 0 && (
                <div className="mt-2">
                  <strong>Files:</strong>
                  <ul className="list-disc list-inside">
                    {gradingSubmission.files.map((f: any, i: number) => (
                      <li key={i}><a href={f.url} target="_blank" className="text-primary-600 hover:underline">{f.name}</a></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {gradingSubmission.autoGradeResult && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="font-medium text-blue-800">Auto-Grade Result: {gradingSubmission.autoGradeResult.score} pts</p>
                <p className="text-sm text-blue-700">{gradingSubmission.autoGradeResult.feedback}</p>
              </div>
            )}
            <Input label="Grade (points)" type="number" value={gradeData.grade}
              onChange={(e) => setGradeData({ ...gradeData, grade: parseInt(e.target.value) })} />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Feedback</label>
              <textarea className="input min-h-[100px]" value={gradeData.feedback}
                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })} />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setGradingSubmission(null)}>Cancel</Button>
              <Button onClick={() => gradeMutation.mutate({ id: gradingSubmission.id, data: gradeData })}
                isLoading={gradeMutation.isPending}>Save Grade</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
