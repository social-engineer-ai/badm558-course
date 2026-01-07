import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole, ROLE_PERMISSIONS } from '@/types';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  hasPermission: (permission: string) => boolean;
  isRole: (role: UserRole) => boolean;
  isAtLeastRole: (role: UserRole) => boolean;
}

const roleHierarchy: UserRole[] = ['student', 'ta', 'teacher', 'admin'];

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user: User, token: string) => {
        set({ user, token, isAuthenticated: true });
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
      },

      hasPermission: (permission: string) => {
        const { user } = get();
        if (!user) return false;

        const permissions: Record<UserRole, string[]> = {
          admin: [
            'create_teacher',
            'manage_tas',
            'manage_students',
            'add_content',
            'edit_content',
            'hide_content',
            'delete_content',
            'enable_features',
            'enter_grades',
            'trigger_batch_grading',
            'view_all_aws_status',
            'view_own_aws_status',
            'view_all_grades',
            'view_analytics',
          ],
          teacher: [
            'manage_tas',
            'manage_students',
            'add_content',
            'edit_content',
            'hide_content',
            'delete_content',
            'enable_features',
            'enter_grades',
            'trigger_batch_grading',
            'view_all_aws_status',
            'view_own_aws_status',
            'view_all_grades',
            'view_analytics',
          ],
          ta: [
            'manage_students',
            'add_content',
            'edit_content',
            'hide_content',
            'enter_grades',
            'view_all_aws_status',
            'view_own_aws_status',
            'view_all_grades',
          ],
          student: ['view_own_aws_status', 'view_own_grades', 'submit_work'],
        };

        return permissions[user.role]?.includes(permission) ?? false;
      },

      isRole: (role: UserRole) => {
        const { user } = get();
        return user?.role === role;
      },

      isAtLeastRole: (minRole: UserRole) => {
        const { user } = get();
        if (!user) return false;

        const userRoleIndex = roleHierarchy.indexOf(user.role);
        const minRoleIndex = roleHierarchy.indexOf(minRole);

        return userRoleIndex >= minRoleIndex;
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
