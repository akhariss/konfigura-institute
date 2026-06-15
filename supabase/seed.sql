-- ============================================================================
-- Konfigura Institute LMS - Seed Data
-- ============================================================================
-- JALANKAN FILE INI SETELAH MIGRATION 001 SELESAI
-- File ini berisi data testing: user admin + sample courses/modules/lessons
--
-- CARA PAKAI:
-- 1. Register akun via halaman /register (email: admin@konfigura.com)
-- 2. Catat user ID dari tabel auth.users di Supabase Dashboard
-- 3. Ganti 'YOUR_ADMIN_USER_ID' di bawah dengan UUID user tersebut
-- 4. Jalankan SQL ini di Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- STEP 1: Set role admin untuk user yang sudah didaftarkan
-- Ganti email di bawah dengan email yang Anda gunakan saat register
-- ============================================================================

UPDATE public.users SET role = 'admin' WHERE email = 'admin@konfigura.com';

-- ============================================================================
-- STEP 2: Insert instructor & student tambahan (via auth.users tidak bisa
-- langsung dari SQL, jadi kita buat user dummy yang sudah ada di auth)
--
-- CATATAN: User tambahan harus register via halaman /register dulu,
-- lalu ubah role mereka di sini.
-- ============================================================================

-- Contoh (uncomment dan ganti setelah register):
-- UPDATE public.users SET role = 'instructor' WHERE email = 'instructor@konfigura.com';
-- UPDATE public.users SET role = 'student' WHERE email = 'student@konfigura.com';

-- ============================================================================
-- STEP 3: Sample Courses
-- Ganti 'YOUR_ADMIN_USER_ID' dengan UUID admin dari tabel users
-- Cari UUID-nya di Supabase Dashboard > Table Editor > users
-- ============================================================================

-- Cara mendapatkan admin user ID:
-- SELECT id, email, role FROM public.users WHERE role = 'admin';

-- Gunakan query di atas dulu, lalu copy UUID-nya dan ganti di bawah ini:

DO $$
DECLARE
  admin_id UUID;
  course1_id UUID;
  course2_id UUID;
  course3_id UUID;
  mod1_id UUID;
  mod2_id UUID;
  mod3_id UUID;
  mod4_id UUID;
