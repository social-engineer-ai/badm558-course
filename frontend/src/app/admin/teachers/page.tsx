'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usersApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Plus, Edit, Trash2 } from 'lucide-react';

export default function AdminTeachersPage() {
  const queryClient = useQueryClient();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<any>(null);
  const [newTeacher, setNewTeacher] = useState({ studentId: '', displayName: '', password: '' });

  const { data: teachers, isLoading } = useQuery({ queryKey: ['teachers'], queryFn: () => usersApi.list('teacher') });

  const createMutation = useMutation({
    mutationFn: (data: any) => usersApi.create({ ...data, role: 'teacher' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); setShowAddModal(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => usersApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['teachers'] }); setEditingTeacher(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['teachers'] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Teacher Management</h1>
        <Button onClick={() => { setNewTeacher({ studentId: 'TEACH-' + Math.random().toString(36).slice(2, 8).toUpperCase(), displayName: '', password: '' }); setShowAddModal(true); }}
          leftIcon={<Plus className="w-4 h-4" />}>Add Teacher</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : teachers?.length > 0 ? (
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
                {teachers.map((teacher: any) => (
                  <TableRow key={teacher.id}>
                    <TableCell className="font-mono">{teacher.studentId}</TableCell>
                    <TableCell>{teacher.displayName || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(teacher.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setEditingTeacher(teacher)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(teacher.id); }}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-slate-500 text-center py-8">No teachers yet</p>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Teacher">
        <div className="space-y-4">
          <Input label="Teacher ID" value={newTeacher.studentId} onChange={(e) => setNewTeacher({ ...newTeacher, studentId: e.target.value })} />
          <Input label="Display Name" value={newTeacher.displayName} onChange={(e) => setNewTeacher({ ...newTeacher, displayName: e.target.value })} />
          <Input label="Password" type="password" value={newTeacher.password} onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(newTeacher)} isLoading={createMutation.isPending}>Add</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!editingTeacher} onClose={() => setEditingTeacher(null)} title="Edit Teacher">
        {editingTeacher && (
          <div className="space-y-4">
            <Input label="Display Name" value={editingTeacher.displayName || ''} onChange={(e) => setEditingTeacher({ ...editingTeacher, displayName: e.target.value })} />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingTeacher(null)}>Cancel</Button>
              <Button onClick={() => updateMutation.mutate({ id: editingTeacher.id, data: { displayName: editingTeacher.displayName } })}
                isLoading={updateMutation.isPending}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
