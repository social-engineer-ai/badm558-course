'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, Plus, Trash2, Send } from 'lucide-react';

const SECTIONS = [
  { value: 'A', label: 'A: Authentication', tests: 5 },
  { value: 'B', label: 'B: Teacher Content', tests: 8 },
  { value: 'C', label: 'C: Lab Management', tests: 5 },
  { value: 'D', label: 'D: Student Features', tests: 7 },
  { value: 'E', label: 'E: TA Permissions', tests: 5 },
  { value: 'F', label: 'F: Admin Features', tests: 4 },
];

const SEVERITIES = [
  { value: 'critical', label: 'Critical', color: 'bg-red-100 text-red-700' },
  { value: 'high', label: 'High', color: 'bg-orange-100 text-orange-700' },
  { value: 'medium', label: 'Medium', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'low', label: 'Low', color: 'bg-green-100 text-green-700' },
];

interface Issue {
  testCase: string;
  description: string;
  severity: string;
}

export default function FeedbackPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    testerName: '',
    testerEmail: '',
    section: '',
    testsPassed: 0,
    testsTotal: 5,
    browser: '',
    osInfo: '',
    notes: '',
  });

  const [issues, setIssues] = useState<Issue[]>([]);

  const handleSectionChange = (section: string) => {
    const sectionData = SECTIONS.find(s => s.value === section);
    setFormData({
      ...formData,
      section,
      testsTotal: sectionData?.tests || 5,
    });
  };

  const addIssue = () => {
    setIssues([...issues, { testCase: '', description: '', severity: 'medium' }]);
  };

  const removeIssue = (index: number) => {
    setIssues(issues.filter((_, i) => i !== index));
  };

  const updateIssue = (index: number, field: keyof Issue, value: string) => {
    const newIssues = [...issues];
    newIssues[index] = { ...newIssues[index], [field]: value };
    setIssues(newIssues);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          issues,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit feedback');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit feedback');
    } finally {
      setIsLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Thank You!</h2>
            <p className="text-slate-600 mb-6">
              Your testing feedback has been submitted successfully.
            </p>
            <Button onClick={() => {
              setSubmitted(false);
              setFormData({
                testerName: '',
                testerEmail: '',
                section: '',
                testsPassed: 0,
                testsTotal: 5,
                browser: '',
                osInfo: '',
                notes: '',
              });
              setIssues([]);
            }}>
              Submit Another Response
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900">BADM 558 Testing Feedback</h1>
          <p className="text-slate-600 mt-2">Submit your testing results and any issues found</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 text-red-600 text-sm p-3 rounded-md mb-4">{error}</div>
          )}

          {/* Tester Information */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Tester Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Your Name *"
                value={formData.testerName}
                onChange={(e) => setFormData({ ...formData, testerName: e.target.value })}
                placeholder="John Doe"
                required
              />
              <Input
                label="Email"
                type="email"
                value={formData.testerEmail}
                onChange={(e) => setFormData({ ...formData, testerEmail: e.target.value })}
                placeholder="john@illinois.edu"
              />
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Browser"
                  value={formData.browser}
                  onChange={(e) => setFormData({ ...formData, browser: e.target.value })}
                  placeholder="Chrome, Firefox, etc."
                />
                <Input
                  label="Operating System"
                  value={formData.osInfo}
                  onChange={(e) => setFormData({ ...formData, osInfo: e.target.value })}
                  placeholder="Windows 11, macOS, etc."
                />
              </div>
            </CardContent>
          </Card>

          {/* Test Section */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Test Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Test Section *
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {SECTIONS.map((section) => (
                    <button
                      key={section.value}
                      type="button"
                      onClick={() => handleSectionChange(section.value)}
                      className={`p-3 rounded-lg border-2 text-left transition-all ${
                        formData.section === section.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <span className="font-medium text-sm">{section.label}</span>
                      <span className="block text-xs text-slate-500">{section.tests} tests</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Tests Passed *"
                  type="number"
                  min={0}
                  max={formData.testsTotal}
                  value={formData.testsPassed}
                  onChange={(e) => setFormData({ ...formData, testsPassed: parseInt(e.target.value) || 0 })}
                  required
                />
                <Input
                  label="Total Tests"
                  type="number"
                  value={formData.testsTotal}
                  disabled
                />
              </div>

              {formData.section && (
                <div className="p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm text-slate-600">Pass Rate: </span>
                  <span className="font-bold text-lg">
                    {formData.testsTotal > 0
                      ? Math.round((formData.testsPassed / formData.testsTotal) * 100)
                      : 0}%
                  </span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Issues Found */}
          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Issues Found</CardTitle>
              <Button type="button" variant="secondary" size="sm" onClick={addIssue} leftIcon={<Plus className="w-4 h-4" />}>
                Add Issue
              </Button>
            </CardHeader>
            <CardContent>
              {issues.length === 0 ? (
                <p className="text-center text-slate-500 py-4">
                  No issues reported. Click "Add Issue" if you found any problems.
                </p>
              ) : (
                <div className="space-y-4">
                  {issues.map((issue, index) => (
                    <div key={index} className="p-4 border border-slate-200 rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-medium text-sm">Issue #{index + 1}</span>
                        <button
                          type="button"
                          onClick={() => removeIssue(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <Input
                          label="Test Case ID"
                          value={issue.testCase}
                          onChange={(e) => updateIssue(index, 'testCase', e.target.value)}
                          placeholder="e.g., A1, B3, C2"
                        />
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">
                            Description
                          </label>
                          <textarea
                            value={issue.description}
                            onChange={(e) => updateIssue(index, 'description', e.target.value)}
                            className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            rows={2}
                            placeholder="Describe the issue..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-700 mb-2">
                            Severity
                          </label>
                          <div className="flex gap-2 flex-wrap">
                            {SEVERITIES.map((sev) => (
                              <button
                                key={sev.value}
                                type="button"
                                onClick={() => updateIssue(index, 'severity', sev.value)}
                                className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                                  issue.severity === sev.value
                                    ? sev.color + ' ring-2 ring-offset-1 ring-slate-400'
                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                }`}
                              >
                                {sev.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Additional Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                rows={4}
                placeholder="Any additional comments, suggestions, or observations..."
              />
            </CardContent>
          </Card>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full"
            size="lg"
            isLoading={isLoading}
            disabled={!formData.testerName || !formData.section}
            leftIcon={<Send className="w-5 h-5" />}
          >
            Submit Feedback
          </Button>
        </form>

        {/* Severity Reference */}
        <Card className="mt-8 bg-slate-100 border-dashed">
          <CardContent className="pt-4">
            <p className="text-xs font-semibold text-slate-600 mb-2">Severity Reference:</p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><Badge className="bg-red-100 text-red-700">Critical</Badge> - System crash, data loss, security</div>
              <div><Badge className="bg-orange-100 text-orange-700">High</Badge> - Feature broken, blocking workflow</div>
              <div><Badge className="bg-yellow-100 text-yellow-700">Medium</Badge> - Partial functionality, workaround exists</div>
              <div><Badge className="bg-green-100 text-green-700">Low</Badge> - Cosmetic, minor UX issue</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
