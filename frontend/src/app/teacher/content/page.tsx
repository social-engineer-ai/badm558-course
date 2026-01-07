'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Modal, ConfirmModal } from '@/components/ui/modal';
import { contentApi } from '@/lib/api';
import {
  Plus, Edit, Eye, EyeOff, Trash2, ChevronDown, ChevronRight,
  Video, FileText, BookOpen, HelpCircle, Gamepad2, Presentation, ExternalLink, Play
} from 'lucide-react';

// Content types configuration
const CONTENT_TYPES = [
  { value: 'video', label: 'Video (YouTube)', icon: Video, color: 'bg-red-100 text-red-700' },
  { value: 'slides', label: 'Slides', icon: Presentation, color: 'bg-blue-100 text-blue-700' },
  { value: 'notes', label: 'Notes/Reading', icon: FileText, color: 'bg-green-100 text-green-700' },
  { value: 'reading', label: 'External Reading', icon: BookOpen, color: 'bg-purple-100 text-purple-700' },
  { value: 'quiz', label: 'Quiz', icon: HelpCircle, color: 'bg-yellow-100 text-yellow-700' },
  { value: 'simulator', label: 'Business Simulator', icon: Gamepad2, color: 'bg-cyan-100 text-cyan-700' },
];

// Helper to convert YouTube URL to embed URL
function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  // Handle various YouTube URL formats
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  return null;
}

// Helper to get content type info
function getContentType(type: string) {
  return CONTENT_TYPES.find(t => t.value === type) || CONTENT_TYPES[0];
}

