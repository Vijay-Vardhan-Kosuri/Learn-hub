import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  Tags,
  BarChart3,
  Settings,
  PlusCircle,
  GraduationCap,
  Award,
  TrendingUp,
  User,
} from 'lucide-react';
import { SidebarLink } from '../layouts/DashboardLayout';

export const ADMIN_SIDEBAR_LINKS: SidebarLink[] = [
  { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Instructors', to: '/admin/instructors', icon: UserCheck },
  { label: 'All Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Approvals', to: '/admin/approvals', icon: ClipboardCheck },
  { label: 'Categories', to: '/admin/categories', icon: Tags },
  { label: 'Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export const INSTRUCTOR_SIDEBAR_LINKS: SidebarLink[] = [
  { label: 'Dashboard', to: '/instructor/dashboard', icon: LayoutDashboard },
  { label: 'My Courses', to: '/instructor/courses', icon: BookOpen },
  { label: 'Create Course', to: '/instructor/courses/create', icon: PlusCircle },
  { label: 'Enrolled Students', to: '/instructor/students', icon: Users },
  { label: 'Analytics', to: '/instructor/analytics', icon: BarChart3 },
];

export const STUDENT_SIDEBAR_LINKS: SidebarLink[] = [
  { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
  { label: 'My Courses', to: '/student/my-courses', icon: GraduationCap },
  { label: 'Progress', to: '/student/progress', icon: TrendingUp },
  { label: 'Certificates', to: '/student/certificates', icon: Award },
  { label: 'Profile', to: '/student/profile', icon: User },
];
