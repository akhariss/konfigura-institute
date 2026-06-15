# Dokumentasi Proyek - Konfigura Institute LMS

## Gambaran Umum

**Konfigura Institute LMS** adalah platform Learning Management System (LMS) berbasis web yang dibangun dengan Next.js 16, Supabase, dan TypeScript. Platform ini memungkinkan admin/instructor untuk membuat dan mengelola kursus, sementara student dapat mendaftar, belajar, dan melacak progress mereka.

---

## Teknologi

| Kategori | Teknologi | Versi |
|----------|-----------|-------|
| Framework | Next.js (App Router, Turbopack) | 16.2.9 |
| Bahasa | TypeScript | 5.x |
| Database & Auth | Supabase (PostgreSQL) | - |
| UI Components | shadcn/ui + Tailwind CSS | 4.x |
| State & Charts | Recharts | 3.x |
| Validasi | Zod | 4.x |
| Theme | next-themes | - |
| Testing | Vitest + Playwright | - |
| Deploy | Vercel | - |

---

## Arsitektur

### Pola: Repository-Service-Controller

```
┌──────────────────────────────────────────────────────┐
│                   Halaman (Pages)                     │
│  Server Components: fetch data, render UI            │
│  Client Components: form, interaksi, state           │
├──────────────────────────────────────────────────────┤
│                   API Routes                          │
│  Route Handlers: validasi input, auth check          │
├──────────────────────────────────────────────────────┤
│                   Auth Guards                         │
│  withAuth / withAdmin / withRole: middleware auth    │
├──────────────────────────────────────────────────────┤
│                   Services                            │
│  Business logic: CourseService, ModuleService, dll   │
├──────────────────────────────────────────────────────┤
│                   Supabase                            │
│  Database (PostgreSQL) + Auth + RLS Policies         │
└──────────────────────────────────────────────────────┘
```

### Alur Data

1. **User** berinteraksi dengan halaman (browser)
2. **Halaman** (Server Component) mengambil data dari Supabase secara langsung
3. **Form/Interaksi** dikirim ke **API Routes** (Client Component)
4. **API Routes** memvalidasi input dengan **Zod**, memeriksa auth dengan **Guards**
5. **Services** menjalankan business logic dan mengakses database via **Supabase Client**
6. **RLS Policies** memastikan keamanan data di level database

---

## Skema Database

### Tabel dan Relasi

```
users (1) ──────────< (N) enrollments
  │                        │
  │                        │
  │                   (N) >├──── courses (1) ──────< (N) modules
  │                                                    │
  │                                               (N) >├──── lessons
  │
  └──────────< (N) progress ──────> lessons
                           ──────> modules
                           ──────> courses
```

### Tabel Utama

| Tabel | Deskripsi |
|-------|-----------|
| `users` | Data pengguna (id, email, full_name, role, avatar_url) |
| `courses` | Kursus (title, description, slug, status, thumbnail_url) |
| `modules` | Modul per kursus (title, description, order_index) |
| `lessons` | Pelajaran per modul (title, content, content_type, duration_minutes) |
| `enrollments` | Pendaftaran student ke kursus (status: active/completed/dropped) |
| `progress` | Progress belajar per lesson (status: not_started/in_progress/completed) |
| `feature_flags` | Toggle fitur (name, enabled) |
| `audit_logs` | Log aktivitas (action, entity_type, entity_id, metadata) |

### Enum Types

| Tipe | Nilai |
|------|-------|
| `UserRole` | `admin`, `student`, `instructor` |
| `CourseStatus` | `draft`, `published`, `archived` |
| `ModuleStatus` | `draft`, `published` |
| `LessonStatus` | `draft`, `published` |
| `EnrollmentStatus` | `active`, `completed`, `dropped` |
| `ProgressStatus` | `not_started`, `in_progress`, `completed` |
| `ContentType` | `text`, `video`, `quiz`, `assignment` |

---

## Fitur

### Autentikasi & Otorisasi

- Register akun baru dengan validasi password
- Login dengan email/password
- Lupa password (kirim link reset via email)
- Session management via Supabase Auth
- Row Level Security (RLS) di database
- Role-based access: `admin`, `instructor`, `student`

### Admin Dashboard

- Statistik: total user, kursus, enrollment, completion rate
- Grafik enrollment per bulan (Recharts)
- Daftar kursus terbaru
- CRUD kursus lengkap (dengan modul dan pelajaran)
- Manajemen pengguna (ubah role, hapus user)

### Student Dashboard

- Daftar kursus yang tersedia (published)
- Daftar kursus yang sudah diikuti dengan progress bar
- Enrollment ke kursus
- Lihat detail kursus: modul dan pelajaran
- Tracking progress per pelajaran
- Tandai pelajaran selesai

### Kursus

- CRUD kursus dengan validasi Zod
- Status: draft, published, archived
- Slug URL-friendly
- Thumbnail gambar
- Prasyarat kursus (array UUID)

### Modul & Pelajaran

- CRUD modul per kursus
- CRUD pelajaran per modul
- Ordering (urutan) modul dan pelajaran
- Tipe konten: text, video, quiz, assignment
- Durasi pelajaran (menit)

---

## Struktur Halaman

