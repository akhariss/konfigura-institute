# Panduan Deploy - Vercel, GitHub CI/CD & Supabase

Panduan lengkap untuk mendeploy Konfigura Institute LMS ke production menggunakan Vercel dengan CI/CD otomatis dari GitHub dan Supabase sebagai database.

---

## Daftar Isi

1. [Persiapan GitHub Repository](#1-persiapan-github-repository)
2. [Setup Supabase Production](#2-setup-supabase-production)
3. [Deploy ke Vercel](#3-deploy-ke-vercel)
4. [Konfigurasi CI/CD Pipeline](#4-konfigurasi-cicd-pipeline)
5. [Branching Strategy](#5-branching-strategy)
6. [Environment Variables Management](#6-environment-variables-management)
7. [Custom Domain](#7-custom-domain)
8. [Monitoring & Logging](#8-monitoring--logging)
9. [Update & Maintenance](#9-update--maintenance)

---

## 1. Persiapan GitHub Repository

### 1.1 Buat Repository Baru

```bash
# Inisialisasi git (jika belum)
git init

# Tambahkan semua file
git add .

# Commit pertama
git commit -m "feat: initial commit - Konfigura Institute LMS"

# Tambahkan remote repository
git remote add origin https://github.com/username-anda/konfigura-institute.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

### 1.2 Pastikan `.gitignore` Sudah Benar

File `.gitignore` harus mengandung:

```
# Dependencies
node_modules/
.pnp
.pnp.js

# Build
.next/
out/

# Environment
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/

# OS
.DS_Store
Thumbs.db

# Testing
coverage/

# Misc
*.log
npm-debug.log*
```

> **PENTING**: Jangan pernah commit file `.env.local` atau kredensial sensitif ke GitHub.

---

## 2. Setup Supabase Production

### 2.1 Buat Proyek Supabase Production

1. Login ke [Supabase Dashboard](https://supabase.com)
2. Klik **"New Project"**
3. Isi:
   - **Name**: `konfigura-institute-prod`
   - **Database Password**: gunakan password yang sangat kuat
   - **Region**: pilih region terdekat dengan target user Anda
4. Catat **Project URL**, **anon key**, dan **service_role key**

### 2.2 Jalankan Migrasi Database

**Opsi A: Via Supabase CLI (Recommended)**

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link ke proyek production
supabase link --project-ref your-prod-project-ref

# Push migrations
supabase db push
```

**Opsi B: Via Supabase Dashboard**

1. Buka **SQL Editor** di proyek production
2. Salin isi file `supabase/migrations/001_initial_schema.sql`
3. Jalankan SQL tersebut

### 2.3 Konfigurasi Auth Production

1. Buka **Authentication > URL Configuration**
2. Set **Site URL**: `https://domain-anda.com` (domain Vercel Anda)
3. Tambahkan **Redirect URLs**:
   - `https://domain-anda.com/api/auth/callback`
   - `https://domain-anda.vercel.app/api/auth/callback` (preview URL)
4. Buka **Authentication > Providers > Email**
5. Aktifkan Email provider dan atur template email sesuai kebutuhan

### 2.4 Konfigurasi RLS (Row Level Security)

RLS sudah dikonfigurasi di file migrasi. Pastikan semua tabel memiliki RLS aktif:

```sql
-- Verifikasi RLS aktif
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

### 2.5 Buat User Admin Pertama

Setelah deploy dan register user pertama, jalankan di SQL Editor:

```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@domain-anda.com';
```

---

## 3. Deploy ke Vercel

### 3.1 Install Vercel CLI (Opsional)

```bash
npm install -g vercel
```

### 3.2 Deploy Via Dashboard (Recommended)

1. Kunjungi [https://vercel.com](https://vercel.com) dan login
2. Klik **"Add New" > "Project"**
3. Pilih **"Import Git Repository"**
4. Pilih repository GitHub Anda: `konfigura-institute`
5. Konfigurasi project:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
   - **Install Command**: `npm install`
   - **Node.js Version**: 20.x
6. Klik **"Environment Variables"** dan tambahkan:

| Key | Value | Environment |
|-----|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | Production |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOi...` | Production |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbGciOi...` | Production |

7. Klik **"Deploy"**
8. Tunggu hingga build selesai (biasanya 2-5 menit)

### 3.3 Deploy Via CLI

```bash
# Login ke Vercel
vercel login

# Deploy ke preview
vercel

# Deploy ke production
vercel --prod
```

### 3.4 Verifikasi

Setelah deploy berhasil:
1. Buka URL yang diberikan Vercel (misal `https://konfigura-institute.vercel.app`)
2. Test halaman landing page
3. Test registrasi dan login
4. Pastikan semua fitur berjalan

---

## 4. Konfigurasi CI/CD Pipeline

### 4.1 Auto Deploy dari GitHub (Sudah Otomatis)

Vercel secara otomatis:
- Deploy ke **production** setiap push ke branch `main`
- Membuat **preview deployment** untuk setiap Pull Request
- Menjalankan `npm run build` sebagai quality gate

### 4.2 Tambah GitHub Actions untuk Testing

Buat file `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    name: Test & Lint
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: https://placeholder.supabase.co
          NEXT_PUBLIC_SUPABASE_ANON_KEY: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder
          SUPABASE_SERVICE_ROLE_KEY: placeholder
```

### 4.3 Tambah Branch Protection Rules

1. Buka GitHub repository > **Settings > Branches**
2. Klik **"Add branch protection rule"**
3. Pattern: `main`
4. Centang:
   - ✅ **Require a pull request before merging**
   - ✅ **Require status checks to pass before merging**
   - ✅ **Require branches to be up to date before merging**
5. Tambahkan required status check: `Test & Lint`
6. Klik **Save**

---

## 5. Branching Strategy

### Model: GitHub Flow (Sederhana)

```
main          ──────────●──────────●────────── (Production deploy)
                       /          /
feature/xxx   ────●───●    ──●───  (Preview deploy per PR)
```

**Aturan:**

1. **`main`** = Production. Selalu dalam kondisi deployable.
2. **`feature/nama-fitur`** = Branch untuk fitur baru.
3. **`fix/nama-bug`** = Branch untuk perbaikan bug.
4. Semua perubahan harus melalui **Pull Request** ke `main`.
5. PR otomatis mendapat preview deployment dari Vercel.
6. Merge hanya jika CI check hijau dan review disetujui.

### Cara Kerja:

```bash
# Buat branch baru
git checkout -b feature/tambah-fitur-x

# Kerjakan perubahan
git add .
git commit -m "feat: tambah fitur X"

# Push ke GitHub
git push origin feature/tambah-fitur-x

# Buat Pull Request di GitHub
# Vercel akan otomatis membuat preview deployment
# Setelah review & CI pass, merge ke main
# Vercel otomatis deploy ke production
```

---

## 6. Environment Variables Management

### 6.1 Di Vercel

Vercel mendukung 3 environment:

| Environment | Kapan Digunakan |
|-------------|-----------------|
| **Production** | Deploy dari branch `main` |
| **Preview** | Deploy dari Pull Request |
| **Development** | `vercel dev` di lokal |

**Cara mengatur via Vercel Dashboard:**
1. Buka project di Vercel Dashboard
2. **Settings > Environment Variables**
3. Tambahkan variabel untuk setiap environment

**Cara mengatur via CLI:**
```bash
# Set untuk production
vercel env add NEXT_PUBLIC_SUPABASE_URL production
# Masukkan value saat diminta

# Set untuk preview
vercel env add NEXT_PUBLIC_SUPABASE_URL preview

# Set untuk development
vercel env add NEXT_PUBLIC_SUPABASE_URL development
```

### 6.2 Di Supabase

Untuk preview deployments yang menggunakan database terpisah:

1. Buat proyek Supabase staging (opsional)
2. Atau gunakan proyek yang sama dengan branch database berbeda:

```bash
# Supabase Branching (fitur Pro plan)
supabase branch create staging
supabase db push --branch staging
```

### 6.3 Secrets di GitHub Actions

Untuk CI/CD, simpan secrets di:
**GitHub > Settings > Secrets and variables > Actions**

| Secret Name | Value |
|-------------|-------|
| `VERCEL_TOKEN` | Token dari Vercel Dashboard |
| `VERCEL_ORG_ID` | Organization ID Vercel |
| `VERCEL_PROJECT_ID` | Project ID Vercel |
| `SUPABASE_ACCESS_TOKEN` | Token dari Supabase Dashboard |

---

## 7. Custom Domain

### 7.1 Tambahkan Domain di Vercel

1. Buka project di Vercel Dashboard
2. **Settings > Domains**
3. Masukkan domain Anda, misal: `lms.konfigura.com`
4. Vercel akan memberikan DNS records yang perlu ditambahkan

### 7.2 Konfigurasi DNS

Tambahkan records berikut di DNS provider Anda:

| Type | Name | Value |
|------|------|-------|
| `A` | `@` | `76.76.21.21` |
| `CNAME` | `www` | `cname.vercel-dns.com` |

> Jika menggunakan subdomain (misal `lms.domain.com`), tambahkan:
> | `CNAME` | `lms` | `cname.vercel-dns.com` |

### 7.3 Update Supabase Auth URLs

Setelah custom domain aktif, update di Supabase Dashboard:
1. **Authentication > URL Configuration**
2. **Site URL**: `https://lms.konfigura.com`
3. **Redirect URLs**: `https://lms.konfigura.com/api/auth/callback`

---

## 8. Monitoring & Logging

### 8.1 Vercel Analytics

1. Buka project di Vercel Dashboard
2. Klik tab **"Analytics"**
3. Enable Vercel Analytics (gratis untuk hobby plan)

### 8.2 Vercel Logs

- **Deployment Logs**: lihat build output dan error saat deploy
- **Runtime Logs**: lihat log server-side saat aplikasi berjalan
- Akses via **Deployments > [pilih deployment] > Logs**

### 8.3 Supabase Monitoring

1. Buka **Supabase Dashboard > Observability**
2. Pantau:
   - **Database Health**: CPU, memory, connections
   - **API Logs**: request yang masuk ke Supabase
   - **Auth Logs**: login, register, error auth

### 8.4 Error Monitoring (Opsional)

Tambahkan Sentry untuk error tracking:

```bash
npm install @sentry/nextjs
```

Konfigurasi di `sentry.client.config.ts` dan `sentry.server.config.ts`.

---

## 9. Update & Maintenance

### 9.1 Update Dependencies

```bash
# Cek package yang outdated
npm outdated

# Update semua dependencies
npm update

# Untuk update mayor, gunakan interactive update
npx npm-check-updates -i

# Setelah update, jalankan build dan test
npm run build
npm test
```

### 9.2 Supabase Database Migration Baru

Saat perlu mengubah skema database:

```bash
# Buat file migrasi baru
supabase migration new nama_perubahan

# Edit file SQL yang dihasilkan di supabase/migrations/

# Test di lokal (jika pakai Supabase local)
supabase db reset

# Push ke production
supabase db push

# Commit dan push ke GitHub
git add supabase/migrations/
git commit -m "db: tambah kolom X di tabel courses"
git push origin main
```

### 9.3 Rollback Deployment

Jika ada masalah di production:

**Via Vercel Dashboard:**
1. Buka **Deployments**
2. Klik **"..."** pada deployment sebelumnya yang stabil
3. Pilih **"Promote to Production"**

**Via CLI:**
```bash
vercel ls  # lihat daftar deployment
vercel promote <deployment-url>
```

### 9.4 Backup Database

Supabase otomatis melakukan backup harian. Untuk backup manual:

```bash
# Via Supabase CLI
supabase db dump -f backup.sql

# Atau via pg_dump
pg_dump -h db.xxxxx.supabase.co -U postgres -d postgres > backup.sql
```

---

## Checklist Deploy Production

Sebelum deploy ke production, pastikan:

- [ ] Repository sudah di-push ke GitHub
- [ ] Proyek Supabase production sudah dibuat
- [ ] Migrasi database sudah dijalankan di production
- [ ] Environment variables sudah diatur di Vercel
- [ ] Auth URLs sudah dikonfigurasi di Supabase
- [ ] Build berhasil tanpa error (`npm run build`)
- [ ] Test berhasil (`npm test`)
- [ ] Admin user pertama sudah dibuat
- [ ] Custom domain sudah dikonfigurasi (opsional)
- [ ] Branch protection rules sudah aktif
- [ ] Monitoring sudah diaktifkan