export default function TeacherContentPage() {
  const queryClient = useQueryClient();
  const [expandedWeeks, setExpandedWeeks] = useState<Set<number>>(new Set());
  const [showAddWeek, setShowAddWeek] = useState(false);
  const [editingWeek, setEditingWeek] = useState<any>(null);
  const [deletingWeek, setDeletingWeek] = useState<number | null>(null);
  const [newWeek, setNewWeek] = useState({ number: 1, title: '', description: '', learningGoals: [''] });

  // Material management state
  const [showAddMaterial, setShowAddMaterial] = useState<number | null>(null);
  const [newMaterial, setNewMaterial] = useState({ type: 'video', title: '', url: '', content: '' });
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const { data: weeks, isLoading } = useQuery({ queryKey: ['weeks'], queryFn: contentApi.getWeeks });

  const createWeekMutation = useMutation({
    mutationFn: contentApi.createWeek,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['weeks'] }); setShowAddWeek(false); },
  });

  const updateWeekMutation = useMutation({
    mutationFn: ({ num, data }: { num: number; data: any }) => contentApi.updateWeek(num, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['weeks'] }); setEditingWeek(null); },
  });

  const deleteWeekMutation = useMutation({
    mutationFn: contentApi.deleteWeek,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['weeks'] }); setDeletingWeek(null); },
  });

  const addMaterialMutation = useMutation({
    mutationFn: ({ weekNum, data }: { weekNum: number; data: any }) => contentApi.addMaterial(weekNum, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeks'] });
      setShowAddMaterial(null);
      setNewMaterial({ type: 'video', title: '', url: '', content: '' });
      setPreviewUrl(null);
    },
  });

  const toggleWeek = (num: number) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(num)) newExpanded.delete(num);
    else newExpanded.add(num);
    setExpandedWeeks(newExpanded);
  };

  // Handle URL change for video preview
  const handleUrlChange = (url: string) => {
    setNewMaterial({ ...newMaterial, url });
    if (newMaterial.type === 'video') {
      setPreviewUrl(getYouTubeEmbedUrl(url));
    }
  };

  // Render material item with appropriate icon and actions
  const renderMaterial = (mat: any) => {
    const typeInfo = getContentType(mat.type);
    const IconComponent = typeInfo.icon;

    return (
      <div key={mat.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${typeInfo.color}`}>
            <IconComponent className="w-4 h-4" />
          </div>
          <div>
            <span className="font-medium text-slate-900">{mat.title}</span>
            <Badge variant="default" className="ml-2 text-xs">{typeInfo.label}</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          {mat.url && (
            <Button variant="ghost" size="sm" onClick={() => window.open(mat.url, '_blank')}>
              <ExternalLink className="w-4 h-4 text-slate-500" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => contentApi.deleteMaterial(mat.id).then(() =>
            queryClient.invalidateQueries({ queryKey: ['weeks'] })
          )}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </Button>
        </div>
      </div>
    );
  };

  // Render form fields based on content type
  const renderMaterialForm = () => {
    const type = newMaterial.type;

    return (
      <div className="space-y-4">
        {/* Type Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Content Type</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {CONTENT_TYPES.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    setNewMaterial({ ...newMaterial, type: t.value });
                    setPreviewUrl(null);
                  }}
                  className={`flex items-center gap-2 p-3 rounded-lg border-2 transition-all ${
                    type === t.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className={`p-1.5 rounded ${t.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-medium">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Title */}
        <Input
          label="Title"
          value={newMaterial.title}
          onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
          placeholder={`Enter ${getContentType(type).label.toLowerCase()} title`}
        />

        {/* Type-specific fields */}
        {type === 'video' && (
          <>
            <Input
              label="YouTube URL"
              value={newMaterial.url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            {previewUrl && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-slate-700 mb-2">Preview</label>
                <div className="aspect-video bg-slate-900 rounded-lg overflow-hidden">
                  <iframe
                    src={previewUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}
          </>
        )}

        {type === 'slides' && (
          <>
            <Input
              label="Slides URL (Google Slides, OneDrive, etc.)"
              value={newMaterial.url}
              onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
              placeholder="https://docs.google.com/presentation/..."
            />
            <p className="text-xs text-slate-500">
              For Google Slides: Share &gt; Publish to web &gt; Embed. For OneDrive: Share &gt; Embed.
            </p>
          </>
        )}

        {type === 'notes' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Content (Markdown supported)</label>
            <textarea
              value={newMaterial.content}
              onChange={(e) => setNewMaterial({ ...newMaterial, content: e.target.value })}
              className="w-full h-32 px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter notes content here... Markdown is supported."
            />
          </div>
        )}

        {type === 'reading' && (
          <Input
            label="External URL"
            value={newMaterial.url}
            onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
            placeholder="https://..."
          />
        )}

        {type === 'quiz' && (
          <>
            <Input
              label="Quiz Title"
              value={newMaterial.title}
              onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
              placeholder="Week 1 Concept Check"
            />
            <p className="text-xs text-slate-500">
              Quiz questions can be managed in the Quiz Management section.
            </p>
          </>
        )}

        {type === 'simulator' && (
          <>
            <Input
              label="Simulator URL"
              value={newMaterial.url}
              onChange={(e) => setNewMaterial({ ...newMaterial, url: e.target.value })}
              placeholder="https://simulator.jobmatch.app/..."
              defaultValue="https://simulator.jobmatch.app"
            />
            <div className="p-3 bg-cyan-50 rounded-lg border border-cyan-200">
              <div className="flex items-center gap-2 text-cyan-700">
                <Gamepad2 className="w-5 h-5" />
                <span className="font-medium">Business Simulator Integration</span>
              </div>
              <p className="text-sm text-cyan-600 mt-1">
                Students will interact with the JobMatch business simulator to practice stakeholder presentations.
              </p>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Content Management</h1>
          <p className="text-slate-600">Full content control (Teachers can delete)</p>
        </div>
        <Button onClick={() => setShowAddWeek(true)} leftIcon={<Plus className="w-4 h-4" />}>Add Week</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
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
                    <Button variant="ghost" size="sm" onClick={() => updateWeekMutation.mutate({
                      num: week.number, data: { status: week.status === 'visible' ? 'hidden' : 'visible' }
                    })}>
                      {week.status === 'visible' ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditingWeek(week)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => setDeletingWeek(week.number)}>
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {expandedWeeks.has(week.number) && (
                <CardContent className="pt-0">
                  <p className="text-slate-600 text-sm mb-2">{week.description}</p>
                  {week.learningGoals?.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-medium">Learning Goals:</p>
                      <ul className="list-disc list-inside text-sm text-slate-600">
                        {week.learningGoals.map((g: string, i: number) => <li key={i}>{g}</li>)}
                      </ul>
                    </div>
                  )}

                  {/* Materials Section */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-700">Materials</h4>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setShowAddMaterial(week.number)}
                        leftIcon={<Plus className="w-3 h-3" />}
                      >
                        Add Material
                      </Button>
                    </div>

                    {week.materials?.length > 0 ? (
                      <div className="space-y-2">
                        {week.materials.map((mat: any) => renderMaterial(mat))}
                      </div>
                    ) : (
                      <div className="text-center py-6 bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                        <FileText className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">No materials yet</p>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="mt-2"
                          onClick={() => setShowAddMaterial(week.number)}
                        >
                          Add First Material
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Add Week Modal */}
      <Modal isOpen={showAddWeek} onClose={() => setShowAddWeek(false)} title="Add Week" size="lg">
        <div className="space-y-4">
          <Input label="Week Number" type="number" value={newWeek.number}
            onChange={(e) => setNewWeek({ ...newWeek, number: parseInt(e.target.value) })} />
          <Input label="Title" value={newWeek.title} onChange={(e) => setNewWeek({ ...newWeek, title: e.target.value })} />
          <Input label="Description" value={newWeek.description} onChange={(e) => setNewWeek({ ...newWeek, description: e.target.value })} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Learning Goals</label>
            {newWeek.learningGoals.map((g, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <Input value={g} onChange={(e) => {
                  const goals = [...newWeek.learningGoals];
                  goals[i] = e.target.value;
                  setNewWeek({ ...newWeek, learningGoals: goals });
                }} />
                {newWeek.learningGoals.length > 1 && (
                  <Button variant="ghost" onClick={() => {
                    setNewWeek({ ...newWeek, learningGoals: newWeek.learningGoals.filter((_, j) => j !== i) });
                  }}><Trash2 className="w-4 h-4" /></Button>
                )}
              </div>
            ))}
            <Button variant="secondary" size="sm" onClick={() => setNewWeek({ ...newWeek, learningGoals: [...newWeek.learningGoals, ''] })}>
              Add Goal
            </Button>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAddWeek(false)}>Cancel</Button>
            <Button onClick={() => createWeekMutation.mutate(newWeek)} isLoading={createWeekMutation.isPending}>Add Week</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Week Modal */}
      <Modal isOpen={!!editingWeek} onClose={() => setEditingWeek(null)} title="Edit Week">
        {editingWeek && (
          <div className="space-y-4">
            <Input label="Title" value={editingWeek.title} onChange={(e) => setEditingWeek({ ...editingWeek, title: e.target.value })} />
            <Input label="Description" value={editingWeek.description || ''} onChange={(e) => setEditingWeek({ ...editingWeek, description: e.target.value })} />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setEditingWeek(null)}>Cancel</Button>
              <Button onClick={() => updateWeekMutation.mutate({ num: editingWeek.number, data: { title: editingWeek.title, description: editingWeek.description } })}
                isLoading={updateWeekMutation.isPending}>Save</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Material Modal */}
      <Modal isOpen={showAddMaterial !== null} onClose={() => {
        setShowAddMaterial(null);
        setNewMaterial({ type: 'video', title: '', url: '', content: '' });
        setPreviewUrl(null);
      }} title="Add Material" size="lg">
        <div className="space-y-4">
          {renderMaterialForm()}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="secondary" onClick={() => {
              setShowAddMaterial(null);
              setNewMaterial({ type: 'video', title: '', url: '', content: '' });
              setPreviewUrl(null);
            }}>Cancel</Button>
            <Button
              onClick={() => showAddMaterial && addMaterialMutation.mutate({
                weekNum: showAddMaterial,
                data: newMaterial
              })}
              isLoading={addMaterialMutation.isPending}
              disabled={!newMaterial.title}
            >
              Add Material
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Week Confirmation */}
      <ConfirmModal isOpen={deletingWeek !== null} onClose={() => setDeletingWeek(null)}
        onConfirm={() => deletingWeek && deleteWeekMutation.mutate(deletingWeek)}
        title="Delete Week" message="Are you sure? This will delete all materials in this week."
        confirmText="Delete" variant="danger" isLoading={deleteWeekMutation.isPending} />
    </div>
  );
}
