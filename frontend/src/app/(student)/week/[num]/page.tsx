'use client';

import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { contentApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Video, FileText, Presentation, Link as LinkIcon, CheckCircle, ExternalLink } from 'lucide-react';

export default function WeekPage() {
  const params = useParams();
  const weekNum = parseInt(params.num as string);

  const { data: week, isLoading } = useQuery({
    queryKey: ['week', weekNum],
    queryFn: () => contentApi.getWeek(weekNum),
  });

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case 'video': return <Video className="w-5 h-5 text-red-500" />;
      case 'reading': return <FileText className="w-5 h-5 text-blue-500" />;
      case 'slides': return <Presentation className="w-5 h-5 text-orange-500" />;
      default: return <LinkIcon className="w-5 h-5 text-slate-500" />;
    }
  };

  if (isLoading) return <div className="text-center py-12">Loading week content...</div>;
  if (!week) return <div className="text-center py-12">Week not found</div>;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-2">
          <Link href="/syllabus" className="hover:text-slate-700">Syllabus</Link>
          <span>/</span>
          <span>Week {week.number}</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Week {week.number}: {week.title}</h1>
        <p className="text-slate-600 mt-1">{week.description}</p>
        <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
          <span>{formatDate(week.startDate)} - {formatDate(week.dueDate)}</span>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Learning Goals</CardTitle></CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {week.learningGoals?.map((goal: string, i: number) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span>{goal}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Materials</CardTitle></CardHeader>
        <CardContent>
          {week.materials?.length > 0 ? (
            <div className="space-y-3">
              {week.materials.map((material: any) => (
                <a key={material.id} href={material.url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors">
                  <div className="flex items-center gap-3">
                    {getMaterialIcon(material.type)}
                    <div>
                      <p className="font-medium">{material.title}</p>
                      {material.description && (
                        <p className="text-sm text-slate-500">{material.description}</p>
                      )}
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400" />
                </a>
              ))}
            </div>
          ) : (
            <p className="text-slate-500 text-center py-4">No materials available for this week</p>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-between">
        {weekNum > 1 && (
          <Link href={`/week/${weekNum - 1}`}>
            <Button variant="secondary">Previous Week</Button>
          </Link>
        )}
        <div className="flex-1" />
        {weekNum < 16 && (
          <Link href={`/week/${weekNum + 1}`}>
            <Button variant="secondary">Next Week</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
