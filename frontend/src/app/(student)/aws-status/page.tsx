'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { BudgetProgress, Progress } from '@/components/ui/progress';
import { awsApi } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';
import { Cloud, Database, Workflow, Search, AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function AWSStatusPage() {
  const queryClient = useQueryClient();
  const { data: status, isLoading } = useQuery({ queryKey: ['aws-status'], queryFn: awsApi.getMyStatus });

  const refreshMutation = useMutation({
    mutationFn: awsApi.refreshStatus,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['aws-status'] }),
  });

  if (isLoading) return <div className="text-center py-12">Loading AWS status...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AWS Status</h1>
          <p className="text-slate-600">Your cloud resources and budget</p>
        </div>
        <Button variant="secondary" onClick={() => refreshMutation.mutate(undefined)} isLoading={refreshMutation.isPending}
          leftIcon={<RefreshCw className="w-4 h-4" />}>
          Refresh
        </Button>
      </div>

      {status ? (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Budget Usage</CardTitle></CardHeader>
              <CardContent>
                <BudgetProgress used={status.budgetUsed} limit={status.budgetLimit} />
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Monthly Limit</span>
                    <span className="font-medium">${status.budgetLimit.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-slate-600">Used This Month</span>
                    <span className="font-medium">${status.budgetUsed.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-slate-600">Remaining</span>
                    <span className="font-medium text-green-600">${(status.budgetLimit - status.budgetUsed).toFixed(2)}</span>
                  </div>
                </div>
                {status.budgetUsed / status.budgetLimit >= 0.8 && (
                  <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-800">Budget Warning</p>
                      <p className="text-sm text-yellow-700">You've used {((status.budgetUsed / status.budgetLimit) * 100).toFixed(0)}% of your monthly budget.</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Cleanup Score</CardTitle></CardHeader>
              <CardContent>
                <div className="text-center mb-4">
                  <p className="text-5xl font-bold text-primary-600">{status.cleanupScore}%</p>
                  <p className="text-slate-500 mt-1">Resource cleanup discipline</p>
                </div>
                <Progress value={status.cleanupScore} max={100}
                  variant={status.cleanupScore >= 80 ? 'success' : status.cleanupScore >= 60 ? 'warning' : 'error'} />
                {status.cleanupIssues?.length > 0 ? (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-slate-700 mb-2">Issues to address:</p>
                    <ul className="space-y-2">
                      {status.cleanupIssues.map((issue: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-sm">
                          <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span className="text-slate-600">{issue}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="mt-4 flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span>All resources properly managed!</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Active Resources</CardTitle></CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <Database className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium">S3 Buckets</p>
                      <p className="text-2xl font-bold">{status.resources?.s3Buckets?.length || 0}</p>
                    </div>
                  </div>
                  {status.resources?.s3Buckets?.length > 0 && (
                    <ul className="text-sm text-slate-600 space-y-1">
                      {status.resources.s3Buckets.map((bucket: any, i: number) => (
                        <li key={i} className="truncate">{bucket.name}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Workflow className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Glue Crawlers</p>
                      <p className="text-2xl font-bold">{status.resources?.glueCrawlers || 0}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Workflow className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium">Glue Jobs</p>
                      <p className="text-2xl font-bold">{status.resources?.glueJobs || 0}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-cyan-100 rounded-lg flex items-center justify-center">
                      <Search className="w-5 h-5 text-cyan-600" />
                    </div>
                    <div>
                      <p className="font-medium">Athena Queries</p>
                      <p className="text-2xl font-bold">{status.resources?.athenaQueries || 0}</p>
                    </div>
                  </div>
                  <p className="text-sm text-slate-500">This month</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <p className="text-sm text-slate-500 text-center">
            Last updated: {formatDateTime(status.lastChecked)}
          </p>
        </>
      ) : (
        <Card>
          <CardContent className="py-12 text-center">
            <Cloud className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No AWS status data available</p>
            <p className="text-sm text-slate-400 mt-1">Contact your instructor if you should have AWS access</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
