'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { leaderboardApi } from '@/lib/api';
import { useAuthStore } from '@/stores/auth';
import { Trophy, Medal, Eye, EyeOff } from 'lucide-react';

export default function LeaderboardPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<string>('overall');

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', category],
    queryFn: () => leaderboardApi.get(category === 'overall' ? undefined : category),
  });

  const { data: settings } = useQuery({
    queryKey: ['leaderboard-settings'],
    queryFn: leaderboardApi.getSettings,
  });

  const visibilityMutation = useMutation({
    mutationFn: (visible: boolean) => leaderboardApi.updateVisibility(visible),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leaderboard'] }),
  });

  const myEntry = leaderboard?.find((e: any) => e.studentId === user?.studentId);
  const categories = ['overall', ...(settings?.categories?.map((c: any) => c.name) || [])];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="w-5 text-center font-medium">{rank}</span>;
  };

  if (!settings?.enabled) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Leaderboard</h1>
        <Card>
          <CardContent className="py-12 text-center">
            <Trophy className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">Leaderboard is currently disabled</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Leaderboard</h1>
          <p className="text-slate-600">See how you rank against your classmates</p>
        </div>
        <Button variant="secondary"
          onClick={() => visibilityMutation.mutate(!myEntry?.visibleName)}
          leftIcon={myEntry?.visibleName ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}>
          {myEntry?.visibleName ? 'Hide My Name' : 'Show My Name'}
        </Button>
      </div>

      {myEntry && (
        <Card className="bg-primary-50 border-primary-200">
          <CardContent className="py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  {getRankIcon(myEntry.rank)}
                </div>
                <div>
                  <p className="font-medium">Your Ranking</p>
                  <p className="text-sm text-slate-600">
                    {myEntry.visibleName ? user?.displayName || user?.studentId : 'Anonymous'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-primary-600">#{myEntry.rank}</p>
                <p className="text-sm text-slate-600">{myEntry.score.toFixed(1)} points</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Rankings</CardTitle>
            <div className="flex gap-2">
              {categories.map((cat) => (
                <Button key={cat} variant={category === cat ? 'primary' : 'secondary'} size="sm"
                  onClick={() => setCategory(cat)}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading leaderboard...</div>
          ) : leaderboard?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Rank</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaderboard.map((entry: any) => {
                  const isMe = entry.studentId === user?.studentId;
                  return (
                    <TableRow key={entry.studentId} className={isMe ? 'bg-primary-50' : ''}>
                      <TableCell>
                        <div className="flex items-center justify-center">
                          {getRankIcon(entry.rank)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={isMe ? 'font-medium' : ''}>
                          {entry.visibleName ? entry.displayName : `Student ${entry.rank}`}
                          {isMe && <Badge variant="info" className="ml-2">You</Badge>}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-medium">{entry.score.toFixed(1)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <p className="text-slate-500 text-center py-8">No leaderboard data available</p>
          )}
        </CardContent>
      </Card>

      <p className="text-sm text-slate-500 text-center">
        Visibility is opt-in. Your name will appear as "Student {myEntry?.rank || 'X'}" if you choose to stay anonymous.
      </p>
    </div>
  );
}
