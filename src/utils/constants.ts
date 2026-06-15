export const APP_NAME = 'Konfigura Institute';
export const APP_DESCRIPTION = 'Enterprise-grade LMS engine for structured knowledge management';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    COURSES: '/admin/courses',
    USERS: '/admin/users',
  },
  STUDENT: {
    COURSES: '/student/courses',
  },
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
} as const;
