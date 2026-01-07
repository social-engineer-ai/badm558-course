'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { labsApi, gradesApi } from '@/lib/api';
import { formatDate, formatDateTime } from '@/lib/utils';
import { Download, Upload, CheckCircle, AlertCircle, Play, FileText } from 'lucide-react';

export default function LabDetailPage() {
  const params = useParams();
  const labNum = parseInt(params.num as string);
  const queryClient = useQueryClient();
  const [files, setFiles] = useState<File[]>([]);
  const [selfCheckResult, setSelfCheckResult] = useState<any>(null);

  const { data: lab, isLoading } = useQuery({
    queryKey: ['lab', labNum],
    queryFn: () => labsApi.get(labNum)
  });
  const { data: submissions } = useQuery({
    queryKey: ['lab-submissions', labNum],
    queryFn: () => labsApi.getSubmissions(labNum)
  });
  const { data: grades } = useQuery({ queryKey: ['grades'], queryFn: gradesApi.getMyGrades });

  const submission = submissions?.[0];
  const grade = grades?.find((g: any) => g.itemType === 'lab' && g.itemId === lab?.id);

  const downloadMutation = useMutation({
    mutationFn: () => labsApi.downloadStarterCode(labNum),
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `lab${labNum}_starter.py`;
      a.click();
    },
  });

  const selfCheckMutation = useMutation({
    mutationFn: (file: File) => labsApi.runSelfCheck(labNum, file),
    onSuccess: (result) => setSelfCheckResult(result),
  });

  const submitMutation = useMutation({
    mutationFn: (files: File[]) => labsApi.submit(labNum, files),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lab-submissions'] });
      setFiles([]);
    },
  });

  if (isLoading) return <div className="text-center py-12">Loading lab...</div>;
  if (!lab) return <div className="text-center py-12">Lab not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lab {lab.number}: {lab.title}</h1>
          <p className="text-slate-600">{lab.description}</p>
          <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
            <span>Due: {formatDate(lab.dueDate)}</span>
            <span>{lab.points} points</span>
            {grade && <Badge variant="success">Graded: {grade.score}/{grade.maxScore}</Badge>}
            {submission && !grade && <Badge variant="info">Submitted</Badge>}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle>Objectives</CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {lab.objectives?.map((obj: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Instructions</CardTitle></CardHeader>
            <CardContent>
              <div className="prose prose-slate max-w-none">
                <p>Download the starter code and complete the lab according to the objectives above.</p>
                <p>Use the self-check tool to verify your solution before submitting.</p>
              </div>
              <div className="flex gap-3 mt-4">
                <Button onClick={() => downloadMutation.mutate()} isLoading={downloadMutation.isPending}
                  leftIcon={<Download className="w-4 h-4" />}>
                  Download Starter Code
                </Button>
                <Button variant="secondary" leftIcon={<FileText className="w-4 h-4" />}>
                  View Full Instructions
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Rubric</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lab.rubric?.map((item: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <span>{item.criterion}</span>
                    <Badge variant="default">{item.points} pts</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Self-Check</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm text-slate-600 mb-4">
                Test your solution before submitting. This won't affect your grade.
              </p>
              <input type="file" accept=".py,.zip" className="mb-3 text-sm"
                onChange={(e) => e.target.files?.[0] && selfCheckMutation.mutate(e.target.files[0])} />
              {selfCheckMutation.isPending && <p className="text-sm text-slate-500">Running checks...</p>}
              {selfCheckResult && (
                <div className={`mt-3 p-3 rounded-lg ${selfCheckResult.passed ? 'bg-green-50' : 'bg-yellow-50'}`}>
                  <p className={`font-medium ${selfCheckResult.passed ? 'text-green-700' : 'text-yellow-700'}`}>
                    {selfCheckResult.passed ? 'All checks passed!' : 'Some checks failed'}
                  </p>
                  <p className="text-sm mt-1">{selfCheckResult.feedback}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Submit</CardTitle></CardHeader>
            <CardContent>
              {submission ? (
                <div>
                  <div className="bg-blue-50 p-3 rounded-lg mb-4">
                    <p className="font-medium text-blue-700">Submitted</p>
                    <p className="text-sm text-blue-600">{formatDateTime(submission.submittedAt)}</p>
                  </div>
                  {grade && (
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="font-medium text-green-700">Grade: {grade.score}/{grade.maxScore}</p>
                      {grade.feedback && <p className="text-sm text-green-600 mt-1">{grade.feedback}</p>}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <input type="file" accept=".py,.zip" multiple className="mb-3 text-sm"
                    onChange={(e) => setFiles(Array.from(e.target.files || []))} />
                  {files.length > 0 && (
                    <div className="mb-3 text-sm text-slate-600">
                      {files.map(f => f.name).join(', ')}
                    </div>
                  )}
                  <Button className="w-full" disabled={files.length === 0}
                    onClick={() => submitMutation.mutate(files)} isLoading={submitMutation.isPending}
                    leftIcon={<Upload className="w-4 h-4" />}>
                    Submit Lab
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
