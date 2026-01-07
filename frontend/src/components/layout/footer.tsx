'use client';

import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <div className="text-sm text-slate-500">BADM 558 - Big Data Infrastructure</div>
          <div className="flex space-x-6 text-sm">
            <Link href="/resources" className="text-slate-500 hover:text-slate-700">Resources</Link>
            <Link href="/case-study" className="text-slate-500 hover:text-slate-700">Case Study</Link>
            <Link href="/practice" className="text-slate-500 hover:text-slate-700">Practice</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
