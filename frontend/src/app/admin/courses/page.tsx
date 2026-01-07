'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, Users, Settings } from 'lucide-react';

export default function AdminCoursesPage() {
  const courses = [
    { id: '1', code: 'BADM 558', name: 'Big Data Infrastructure', students: 45, status: 'active' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Course Management</h1>
        <Button disabled>Add Course (Coming Soon)</Button>
      </div>

      <div className="grid gap-4">
        {courses.map((course) => (
          <Card key={course.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{course.code}</h3>
                    <p className="text-slate-600">{course.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Users className="w-4 h-4" />
                    <span>{course.students} students</span>
                  </div>
                  <Badge variant={course.status === 'active' ? 'success' : 'default'}>{course.status}</Badge>
                  <Button variant="secondary" size="sm"><Settings className="w-4 h-4" /></Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-slate-50">
        <CardContent className="py-6 text-center">
          <p className="text-slate-500">Multi-course support coming in future version</p>
        </CardContent>
      </Card>
    </div>
  );
}
