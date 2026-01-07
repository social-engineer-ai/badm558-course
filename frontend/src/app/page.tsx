import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { BookOpen, FlaskConical, Cloud, Trophy, ArrowRight } from 'lucide-react';

export default function HomePage() {
  const features = [
    { icon: BookOpen, title: '16-Week Curriculum', description: 'Comprehensive coverage of big data infrastructure concepts and tools' },
    { icon: FlaskConical, title: '6 Hands-on Labs', description: 'Build real data pipelines with AWS services' },
    { icon: Cloud, title: 'AWS Integration', description: 'Track your cloud resources and budget in real-time' },
    { icon: Trophy, title: 'Leaderboard', description: 'Compete with classmates on lab performance and cleanup discipline' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-primary-600">BADM 558</span>
            </div>
            <div className="flex items-center">
              <Link href="/login"><Button variant="primary">Login</Button></Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <section className="bg-gradient-to-br from-primary-600 to-primary-800 text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Big Data Infrastructure</h1>
            <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
              Master the tools and techniques for building scalable data pipelines and analytics infrastructure
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/login"><Button variant="secondary" size="lg" rightIcon={<ArrowRight className="w-5 h-5" />}>Get Started</Button></Link>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Course Features</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <Card key={feature.title}>
                    <CardContent className="pt-6">
                      <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary-600" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                      <p className="text-slate-600 text-sm">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">What You'll Learn</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600 mb-2">S3 & Data Lakes</div>
                <p className="text-slate-600">Design and implement scalable data lake architectures</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600 mb-2">ETL Pipelines</div>
                <p className="text-slate-600">Build robust data transformation workflows with Glue</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-primary-600 mb-2">Analytics</div>
                <p className="text-slate-600">Query and analyze data at scale with Athena</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>BADM 558 - Big Data Infrastructure</p>
        </div>
      </footer>
    </div>
  );
}
