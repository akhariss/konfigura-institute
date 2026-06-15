# Dokumentasi API - Konfigura Institute LMS

> Base URL: `http://localhost:3000/api` (development) atau `https://your-domain.com/api` (production)

## Autentikasi

Semua endpoint yang dilindungi memerlukan cookie session Supabase. Auth guards memverifikasi session dan role pengguna.

| Guard | Deskripsi |
|-------|-----------|
| `withAuth` | Memerlukan user yang sudah login (role apa saja) |
| `withAdmin` | Memerlukan role `admin` |
| `withRole('admin', 'instructor')` | Memerlukan salah satu role yang disebutkan |

---

## Auth Endpoints

### POST /api/auth/register

Mendaftarkan pengguna baru.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "full_name": "Nama Lengkap",
  "confirmPassword": "Password123"
}
```

**Validasi:**
- `email`: format email valid
- `password`: min 8 karakter, 1 huruf besar, 1 huruf kecil, 1 angka
- `full_name`: 2-100 karakter
- `confirmPassword`: harus sama dengan `password`

**Response 200:**
```json
{
  "user": { "id": "uuid", "email": "user@example.com", "..." : "..." },
  "message": "Registration successful. Please check your email to verify."
}
```

---

### POST /api/auth/login

Login dengan email dan password.

**Body:**
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

**Validasi:**
- `email`: format email valid
- `password`: min 8 karakter

**Response 200:**
```json
{
  "user": { "id": "uuid", "..." : "..." },
  "session": { "access_token": "...", "refresh_token": "...", "..." : "..." }
}
```

---

### POST /api/auth/forgot-password

Mengirim link reset password ke email.

**Body:**
```json
{
  "email": "user@example.com"
}
```

**Validasi:**
- `email`: format email valid

**Response 200:**
```json
{
  "message": "Password reset link sent to your email."
}
```

---

### GET /api/auth/callback

Callback handler untuk Supabase auth (email verification, password recovery).

**Query Parameters:**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `code` | string | Authorization code dari Supabase |
| `next` | string | URL redirect setelah berhasil (default: `/student/courses`) |
| `type` | string | Tipe callback, misal `recovery` |

**Response:** Redirect ke URL yang sesuai.

---

## Courses

### GET /api/courses

Mengambil daftar kursus. Memerlukan autentikasi.

**Query Parameters:**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `status` | `draft` \| `published` \| `archived` | Filter berdasarkan status (opsional) |

**Response 200:**
```json
{
  "courses": [
    {
      "id": "uuid",
      "title": "Judul Kursus",
      "description": "Deskripsi kursus",
      "slug": "judul-kursus",
      "thumbnail_url": "https://...",
      "status": "published",
      "created_by": "uuid",
      "prerequisites": ["uuid-course-lain"],
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### POST /api/courses

Membuat kursus baru. Memerlukan role `admin` atau `instructor`.

**Body:**
```json
{
  "title": "Kursus Baru",
  "description": "Deskripsi lengkap kursus (min 10 karakter)",
  "slug": "kursus-baru",
  "thumbnail_url": "https://...",
  "status": "draft",
  "prerequisites": ["uuid-course-lain"]
}
```

**Validasi:**
- `title`: min 3 karakter
- `description`: min 10 karakter
- `slug`: hanya huruf kecil, angka, dan tanda hubung (`a-z0-9-`)
- `thumbnail_url`: URL valid (opsional)
- `status`: `draft` | `published` | `archived` (default: `draft`)
- `prerequisites`: array UUID (opsional)

**Response 201:**
```json
{
  "course": { "id": "uuid", "..." : "..." }
}
```

---

### GET /api/courses/:id

Mengambil detail satu kursus. Memerlukan autentikasi.

**Response 200:**
```json
{
  "course": { "id": "uuid", "title": "...", "..." : "..." }
}
```

**Response 404:**
```json
{ "error": "Course not found" }
```

---

### PUT /api/courses/:id

Mengupdate kursus. Memerlukan role `admin` atau `instructor`.

**Body:** Semua field opsional (partial update):
```json
{
  "title": "Judul Baru",
  "description": "Deskripsi baru",
  "status": "published"
}
```

**Response 200:**
```json
{
  "course": { "id": "uuid", "..." : "..." }
}
```

---

### DELETE /api/courses/:id

Menghapus kursus. Memerlukan role `admin`.

**Response 200:**
```json
{ "message": "Course deleted" }
```

---

## Modules

### GET /api/modules?courseId={uuid}

Mengambil daftar modul berdasarkan kursus. Memerlukan autentikasi.

**Query Parameters (wajib):**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `courseId` | UUID | ID kursus |

**Response 200:**
```json
{
  "modules": [
    {
      "id": "uuid",
      "course_id": "uuid",
      "title": "Modul 1",
      "description": "Deskripsi modul",
      "order_index": 0,
      "status": "published",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### POST /api/modules

Membuat modul baru. Memerlukan role `admin` atau `instructor`.

**Body:**
```json
{
  "course_id": "uuid",
  "title": "Modul Baru",
  "description": "Deskripsi lengkap modul (min 10 karakter)",
  "order_index": 0,
  "status": "draft"
}
```

**Validasi:**
- `course_id`: UUID valid
- `title`: min 3 karakter
- `description`: min 10 karakter
- `order_index`: integer >= 0
- `status`: `draft` | `published` (default: `draft`)

**Response 201:**
```json
{ "module": { "id": "uuid", "..." : "..." } }
```

---

### GET /api/modules/:id

Mengambil detail satu modul. Memerlukan autentikasi.

**Response 200:**
```json
{ "module": { "id": "uuid", "..." : "..." } }
```

---

### PUT /api/modules/:id

Mengupdate modul. Memerlukan role `admin` atau `instructor`.

**Body:** Semua field opsional (partial update).

**Response 200:**
```json
{ "module": { "id": "uuid", "..." : "..." } }
```

---

### DELETE /api/modules/:id

Menghapus modul. Memerlukan role `admin`.

**Response 200:**
```json
{ "message": "Module deleted" }
```

---

## Lessons

### GET /api/lessons?moduleId={uuid}

Mengambil daftar pelajaran berdasarkan modul. Memerlukan autentikasi.

**Query Parameters (wajib):**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `moduleId` | UUID | ID modul |

**Response 200:**
```json
{
  "lessons": [
    {
      "id": "uuid",
      "module_id": "uuid",
      "title": "Pelajaran 1",
      "content": "Konten pelajaran...",
      "content_type": "text",
      "order_index": 0,
      "duration_minutes": 30,
      "status": "published",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

### POST /api/lessons

Membuat pelajaran baru. Memerlukan role `admin` atau `instructor`.

**Body:**
```json
{
  "module_id": "uuid",
  "title": "Pelajaran Baru",
  "content": "Konten pelajaran",
  "content_type": "text",
  "order_index": 0,
  "duration_minutes": 30,
  "status": "draft"
}
```

**Validasi:**
- `module_id`: UUID valid
- `title`: min 3 karakter
- `content`: wajib diisi
- `content_type`: `text` | `video` | `quiz` | `assignment`
- `order_index`: integer >= 0
- `duration_minutes`: integer >= 0 (opsional)
- `status`: `draft` | `published` (default: `draft`)

**Response 201:**
```json
{ "lesson": { "id": "uuid", "..." : "..." } }
```

---

### GET /api/lessons/:id

Mengambil detail satu pelajaran. Memerlukan autentikasi.

**Response 200:**
```json
{ "lesson": { "id": "uuid", "..." : "..." } }
```

---

### PUT /api/lessons/:id

Mengupdate pelajaran. Memerlukan role `admin` atau `instructor`.

**Body:** Semua field opsional (partial update).

**Response 200:**
```json
{ "lesson": { "id": "uuid", "..." : "..." } }
```

---

### DELETE /api/lessons/:id

Menghapus pelajaran. Memerlukan role `admin`.

**Response 200:**
```json
{ "message": "Lesson deleted" }
```

---

## Enrollments

### GET /api/enrollments

Mengambil daftar enrollment milik user yang sedang login. Memerlukan autentikasi.

**Response 200:**
```json
{
  "enrollments": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "course_id": "uuid",
      "enrolled_at": "2024-01-01T00:00:00Z",
      "status": "active",
      "completed_at": null
    }
  ]
}
```

---

### POST /api/enrollments

Mendaftar ke kursus. Memerlukan autentikasi. Hanya bisa mendaftarkan diri sendiri.

**Body:**
```json
{
  "user_id": "uuid (harus sama dengan user yang login)",
  "course_id": "uuid"
}
```

**Validasi:**
- `user_id`: UUID valid, harus sama dengan user yang login
- `course_id`: UUID valid

**Response 201:**
```json
{ "enrollment": { "id": "uuid", "..." : "..." } }
```

**Response 403:**
```json
{ "error": "Forbidden", "message": "Can only enroll yourself" }
```

---

### PUT /api/enrollments/:id

Mengupdate status enrollment. Memerlukan autentikasi.

**Body:**
```json
{
  "status": "active"
}
```

**Validasi:**
- `status`: `active` | `completed` | `dropped`

**Response 200:**
```json
{ "enrollment": { "id": "uuid", "..." : "..." } }
```

---

## Progress

### GET /api/progress?courseId={uuid}

Mengambil progress user untuk kursus tertentu. Memerlukan autentikasi.

**Query Parameters (wajib):**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `courseId` | UUID | ID kursus |

**Response 200:**
```json
{
  "progress": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "lesson_id": "uuid",
      "module_id": "uuid",
      "course_id": "uuid",
      "status": "completed",
      "started_at": "2024-01-01T00:00:00Z",
      "completed_at": "2024-01-02T00:00:00Z",
      "last_accessed_at": "2024-01-02T00:00:00Z"
    }
  ]
}
```

---

### POST /api/progress

Mengupdate progress pelajaran. Memerlukan autentikasi. Hanya bisa update progress sendiri.

**Body:**
```json
{
  "user_id": "uuid",
  "lesson_id": "uuid",
  "module_id": "uuid",
  "course_id": "uuid",
  "status": "completed"
}
```

**Validasi:**
- `user_id`: UUID valid, harus sama dengan user yang login
- `lesson_id`: UUID valid
- `module_id`: UUID valid
- `course_id`: UUID valid
- `status`: `not_started` | `in_progress` | `completed`

**Response 200:**
```json
{ "progress": { "id": "uuid", "..." : "..." } }
```

---

## Admin: Users

### GET /api/admin/users

Mengambil daftar semua pengguna. Memerlukan role `admin`.

**Query Parameters:**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `page` | number | Halaman (default: 1) |
| `limit` | number | Jumlah per halaman (default: 20) |
| `role` | `admin` \| `student` \| `instructor` | Filter berdasarkan role (opsional) |

**Response 200:**
```json
{
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "Nama Lengkap",
      "role": "student",
      "avatar_url": null,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 100
}
```

---

### PUT /api/admin/users

Mengubah role pengguna. Memerlukan role `admin`.

**Body:**
```json
{
  "userId": "uuid",
  "role": "admin"
}
```

**Validasi:**
- `userId`: UUID valid
- `role`: `admin` | `student` | `instructor`

**Response 200:**
```json
{ "user": { "id": "uuid", "role": "admin", "..." : "..." } }
```

---

### DELETE /api/admin/users/:id

Menghapus pengguna. Memerlukan role `admin`.

**Response 200:**
```json
{ "message": "User deleted" }
```

---

## Admin: Analytics

### GET /api/admin/analytics

Mengambil data analytics dashboard. Memerlukan role `admin`.

**Query Parameters:**
| Parameter | Tipe | Deskripsi |
|-----------|------|-----------|
| `type` | `enrollments` \| `course-completion` | Tipe statistik (opsional, default: dashboard stats) |

**Response 200 (tanpa type / default):**
```json
{
  "stats": {
    "totalUsers": 100,
    "totalCourses": 25,
    "totalEnrollments": 500,
    "completionRate": 72
  }
}
```

**Response 200 (type=enrollments):**
```json
{
  "stats": [
    { "month": "Jan 2024", "count": 45 },
    { "month": "Feb 2024", "count": 62 }
  ]
}
```

**Response 200 (type=course-completion):**
```json
{
  "stats": [
    { "course_id": "uuid", "title": "Kursus A", "completion_rate": 85 }
  ]
}
```

---

## Error Responses

Semua endpoint mengembalikan format error yang konsisten:

### 400 - Bad Request / Validation Error
```json
{
  "error": "Validation Error",
  "details": {
    "fieldErrors": {
      "email": ["Invalid email address"],
      "password": ["Password must be at least 8 characters"]
    }
  }
}
```

### 401 - Unauthorized
```json
{ "error": "Unauthorized" }
```

### 403 - Forbidden
```json
{ "error": "Forbidden" }
```

### 404 - Not Found
```json
{ "error": "Course not found" }
```

### 500 - Server Error
```json
{ "error": "Create Error", "message": "Deskripsi error" }
```

---

## Ringkasan Endpoint

| Method | Endpoint | Auth | Deskripsi |
|--------|----------|------|-----------|
| POST | `/api/auth/register` | - | Daftar akun baru |
| POST | `/api/auth/login` | - | Login |
| POST | `/api/auth/forgot-password` | - | Request reset password |
| GET | `/api/auth/callback` | - | Auth callback handler |
| GET | `/api/courses` | Auth | List kursus |
| POST | `/api/courses` | Admin/Instructor | Buat kursus |
| GET | `/api/courses/:id` | Auth | Detail kursus |
| PUT | `/api/courses/:id` | Admin/Instructor | Update kursus |
| DELETE | `/api/courses/:id` | Admin | Hapus kursus |
| GET | `/api/modules` | Auth | List modul (by courseId) |
| POST | `/api/modules` | Admin/Instructor | Buat modul |
| GET | `/api/modules/:id` | Auth | Detail modul |
| PUT | `/api/modules/:id` | Admin/Instructor | Update modul |
| DELETE | `/api/modules/:id` | Admin | Hapus modul |
| GET | `/api/lessons` | Auth | List pelajaran (by moduleId) |
| POST | `/api/lessons` | Admin/Instructor | Buat pelajaran |
| GET | `/api/lessons/:id` | Auth | Detail pelajaran |
| PUT | `/api/lessons/:id` | Admin/Instructor | Update pelajaran |
| DELETE | `/api/lessons/:id` | Admin | Hapus pelajaran |
| GET | `/api/enrollments` | Auth | List enrollment user |
| POST | `/api/enrollments` | Auth | Daftar ke kursus |
| PUT | `/api/enrollments/:id` | Auth | Update status enrollment |
| GET | `/api/progress` | Auth | Lihat progress (by courseId) |
| POST | `/api/progress` | Auth | Update progress |
| GET | `/api/admin/users` | Admin | List semua user |
| PUT | `/api/admin/users` | Admin | Ubah role user |
| DELETE | `/api/admin/users/:id` | Admin | Hapus user |
| GET | `/api/admin/analytics` | Admin | Dashboard analytics |
