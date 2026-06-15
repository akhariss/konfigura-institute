// ============================================================================
// Konfigura Institute LMS - Database Type Definitions
// ============================================================================
// These types mirror the database schema defined in:
// supabase/migrations/001_initial_schema.sql
// ============================================================================

// ============================================================================
// Enum types (mirroring PostgreSQL ENUMs)
// ============================================================================

export type UserRole = 'admin' | 'student' | 'instructor';
export type CourseStatus = 'draft' | 'published' | 'archived';
export type ModuleStatus = 'draft' | 'published';
export type LessonStatus = 'draft' | 'published';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped';
export type ProgressStatus = 'not_started' | 'in_progress' | 'completed';
export type ContentType = 'text' | 'video' | 'quiz' | 'assignment';

// ============================================================================
// Table row types
// NOTE: Using `type` instead of `interface` is required for Supabase
// compatibility — type aliases have implicit index signatures that make
// them assignable to Record<string, unknown>, whereas interfaces do not.
// ============================================================================

export type User = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  slug: string;
  thumbnail_url: string | null;
  status: CourseStatus;
  created_by: string;
  prerequisites: string[] | null;
  created_at: string;
  updated_at: string;
};

export type Module = {
  id: string;
  course_id: string;
  title: string;
  description: string;
  order_index: number;
  status: ModuleStatus;
  created_at: string;
  updated_at: string;
};

export type Lesson = {
  id: string;
  module_id: string;
  title: string;
  content: string;
  content_type: ContentType;
  order_index: number;
  duration_minutes: number | null;
  status: LessonStatus;
  created_at: string;
  updated_at: string;
};

export type Enrollment = {
  id: string;
  user_id: string;
  course_id: string;
  enrolled_at: string;
  status: EnrollmentStatus;
  completed_at: string | null;
};

export type Progress = {
  id: string;
  user_id: string;
  lesson_id: string;
  module_id: string;
  course_id: string;
  status: ProgressStatus;
  started_at: string | null;
  completed_at: string | null;
  last_accessed_at: string;
};

export type FeatureFlag = {
  id: string;
  name: string;
  enabled: boolean;
  description: string | null;
  created_at: string;
};

export type AuditLog = {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

// ============================================================================
// Insert helper — makes fields with defaults / nullable optional
// ============================================================================
// In PostgreSQL, fields with DEFAULT values or that are nullable can be
// omitted from INSERT statements. This helper reflects that in TypeScript
// by making such fields optional in Insert types.
// ============================================================================

type UsersInsert = {
  id: string;
  email: string;
  full_name: string;
  role?: UserRole;
  avatar_url?: string | null;
};

type CoursesInsert = {
  title: string;
  description?: string;
  slug: string;
  thumbnail_url?: string | null;
  status?: CourseStatus;
  created_by: string;
  prerequisites?: string[] | null;
};

type ModulesInsert = {
  course_id: string;
  title: string;
  description?: string;
  order_index?: number;
  status?: ModuleStatus;
};

type LessonsInsert = {
  module_id: string;
  title: string;
  content?: string;
  content_type?: ContentType;
  order_index?: number;
  duration_minutes?: number | null;
  status?: LessonStatus;
};

type EnrollmentsInsert = {
  user_id: string;
  course_id: string;
  enrolled_at?: string;
  status?: EnrollmentStatus;
  completed_at?: string | null;
};

type ProgressInsert = {
  user_id: string;
  lesson_id: string;
  module_id: string;
  course_id: string;
  status?: ProgressStatus;
  started_at?: string | null;
  completed_at?: string | null;
  last_accessed_at?: string;
};

type FeatureFlagsInsert = {
  name: string;
  enabled?: boolean;
  description?: string | null;
};

type AuditLogsInsert = {
  user_id?: string | null;
  action: string;
  entity_type: string;
  entity_id: string;
  metadata?: Record<string, unknown>;
};

// ============================================================================
// Supabase Database type mapping
// Used for typed Supabase client: createServerClient<Database>()
// Must conform to GenericSchema from @supabase/postgrest-js
// ============================================================================

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: UsersInsert;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
        Relationships: [];
      };
      courses: {
        Row: Course;
        Insert: CoursesInsert;
        Update: Partial<Omit<Course, 'id' | 'created_at'>>;
        Relationships: [
          {
            foreignKeyName: 'courses_created_by_fkey';
            columns: ['created_by'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
      modules: {
        Row: Module;
        Insert: ModulesInsert;
        Update: Partial<Omit<Module, 'id' | 'created_at'>>;
        Relationships: [
          {
            foreignKeyName: 'modules_course_id_fkey';
            columns: ['course_id'];
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
      lessons: {
        Row: Lesson;
        Insert: LessonsInsert;
        Update: Partial<Omit<Lesson, 'id' | 'created_at'>>;
        Relationships: [
          {
            foreignKeyName: 'lessons_module_id_fkey';
            columns: ['module_id'];
            referencedRelation: 'modules';
            referencedColumns: ['id'];
          },
        ];
      };
      enrollments: {
        Row: Enrollment;
        Insert: EnrollmentsInsert;
        Update: Partial<Omit<Enrollment, 'id' | 'user_id' | 'course_id' | 'enrolled_at'>>;
        Relationships: [
          {
            foreignKeyName: 'enrollments_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'enrollments_course_id_fkey';
            columns: ['course_id'];
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
      progress: {
        Row: Progress;
        Insert: ProgressInsert;
        Update: Partial<Omit<Progress, 'id' | 'user_id' | 'lesson_id'>>;
        Relationships: [
          {
            foreignKeyName: 'progress_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'progress_lesson_id_fkey';
            columns: ['lesson_id'];
            referencedRelation: 'lessons';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'progress_module_id_fkey';
            columns: ['module_id'];
            referencedRelation: 'modules';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'progress_course_id_fkey';
            columns: ['course_id'];
            referencedRelation: 'courses';
            referencedColumns: ['id'];
          },
        ];
      };
      feature_flags: {
        Row: FeatureFlag;
        Insert: FeatureFlagsInsert;
        Update: Partial<Omit<FeatureFlag, 'id' | 'created_at'>>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLog;
        Insert: AuditLogsInsert;
        Update: Partial<Omit<AuditLog, 'id' | 'created_at'>>;
        Relationships: [
          {
            foreignKeyName: 'audit_logs_user_id_fkey';
            columns: ['user_id'];
            referencedRelation: 'users';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
}
