# Panduan Setup - Konfigura Institute LMS

Panduan lengkap untuk menjalankan proyek Konfigura Institute LMS di lingkungan lokal.

---

## Prasyarat

Sebelum memulai, pastikan Anda sudah menginstal:

| Software | Versi Minimum | Cek Versi |
|----------|---------------|-----------|
| **Node.js** | 20.x | `node --version` |
| **npm** | 10.x | `npm --version` |
| **Git** | 2.x | `git --version` |

---

## 1. Clone Repository

```bash
git clone https://github.com/username-anda/konfigura-institute.git
cd konfigura-institute
```

---

## 2. Install Dependencies

```bash
npm install
```

Ini akan menginstal semua dependensi yang diperlukan termasuk Next.js, Supabase, shadcn/ui, Recharts, dan Zod.

---

## 3. Setup Supabase (Database & Auth)

### 3.1 Buat Proyek Supabase

1. Kunjungi [https://supabase.com](https://supabase.com) dan login/daftar
2. Klik **"New Project"**
3. Isi detail proyek:
   - **Name**: `konfigura-institute`
   - **Database Password**: buat password yang kuat (catat!)
   - **Region**: pilih yang terdekat (misal `Southeast Asia (Singapore)`)
4. Klik **"Create new project"** dan tunggu hingga aktif (sekitar 2 menit)

### 3.2 Dapatkan Kredensial

Setelah proyek aktif, buka **Settings > API** dan catat:

- **Project URL** — contoh: `https://xxxxx.supabase.co`
- **anon public key** — JWT key yang dimulai dengan `eyJ...`
- **service_role key** — JWT key untuk admin access (jangan expose di client!)

### 3.3 Jalankan Migrasi Database

#### Opsi A: Menggunakan Supabase Dashboard (Manual)

1. Buka **SQL Editor** di Supabase Dashboard
2. Salin seluruh isi file `supabase/migrations/001_initial_schema.sql`
3. Paste ke SQL Editor dan klik **"Run"**
4. Tunggu hingga semua tabel dan kebijakan RLS berhasil dibuat

#### Opsi B: Menggunakan Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Link ke proyek Anda (masukkan Project Reference ID dari Dashboard)
supabase link --project-ref your-project-ref

# Jalankan migrasi
supabase db push
```

### 3.4 Verifikasi Database

Pastikan tabel-tabel berikut sudah terbuat di **Table Editor**:

- `users` — data pengguna
- `courses` — daftar kursus
- `modules` — modul per kursus
- `lessons` — pelajaran per modul
- `enrollments` — pendaftaran kursus
- `progress` — progress belajar
- `feature_flags` — fitur toggle
- `audit_logs` — log aktivitas

### 3.5 Konfigurasi Auth

1. Buka **Authentication > Providers** di Dashboard
2. Pastikan **Email** provider aktif
3. Atur **Site URL** ke `http://localhost:3000` (development) atau URL production Anda
4. Tambahkan `http://localhost:3000/api/auth/callback` ke **Redirect URLs**

---

## 4. Konfigurasi Environment Variables

Buat file `.env.local` di root proyek:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.xxxxx
```

> **PENTING**: Gunakan `.env.local` untuk development lokal. File `.env` hanya berisi placeholder untuk build.

### Penjelasan Variabel:

| Variabel | Deskripsi |
|----------|-----------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL proyek Supabase Anda |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key (aman untuk client-side) |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (hanya untuk server-side, JANGAN expose ke client) |

---

## 5. Jalankan Development Server

```bash
npm run dev
```

Aplikasi akan berjalan di **http://localhost:3000**.

---

## 6. Buat Admin Pertama

Setelah registrasi melalui halaman `/register`, user pertama akan memiliki role `student`. Untuk mengubahnya menjadi admin:

### Cara 1: Via Supabase Dashboard
1. Buka **Table Editor > users**
2. Cari user yang baru didaftarkan
3. Ubah kolom `role` menjadi `admin`
4. Klik **Save**

### Cara 2: Via SQL Editor
```sql
UPDATE users SET role = 'admin' WHERE email = 'email-anda@example.com';
```

---

## 7. Struktur Proyek

```
konfigura-institute/
├── src/
│   ├── app/
│   │   ├── (auth)/              # Halaman autentikasi (login, register, forgot-password)
│   │   ├── (dashboard)/
│   │   │   ├── admin/           # Dashboard, kursus, users untuk admin
│   │   │   └── student/         # Kursus & progress untuk student
│   │   ├── api/                 # API routes (REST endpoints)
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   ├── layout/              # Komponen layout (sidebar, topnav, shell)
│   │   ├── shared/              # Komponen reusable (stats-card, progress-bar, dll)
│   │   └── ui/                  # Komponen shadcn/ui
│   ├── lib/
│   │   ├── auth/                # Auth guards (withAuth, withAdmin, withRole)
│   │   ├── supabase/            # Supabase client (browser & server)
│   │   └── validations/         # Zod validation schemas
│   ├── services/                # Business logic services (CRUD)
│   ├── types/                   # TypeScript type definitions
│   ├── utils/                   # Utility functions
│   └── proxy.ts                 # Next.js 16 proxy (middleware)
├── supabase/
│   └── migrations/              # SQL migration files
├── docs/                        # Dokumentasi
├── .env                         # Placeholder env (untuk build)
├── .env.local                   # Environment variables lokal (JANGAN commit)
├── package.json
└── tsconfig.json
```

---

## 8. Script yang Tersedia

| Command | Deskripsi |
|---------|-----------|
| `npm run dev` | Menjalankan development server (hot reload) |
| `npm run build` | Build untuk production |
| `npm start` | Menjalankan production server |
| `npm run lint` | Menjalankan ESLint |
| `npm test` | Menjalankan unit test (Vitest) |
| `npm run test:watch` | Menjalankan test dalam mode watch |
| `npm run test:coverage` | Menjalankan test dengan coverage report |
| `npm run test:e2e` | Menjalankan end-to-end test (Playwright) |

---

## 9. Role Pengguna

| Role | Akses |
|------|-------|
| `student` | Melihat kursus, mendaftar, belajar, tracking progress |
| `instructor` | Semua akses student + membuat/edit kursus, modul, pelajaran |
| `admin` | Semua akses + manajemen pengguna, analytics, hapus kursus |

---

## Troubleshooting

### Error: "Invalid supabaseUrl"
- Pastikan `.env.local` berisi URL Supabase yang valid (bukan placeholder)
- Restart development server setelah mengubah `.env.local`

### Error: "Module not found"
- Jalankan `npm install` ulang
- Hapus folder `.next` dan jalankan `npm run dev` kembali

### Halaman tidak bisa diakses setelah login
- Pastikan migrasi database sudah dijalankan
- Cek role user di tabel `users` (harus `admin` untuk akses dashboard admin)
- Cek Supabase Auth settings (Site URL dan Redirect URLs)

### Email verifikasi tidak terkirim
- Cek **Authentication > Email Templates** di Supabase Dashboard
- Untuk development, Anda bisa menonaktifkan verifikasi email di **Authentication > Settings**

### CORS Error
- Tambahkan `http://localhost:3000` ke **CORS** settings di Supabase Dashboard (**Settings > API**)
