'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { usersApi } from '@/lib/api';
import { formatDate, generateStudentId } from '@/lib/utils';
import { Plus, Edit, Trash2, Search, Upload } from 'lucide-react';

export default function TeacherStudentsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [newStudent, setNewStudent] = useState({ studentId: '', displayName: '', password: '', awsUsername: '' });
  const [bulkCount, setBulkCount] = useState(10);

  const { data: students, isLoading } = useQuery({ queryKey: ['students'], queryFn: () => usersApi.list('student') });

  const createMutation = useMutation({
    mutationFn: (data: any) => usersApi.create({ ...data, role: 'student' }),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['students'] }); setShowAddModal(false); },
  });

  const bulkCreateMutation = useMutation({
    mutationFn: (users: any[]) => usersApi.bulkCreate(users),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['students'] }); setShowBulkModal(false); },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => usersApi.update(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['students'] }); setEditingStudent(null); },
  });

  const deleteMutation = useMutation({
    mutationFn: usersApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  });

  const filteredStudents = students?.filter((s: any) =>
    s.studentId.toLowerCase().includes(search.toLowerCase()) ||
    s.displayName?.toLowerCase().includes(search.toLowerCase())
  );

  const handleBulkCreate = () => {
    const users = Array.from({ length: bulkCount }, () => ({
      studentId: generateStudentId(),
      password: Math.random().toString(36).slice(-8),
      role: 'student',
    }));
    bulkCreateMutation.mutate(users);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Student Management</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setShowBulkModal(true)} leftIcon={<Upload className="w-4 h-4" />}>
            Bulk Add
          </Button>
          <Button onClick={() => { setNewStudent({ studentId: generateStudentId(), displayName: '', password: '', awsUsername: '' }); setShowAddModal(true); }}
            leftIcon={<Plus className="w-4 h-4" />}>Add Student</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="Search students..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Display Name</TableHead>
                  <TableHead>AWS Username</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents?.map((student: any) => (
                  <TableRow key={student.id}>
                    <TableCell className="font-mono">{student.studentId}</TableCell>
                    <TableCell>{student.displayName || '-'}</TableCell>
                    <TableCell className="font-mono text-sm">{student.awsUsername || '-'}</TableCell>
                    <TableCell className="text-sm text-slate-500">{formatDate(student.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" onClick={() => setEditingStudent(student)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(student.id); }}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Student">
        <div className="space-y-4">
          <Input label="Student ID" value={newStudent.studentId} onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })} />
          <Input label="Display Name" value={newStudent.displayName} onChange={(e) => setNewStudent({ ...newStudent, displayName: e.target.value })} />
          <Input label="Password" type="password" value={newStudent.password} onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })} />
          <Input label="AWS Username" value={newStudent.awsUsername} onChange={(e) => setNewStudent({ ...newStudent, awsUsername: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(newStudent)} isLoading={createMutation.isPending}>Add</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showBulkModal} onClose={() => setShowBulkModal(false)} title="Bulk Add Students">
        <div className="space-y-4">
          <Input label="Number of Students" type="number" value={bulkCount} onChange={(e) => setBulkCount(parseInt(e.target.value))} />
          <p className="text-sm text-slate-500">This will generate {bulkCount} students with random IDs and passwords. You'll be able to download the credentials.</p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowBulkModal(false)}>Cancel</Button>
            <Button onClick={handleBulkCreate} isLoading={bulkCreateMutation.isPending}>Create {bulkCount} Students</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!editingStudent} onClose={() => setEditingStudent(null)} title="Edit Student">
        {editingStudent && (
          <div className="space-y-4">
            <Input label="Display Name" value={editingStudent.displayName || ''} onChange={(e) => setEditingStudent({ ...editingStudent, displayName: e.target.value })} />
            <Input label="AWS Username" value={editingStudent.awsUsername || ''} onChange={(e) => setEditingStudent({ ...editingStudent, awsUsername: e.target.value })} />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingStudent(null)}>Cancel</Button>
              <Button onClick={() => updateMutation.mutate({ id: editingStudent.id, data: { displayName: editingStudent.displayName, awsUsername: editingStudent.awsUsername } })}
                isLoading={updateMutation.isPending}>Save</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
