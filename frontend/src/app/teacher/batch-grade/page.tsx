'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { labsApi } from '@/lib/api';
import { Play, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function BatchGradePage() {
  const queryClient = useQueryClient();
  const [gradingLab, setGradingLab] = useState<number | null>(null);

  const { data: labs } = useQuery({ queryKey: ['labs'], queryFn: labsApi.list });
  const { data: submissions } = useQuery({ queryKey: ['submissions'], queryFn: () => labsApi.getSubmissions() });

  const batchGradeMutation = useMutation({
    mutationFn: (labNumber: number) => labsApi.triggerBatchGrading(labNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setGradingLab(null);
    },
  });

  const getLabStats = (labId: string) => {
    const labSubs = submissions?.filter((s: any) => s.labId === labId) || [];
    return {
      total: labSubs.length,
      graded: labSubs.filter((s: any) => s.finalGrade).length,
      pending: labSubs.filter((s: any) => !s.finalGrade).length,
    };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Batch Grading</h1>
        <p className="text-slate-600">Run auto-grading scripts on lab submissions</p>
      </div>

      <div className="grid gap-4">
        {labs?.map((lab: any) => {
          const stats = getLabStats(lab.id);
          const isGrading = gradingLab === lab.number;

          return (
            <Card key={lab.id}>
              <CardContent className="py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">Lab {lab.number}: {lab.title}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        {stats.graded} graded
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4 text-yellow-500" />
                        {stats.pending} pending
                      </span>
                      <span className="text-slate-500">{stats.total} total submissions</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {lab.gradingScript ? (
                      <Button onClick={() => { setGradingLab(lab.number); batchGradeMutation.mutate(lab.number); }}
                        isLoading={isGrading} disabled={stats.pending === 0}
                        leftIcon={<Play className="w-4 h-4" />}>
                        {stats.pending > 0 ? `Grade ${stats.pending} Submissions` : 'All Graded'}
                      </Button>
                    ) : (
                      <Badge variant="warning">No grading script</Badge>
                    )}
                  </div>
                </div>
                {batchGradeMutation.isError && gradingLab === lab.number && (
                  <div className="mt-3 p-3 bg-red-50 rounded-lg flex items-center gap-2 text-red-700">
                    <AlertCircle className="w-5 h-5" />
                    <span>Grading failed. Check the grading script.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="py-4">
          <h3 className="font-medium text-blue-800">About Batch Grading</h3>
          <p className="text-sm text-blue-700 mt-1">
            Batch grading runs the configured Python grading scripts on all pending submissions.
            Results are automatically saved and students can view their grades immediately.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
