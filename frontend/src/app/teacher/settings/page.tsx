'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { settingsApi, leaderboardApi } from '@/lib/api';
import { Save, Plus, Trash2 } from 'lucide-react';

export default function TeacherSettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useQuery({ queryKey: ['settings'], queryFn: settingsApi.get });
  const { data: leaderboardSettings } = useQuery({ queryKey: ['leaderboard-settings'], queryFn: leaderboardApi.getSettings });

  const [features, setFeatures] = useState<any>({});
  const [lbSettings, setLbSettings] = useState<any>({});

  useEffect(() => {
    if (settings?.features) setFeatures(settings.features);
    if (leaderboardSettings) setLbSettings(leaderboardSettings);
  }, [settings, leaderboardSettings]);

  const updateFeaturesMutation = useMutation({
    mutationFn: settingsApi.updateFeatures,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings'] }),
  });

  const updateLbMutation = useMutation({
    mutationFn: leaderboardApi.updateSettings,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['leaderboard-settings'] }),
  });

  if (isLoading) return <div className="text-center py-12">Loading settings...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Course Settings</h1>

      <Card>
        <CardHeader><CardTitle>Feature Toggles</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div>
              <p className="font-medium">Leaderboard</p>
              <p className="text-sm text-slate-500">Show rankings to students</p>
            </div>
            <input type="checkbox" checked={features.leaderboard?.enabled}
              onChange={(e) => setFeatures({ ...features, leaderboard: { ...features.leaderboard, enabled: e.target.checked } })}
              className="w-5 h-5" />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div>
              <p className="font-medium">AWS Integration</p>
              <p className="text-sm text-slate-500">Show AWS status to students</p>
            </div>
            <input type="checkbox" checked={features.awsIntegration?.enabled}
              onChange={(e) => setFeatures({ ...features, awsIntegration: { ...features.awsIntegration, enabled: e.target.checked } })}
              className="w-5 h-5" />
          </div>
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
            <div>
              <p className="font-medium">Labs Auto-Grading</p>
              <p className="text-sm text-slate-500">Enable automatic lab grading</p>
            </div>
            <input type="checkbox" checked={features.labs?.hasAutoGrading}
              onChange={(e) => setFeatures({ ...features, labs: { ...features.labs, hasAutoGrading: e.target.checked } })}
              className="w-5 h-5" />
          </div>
          <Button onClick={() => updateFeaturesMutation.mutate(features)} isLoading={updateFeaturesMutation.isPending}
            leftIcon={<Save className="w-4 h-4" />}>Save Features</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Leaderboard Categories</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {lbSettings.categories?.map((cat: any, i: number) => (
            <div key={i} className="flex items-center gap-3">
              <Input value={cat.name} onChange={(e) => {
                const cats = [...lbSettings.categories];
                cats[i].name = e.target.value;
                setLbSettings({ ...lbSettings, categories: cats });
              }} placeholder="Category name" />
              <Input type="number" step="0.1" min="0" max="1" value={cat.weight}
                onChange={(e) => {
                  const cats = [...lbSettings.categories];
                  cats[i].weight = parseFloat(e.target.value);
                  setLbSettings({ ...lbSettings, categories: cats });
                }} className="w-24" />
              <Button variant="ghost" size="sm" onClick={() => {
                const cats = lbSettings.categories.filter((_: any, j: number) => j !== i);
                setLbSettings({ ...lbSettings, categories: cats });
              }}><Trash2 className="w-4 h-4 text-red-500" /></Button>
            </div>
          ))}
          <Button variant="secondary" size="sm" onClick={() => {
            setLbSettings({ ...lbSettings, categories: [...(lbSettings.categories || []), { name: '', weight: 0.25 }] });
          }} leftIcon={<Plus className="w-4 h-4" />}>Add Category</Button>
          <div className="pt-4">
            <Button onClick={() => updateLbMutation.mutate(lbSettings)} isLoading={updateLbMutation.isPending}
              leftIcon={<Save className="w-4 h-4" />}>Save Leaderboard Settings</Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Case Study</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input label="Case Study Name" value={features.caseStudy?.name || ''} onChange={(e) =>
            setFeatures({ ...features, caseStudy: { ...features.caseStudy, name: e.target.value } })} />
          <Input label="Business Site URL" value={features.caseStudy?.businessSite || ''} onChange={(e) =>
            setFeatures({ ...features, caseStudy: { ...features.caseStudy, businessSite: e.target.value } })} />
          <Input label="Description" value={features.caseStudy?.description || ''} onChange={(e) =>
            setFeatures({ ...features, caseStudy: { ...features.caseStudy, description: e.target.value } })} />
          <Button onClick={() => updateFeaturesMutation.mutate(features)} isLoading={updateFeaturesMutation.isPending}
            leftIcon={<Save className="w-4 h-4" />}>Save</Button>
        </CardContent>
      </Card>
    </div>
  );
}
