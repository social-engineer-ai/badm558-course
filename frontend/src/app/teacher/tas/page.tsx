'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usersApi } from '@/lib/api';
import { formatDate, generateStudentId } from '@/lib/utils';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function TeacherTAsPage() {
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTA, setEditingTA] = useState<any>(null);
  const [newTA, setNewTA] = useState({ studentId: '', displayName: '', password: '' });

  const { data: tas, isLoading } = useQuery({ queryKey: ['tas'], queryFn: () => usersApi.list('ta') });

  const createMutation = useMutation({
    mutationFn: (data: any) => usersApi.create({ ...data, role: 'ta' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tas'] }); setShowAddModal(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => usersApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tas'] }); setEditingTA(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tas'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">TA Management</h1>
        <Button onClick={() => { setNewTA({ studentId: generateStudentId().replace('STU', 'TA'), displayName: '', password: '' }); setShowAddModal(true); }}
          leftIcon={<Plus className="w-4 h-4" />}>Add TA</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-8">Loading TAs...</div>
          ) : tas?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Display Name</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tas.map((ta: any) => (
                  <TableRow key={ta.id}>
                    <TableCell className="font-mono">{ta.studentId}</TableCell>
                    <TableCell>{ta.displayName || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(ta.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setEditingTA(ta)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete this TA?')) deleteMutation.mutate(ta.id); }}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-slate-500 text-center py-8">No TAs added yet</p>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add TA">
        <div className="space-y-4">
          <Input label="TA ID" value={newTA.studentId} onChange={(e) => setNewTA({ ...newTA, studentId: e.target.value })} />
          <Input label="Display Name" value={newTA.displayName} onChange={(e) => setNewTA({ ...newTA, displayName: e.target.value })} />
          <Input label="Password" type="password" value={newTA.password} onChange={(e) => setNewTA({ ...newTA, password: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(newTA)} isLoading={createMutation.isPending}>Add TA</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!editingTA} onClose={() => setEditingTA(null)} title="Edit TA">
        {editingTA && (
          <div className="space-y-4">
            <Input label="Display Name" value={editingTA.displayName || ''} onChange={(e) => setEditingTA({ ...editingTA, displayName: e.target.value })} />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingTA(null)}>Cancel</Button>
              <Button onClick={() => updateMutation.mutate({ id: editingTA.id, data: { displayName: editingTA.displayName } })}
                isLoading={updateMutation.isPending}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
