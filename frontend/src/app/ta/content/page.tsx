'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { contentApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Plus, Edit, Eye, EyeOff, ChevronDown, ChevronRight } from 'lucide-react';

export default function TAContentPage() {
  const queryClient = useQueryClient();
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set());
  const [showAddWeek, setShowAddWeek] = useState(false);
  const [showAddMaterial, setShowAddMaterial] = useState<number | null>(null);
  const [newWeek, setNewWeek] = useState({ number: 1, title: '', description: '' });
  const [newMaterial, setNewMaterial] = useState({ type: 'video', title: '', url: '', description: '' });

  const { data: weeks, isLoading } = useQuery({ queryKey: ['weeks'], queryFn: contentApi.getWeeks });

  const createWeekMutation = useMutation({
    mutationFn: contentApi.createWeek,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['weeks'] }); setShowAddWeek(false); },
  });

  const updateWeekMutation = useMutation({
    mutationFn: ({ num, data }: { num: number; data: any }) => contentApi.updateWeek(num, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['weeks'] }),
  });

  const addMaterialMutation = useMutation({
    mutationFn: ({ weekNum, data }: { weekNum: number; data: any }) => contentApi.addMaterial(weekNum, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['weeks'] }); setShowAddMaterial(null); },
  });

  const toggleWeek = (num: number) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(num)) newExpanded.delete(num);
    else newExpanded.add(num);
    setExpandedWeeks(newExpanded);
  };

  const toggleVisibility = (week: any) => {
    updateWeekMutation.mutate({
      num: week.number,
      data: { status: week.status === 'visible' ? 'hidden' : 'visible' }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Content Management</h1>
          <p className="text-slate-600">Add, edit, and hide course content (TAs cannot delete)</p>
        </div>
        <Button onClick={() => setShowAddWeek(true)} leftIcon={<Plus className="w-4 h-4" />}>Add Week</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading content...</div>
      ) : (
        <div className="space-y-4">
          {weeks?.map((week: any) => (
            <Card key={week.id}>
              <CardHeader className="py-3">
                <div className="flex items-center justify-between">
                  <button onClick={() => toggleWeek(week.number)} className="flex items-center gap-2 text-left">
                    {expandedWeeks.has(week.number) ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    <span className="font-semibold">Week {week.number}: {week.title}</span>
                    <Badge variant={week.status === 'visible' ? 'success' : 'warning'}>{week.status}</Badge>
                  </button>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => toggleVisibility(week)}>
                      {week.status === 'visible' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowAddMaterial(week.number)}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {expandedWeeks.has(week.number) && (
                <CardContent className="pt-0">
                  <p className="text-slate-600 text-sm mb-4">{week.description}</p>
                  {week.materials?.length > 0 ? (
                    <div className="space-y-2">
                      {week.materials.map((mat: any) => (
                        <div key={mat.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div>
                            <Badge variant="default" className="mr-2">{mat.type}</Badge>
                            <span className="font-medium">{mat.title}</span>
                          </div>
                          <Badge variant={mat.status === 'visible' ? 'success' : 'warning'}>{mat.status}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-slate-500 text-sm">No materials added yet</p>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal isOpen={showAddWeek} onClose={() => setShowAddWeek(false)} title="Add Week">
        <div className="space-y-4">
          <Input label="Week Number" type="number" value={newWeek.number}
            onChange={(e) => setNewWeek({ ...newWeek, number: parseInt(e.target.value) })} />
          <Input label="Title" value={newWeek.title}
            onChange={(e) => setNewWeek({ ...newWeek, title: e.target.value })} />
          <Input label="Description" value={newWeek.description}
            onChange={(e) => setNewWeek({ ...newWeek, description: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddWeek(false)}>Cancel</Button>
            <Button onClick={() => createWeekMutation.mutate(newWeek)} isLoading={createWeekMutation.isPending}>Add Week</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!showAddMaterial} onClose={() => setShowAddMaterial(null)} title="Add Material">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
            <select className="input" value={newMaterial.type}
              onChange={(e) => setNewMaterial({ ...newMaterial, type: e.target.value })}>
              <option value="video">Video</option>
              <option value="reading">Reading</option>
              <option value="slides">Slides</option>
              <option value="resource">Resource</option>
            </select>
          </div>
          <Input label="Title" value={newMaterial.title}
            onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })} />
          <Input label="URL" value={newMaterial.url}
            onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })} />
          <Input label="Description (Optional)" value={newMaterial.description}
            onChange={(e) => setNewMaterial({ ...newMaterial, description: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddMaterial(null)}>Cancel</Button>
            <Button onClick={() => addMaterialMutation.mutate({ weekNum: showAddMaterial!, data: newMaterial })}
              isLoading={addMaterialMutation.isPending}>Add Material</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
