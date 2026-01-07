'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth';
import { Button } from '@/components/ui/button';
import {
  Home,
  BookOpen,
  FlaskConical,
  Trophy,
  GraduationCap,
  Cloud,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const studentNav = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Syllabus', href: '/syllabus', icon: BookOpen },
    { name: 'Labs', href: '/labs', icon: FlaskConical },
    { name: 'Grades', href: '/grades', icon: GraduationCap },
    { name: 'AWS Status', href: '/aws-status', icon: Cloud },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  ];

  const taNav = [
    { name: 'Dashboard', href: '/ta/dashboard', icon: Home },
    { name: 'Students', href: '/ta/students', icon: Users },
    { name: 'Content', href: '/ta/content', icon: BookOpen },
    { name: 'Labs', href: '/ta/labs', icon: FlaskConical },
    { name: 'Grades', href: '/ta/grades', icon: GraduationCap },
  ];

  const teacherNav = [
    { name: 'Dashboard', href: '/teacher/dashboard', icon: Home },
    { name: 'TAs', href: '/teacher/tas', icon: Users },
    { name: 'Students', href: '/teacher/students', icon: Users },
    { name: 'Content', href: '/teacher/content', icon: BookOpen },
    { name: 'Batch Grade', href: '/teacher/batch-grade', icon: GraduationCap },
    { name: 'Settings', href: '/teacher/settings', icon: Settings },
  ];

  const adminNav = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: Home },
    { name: 'Teachers', href: '/admin/teachers', icon: Users },
    { name: 'Courses', href: '/admin/courses', icon: BookOpen },
    { name: 'System', href: '/admin/system', icon: Settings },
  ];

  const getNavItems = () => {
    if (!user) return [];
    switch (user.role) {
      case 'admin': return adminNav;
      case 'teacher': return teacherNav;
      case 'ta': return taNav;
      default: return studentNav;
    }
  };

  const navItems = getNavItems();

  if (!isAuthenticated) {
    return (
      <nav className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-xl font-bold text-primary-600">BADM 558</Link>
            </div>
            <div className="flex items-center">
              <Link href="/login"><Button variant="primary">Login</Button></Link>
            </div>
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard" className="text-xl font-bold text-primary-600">BADM 558</Link>
            <div className="hidden md:flex md:ml-10 md:space-x-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link key={item.name} href={item.href}
                    className={cn('inline-flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50')}>
                    <Icon className="w-4 h-4 mr-2" />{item.name}
                  </Link>
                );
              })}
            </div>
          </div>
          <div className="hidden md:flex md:items-center md:space-x-4">
            <span className="text-sm text-slate-600">{user?.displayName || user?.studentId}</span>
            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded capitalize">{user?.role}</span>
            <Button variant="ghost" size="sm" onClick={logout} leftIcon={<LogOut className="w-4 h-4" />}>Logout</Button>
          </div>
          <div className="flex items-center md:hidden">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-600">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 px-2 pt-2 pb-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.name} href={item.href} onClick={() => setMobileMenuOpen(false)}
                className="flex items-center px-3 py-2 text-base font-medium rounded-md text-slate-600 hover:bg-slate-50">
                <Icon className="w-5 h-5 mr-3" />{item.name}
              </Link>
            );
          })}
          <button onClick={() => { logout(); setMobileMenuOpen(false); }}
            className="flex items-center w-full px-3 py-2 text-base font-medium text-slate-600 hover:bg-slate-50 rounded-md">
            <LogOut className="w-5 h-5 mr-3" />Logout
          </button>
        </div>
      )}
    </nav>
  );
}