| Route | Tipe | Deskripsi |
|-------|------|-----------|
| `/` | Static | Landing page (publik) |
| `/login` | Static | Halaman login |
| `/register` | Static | Halaman registrasi |
| `/forgot-password` | Static | Halaman lupa password |
| `/admin/dashboard` | Dynamic | Dashboard admin |
| `/admin/courses` | Dynamic | Daftar kursus (admin) |
| `/admin/courses/new` | Dynamic | Buat kursus baru |
| `/admin/courses/:id` | Dynamic | Edit kursus + modul |
| `/admin/users` | Dynamic | Manajemen pengguna |
| `/student/courses` | Dynamic | Daftar kursus (student) |
| `/student/courses/:id` | Dynamic | Detail kursus + progress |
| `/student/courses/:id/lessons/:lessonId` | Dynamic | Lihat pelajaran |

---

## Komponen Layout

| Komponen | File | Deskripsi |
|----------|------|-----------|
| AppShell | `components/layout/app-shell.tsx` | Shell utama (sidebar + konten) |
| Sidebar | `components/layout/sidebar.tsx` | Navigasi samping (admin/student) |
| TopNav | `components/layout/top-nav.tsx` | Navbar atas + breadcrumbs |
| Breadcrumbs | `components/layout/breadcrumbs.tsx` | Navigasi breadcrumb |
| DashboardShell | `components/layout/dashboard-shell.tsx` | Wrapper lengkap + logout |

---

## Auth Guards

File: `src/lib/auth/guards.ts`

| Guard | Penggunaan | Deskripsi |
|-------|------------|-----------|
| `withAuth` | Route yang butuh login | Memverifikasi session, inject `{ userId, role }` |
| `withAdmin` | Route khusus admin | Memverifikasi session + role harus `admin` |
| `withRole(...roles)` | Route berdasarkan role | Memverifikasi session + role harus salah satu yang disebutkan |

Contoh penggunaan di API route:

```typescript
// Semua role bisa akses
export const GET = withAuth(async (request, context) => {
  // context.userId = ID user yang login
  // context.role = role user (admin/student/instructor)
});

// Hanya admin
export const GET = withAdmin(async (request, context) => {
  // ...
});

// Hanya admin atau instructor
export const POST = withRole('admin', 'instructor')(async (request, context) => {
  // ...
});
```

---

## Validasi

Semua input divalidasi menggunakan Zod. File validasi ada di `src/lib/validations/`:

| File | Schema |
|------|--------|
| `auth.schema.ts` | login, register, forgotPassword, resetPassword, updateProfile, updateRole |
| `course.schema.ts` | createCourse, updateCourse (partial) |
| `module.schema.ts` | createModule, updateModule (partial) |
| `lesson.schema.ts` | createLesson, updateLesson (partial) |
| `enrollment.schema.ts` | createEnrollment, updateEnrollment (status) |
| `progress.schema.ts` | upsertProgress |

---

## Services

File: `src/services/`

| Service | Method Utama |
|---------|-------------|
| `AuthService` | `signUp`, `signIn`, `signOut`, `forgotPassword` |
| `UserService` | `getAllUsers`, `getUserById`, `updateUserRole`, `deleteUser` |
| `CourseService` | `getAllCourses`, `getCourseById`, `getCoursesByStatus`, `createCourse`, `updateCourse`, `deleteCourse` |
| `ModuleService` | `getModulesByCourse`, `getModuleById`, `createModule`, `updateModule`, `deleteModule` |
| `LessonService` | `getLessonsByModule`, `getLessonById`, `createLesson`, `updateLesson`, `deleteLesson` |
| `EnrollmentService` | `getEnrollmentsByUser`, `getEnrollmentsByCourse`, `enroll`, `updateEnrollmentStatus` |
| `ProgressService` | `getUserCourseProgress`, `getLessonProgress`, `updateProgress`, `calculateCourseCompletion` |
| `AnalyticsService` | `getDashboardStats`, `getEnrollmentStats`, `getCourseCompletionStats` |
| `ReportingService` | `getCourseReport`, `getUserProgressReport` |

---

## Dokumentasi Lainnya

| Dokumen | File | Deskripsi |
|---------|------|-----------|
| API Reference | `docs/API.md` | Dokumentasi lengkap semua endpoint REST API |
| Panduan Setup | `docs/PANDUAN-SETUP.md` | Cara setup dan menjalankan proyek di lokal |
| Panduan Deploy | `docs/PANDUAN-DEPLOY.md` | Cara deploy ke Vercel dengan CI/CD GitHub + Supabase |
| PRD | `docs/prd.md` | Product Requirements Document |

---

## Konvensi Penamaan

| Kategori | Konvensi | Contoh |
|----------|----------|--------|
| File komponen | kebab-case | `stats-cards.tsx` |
| File service | kebab-case | `course.service.ts` |
| File schema | kebab-case | `course.schema.ts` |
| Komponen React | PascalCase | `StatsCards`, `EnrollmentChart` |
| Variabel/fungsi | camelCase | `getAllCourses`, `handleEnroll` |
| Konstanta | UPPER_SNAKE | `MAX_RETRIES` |
| Route API | kebab-case | `/api/admin/users` |
| CSS classes | Tailwind utility | `text-sm font-medium` |