BEGIN
  -- Ambil admin user ID
  SELECT id INTO admin_id FROM public.users WHERE role = 'admin' LIMIT 1;

  IF admin_id IS NULL THEN
    RAISE EXCEPTION 'Tidak ada user admin! Register dulu lalu set role = admin.';
  END IF;

  -- ========================================================================
  -- Insert Sample Courses
  -- ========================================================================

  INSERT INTO public.courses (title, description, slug, status, created_by)
  VALUES (
    'Dasar-Dasar Pemrograman Web',
    'Pelajari dasar-dasar pemrograman web mulai dari HTML, CSS, dan JavaScript. Kursus ini cocok untuk pemula yang ingin memulai karir di bidang web development.',
    'dasar-pemrograman-web',
    'published',
    admin_id
  ) RETURNING id INTO course1_id;

  INSERT INTO public.courses (title, description, slug, status, created_by)
  VALUES (
    'React & Next.js Modern',
    'Kuasai React dan Next.js untuk membangun aplikasi web modern. Pelajari hooks, state management, server components, dan best practices.',
    'react-nextjs-modern',
    'published',
    admin_id
  ) RETURNING id INTO course2_id;

  INSERT INTO public.courses (title, description, slug, status, created_by)
  VALUES (
    'Database Design dengan PostgreSQL',
    'Pelajari cara merancang database yang efisien menggunakan PostgreSQL. Topik meliputi normalisasi, indexing, query optimization, dan best practices.',
    'database-design-postgresql',
    'draft',
    admin_id
  ) RETURNING id INTO course3_id;

  -- ========================================================================
  -- Insert Modules untuk Course 1: Dasar Pemrograman Web
  -- ========================================================================

  INSERT INTO public.modules (course_id, title, description, order_index, status)
  VALUES (course1_id, 'HTML Fundamental', 'Pelajari struktur dasar HTML, elemen, atribut, dan semantic markup.', 0, 'published')
  RETURNING id INTO mod1_id;

  INSERT INTO public.modules (course_id, title, description, order_index, status)
  VALUES (course1_id, 'CSS & Styling', 'Pelajari CSS untuk mempercantik tampilan web: selector, box model, flexbox, dan grid.', 1, 'published')
  RETURNING id INTO mod2_id;

  -- ========================================================================
  -- Insert Lessons untuk Module 1: HTML Fundamental
  -- ========================================================================

  INSERT INTO public.lessons (module_id, title, content, content_type, order_index, duration_minutes, status)
  VALUES
    (mod1_id, 'Pengenalan HTML',
     '<h2>Apa itu HTML?</h2><p>HTML (HyperText Markup Language) adalah bahasa markup standar untuk membuat halaman web. HTML mendeskripsikan struktur halaman web menggunakan elemen-elemen markup.</p><h3>Contoh Dasar</h3><pre><code>&lt;!DOCTYPE html&gt;\n&lt;html&gt;\n  &lt;head&gt;\n    &lt;title&gt;Halaman Pertama Saya&lt;/title&gt;\n  &lt;/head&gt;\n  &lt;body&gt;\n    &lt;h1&gt;Hello World!&lt;/h1&gt;\n    &lt;p&gt;Ini adalah paragraf pertama saya.&lt;/p&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</code></pre><p>Setiap halaman web yang Anda lihat dibuat menggunakan HTML sebagai fondasinya.</p>',
     'text', 0, 15, 'published'),
    (mod1_id, 'Elemen dan Tag HTML',
     '<h2>Elemen dan Tag</h2><p>Elemen HTML didefinisikan oleh tag pembuka dan tag penutup. Konten berada di antara kedua tag tersebut.</p><h3>Tag Umum</h3><ul><li><code>&lt;h1&gt;</code> sampai <code>&lt;h6&gt;</code> - Heading</li><li><code>&lt;p&gt;</code> - Paragraf</li><li><code>&lt;a&gt;</code> - Link</li><li><code>&lt;img&gt;</code> - Gambar</li><li><code>&lt;ul&gt;</code>, <code>&lt;ol&gt;</code>, <code>&lt;li&gt;</code> - List</li><li><code>&lt;div&gt;</code> - Container</li></ul>',
     'text', 1, 20, 'published'),
    (mod1_id, 'Form HTML',
     '<h2>Membuat Form</h2><p>Form digunakan untuk mengumpulkan input dari pengguna. Elemen <code>&lt;form&gt;</code> adalah container untuk berbagai jenis input.</p><h3>Jenis Input</h3><pre><code>&lt;form&gt;\n  &lt;input type="text" placeholder="Nama"&gt;\n  &lt;input type="email" placeholder="Email"&gt;\n  &lt;input type="password" placeholder="Password"&gt;\n  &lt;textarea&gt;&lt;/textarea&gt;\n  &lt;button type="submit"&gt;Kirim&lt;/button&gt;\n&lt;/form&gt;</code></pre>',
     'text', 2, 25, 'published');

  -- ========================================================================
  -- Insert Lessons untuk Module 2: CSS & Styling
  -- ========================================================================

  INSERT INTO public.lessons (module_id, title, content, content_type, order_index, duration_minutes, status)
  VALUES
    (mod2_id, 'Pengenalan CSS',
     '<h2>Apa itu CSS?</h2><p>CSS (Cascading Style Sheets) digunakan untuk mengatur tampilan elemen HTML. Dengan CSS, Anda bisa mengubah warna, font, layout, dan banyak lagi.</p><h3>Cara Menulis CSS</h3><pre><code>/* Selector */\nh1 {\n  color: blue;\n  font-size: 24px;\n  margin-bottom: 16px;\n}\n\n.class-name {\n  background-color: #f0f0f0;\n  padding: 20px;\n  border-radius: 8px;\n}</code></pre>',
     'text', 0, 15, 'published'),
    (mod2_id, 'Flexbox Layout',
     '<h2>Flexbox</h2><p>Flexbox adalah layout model CSS yang memudahkan pengaturan posisi dan ukuran elemen dalam container.</p><h3>Properti Utama</h3><pre><code>.container {\n  display: flex;\n  justify-content: center;  /* horizontal */\n  align-items: center;       /* vertical */\n  gap: 16px;                 /* jarak antar item */\n}\n\n.item {\n  flex: 1;  /* bagi rata */\n}</code></pre>',
     'text', 1, 30, 'published'),
    (mod2_id, 'CSS Grid',
     '<h2>CSS Grid</h2><p>CSS Grid adalah sistem layout 2 dimensi yang powerful untuk membuat layout kompleks.</p><pre><code>.grid-container {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}\n\n.grid-item {\n  padding: 20px;\n  background: white;\n  border-radius: 8px;\n}</code></pre>',
     'text', 2, 25, 'published');

  -- ========================================================================
  -- Insert Modules untuk Course 2: React & Next.js
  -- ========================================================================

  INSERT INTO public.modules (course_id, title, description, order_index, status)
  VALUES (course2_id, 'React Fundamental', 'Pelajari komponen, props, state, dan hooks di React.', 0, 'published')
  RETURNING id INTO mod3_id;

  INSERT INTO public.modules (course_id, title, description, order_index, status)
  VALUES (course2_id, 'Next.js App Router', 'Pelajari App Router, Server Components, dan data fetching di Next.js.', 1, 'published')
  RETURNING id INTO mod4_id;

  -- ========================================================================
  -- Insert Lessons untuk Module 3: React Fundamental
  -- ========================================================================

  INSERT INTO public.lessons (module_id, title, content, content_type, order_index, duration_minutes, status)
  VALUES
    (mod3_id, 'Komponen React',
     '<h2>Komponen React</h2><p>React menggunakan komponen sebagai building block utama. Setiap komponen adalah fungsi JavaScript yang mengembalikan JSX.</p><pre><code>function Greeting({ name }) {\n  return (\n    &lt;div&gt;\n      &lt;h1&gt;Halo, {name}!&lt;/h1&gt;\n      &lt;p&gt;Selamat datang di React.&lt;/p&gt;\n    &lt;/div&gt;\n  );\n}</code></pre>',
     'text', 0, 20, 'published'),
    (mod3_id, 'Hooks: useState & useEffect',
     '<h2>React Hooks</h2><p>Hooks memungkinkan penggunaan state dan lifecycle di function component.</p><pre><code>import { useState, useEffect } from ''react'';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n\n  useEffect(() => {\n    document.title = `Count: ${count}`;\n  }, [count]);\n\n  return (\n    &lt;button onClick={() => setCount(count + 1)}&gt;\n      Count: {count}\n    &lt;/button&gt;\n  );\n}</code></pre>',
     'text', 1, 30, 'published'),
    (mod3_id, 'Quiz: React Fundamental',
     '<h2>Quiz React</h2><p>Jawab pertanyaan berikut untuk menguji pemahaman Anda tentang React.</p><ol><li>Apa perbedaan antara props dan state?</li><li>Kapan menggunakan useEffect?</li><li>Jelaskan konsep Virtual DOM.</li><li>Apa itu JSX?</li></ol>',
     'quiz', 2, 15, 'published');

  -- ========================================================================
  -- Insert Lessons untuk Module 4: Next.js App Router
  -- ========================================================================

  INSERT INTO public.lessons (module_id, title, content, content_type, order_index, duration_minutes, status)
  VALUES
    (mod4_id, 'App Router Overview',
     '<h2>Next.js App Router</h2><p>App Router adalah paradigma routing baru di Next.js 13+ yang menggunakan React Server Components secara default.</p><h3>Struktur File</h3><pre><code>app/\n├── layout.tsx      # Root layout\n├── page.tsx        # Halaman utama (/)\n├── about/\n│   └── page.tsx    # /about\n└── blog/\n    ├── page.tsx    # /blog\n    └── [id]/\n        └── page.tsx # /blog/:id</code></pre>',
     'text', 0, 20, 'published'),
    (mod4_id, 'Server vs Client Components',
     '<h2>Server vs Client Components</h2><p>Di App Router, semua komponen adalah Server Component secara default. Tambahkan "use client" untuk membuat Client Component.</p><h3>Server Component</h3><pre><code>// Bisa fetch data langsung\nexport default async function Page() {\n  const data = await fetchData();\n  return &lt;DataView data={data} /&gt;;\n}</code></pre><h3>Client Component</h3><pre><code>"use client";\nimport { useState } from "react";\nexport function Counter() {\n  const [count, setCount] = useState(0);\n  return &lt;button onClick={() => setCount(c => c+1)}&gt;{count}&lt;/button&gt;;\n}</code></pre>',
     'text', 1, 25, 'published'),
    (mod4_id, 'Tugas: Buat Aplikasi Mini',
     '<h2>Tugas Akhir</h2><p>Buatlah aplikasi todo list sederhana menggunakan Next.js App Router dengan fitur:</p><ol><li>Daftar todo (Server Component)</li><li>Form tambah todo (Client Component)</li><li>Tandai selesai (Client Component)</li><li>Routing dinamis untuk detail todo</li></ol><p>Kumpulkan source code dalam bentuk ZIP.</p>',
     'assignment', 2, 60, 'published');

  RAISE NOTICE 'Seed data berhasil dimasukkan!';
  RAISE NOTICE 'Courses: 3 (2 published, 1 draft)';
  RAISE NOTICE 'Modules: 4';
  RAISE NOTICE 'Lessons: 11';
END $$;
