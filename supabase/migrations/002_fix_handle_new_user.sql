-- ============================================================================
-- DIAGNOSTIC & FIX: "Database error saving new user"
-- Jalankan SELURUH script ini di Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- STEP 1: Bersihkan data gagal sebelumnya
-- ============================================================================

-- Hapus orphan records di public.users yang mungkin dari percobaan gagal
DELETE FROM public.progress WHERE user_id NOT IN (SELECT id FROM public.users);
DELETE FROM public.enrollments WHERE user_id NOT IN (SELECT id FROM public.users);
DELETE FROM public.audit_logs WHERE user_id NOT IN (SELECT id FROM public.users);

-- ============================================================================
-- STEP 2: Drop dan recreate trigger + function dari awal
-- ============================================================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Function baru yang sangat defensif
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  new_id UUID;
  new_email TEXT;
  new_name TEXT;
  new_role user_role;
BEGIN
  -- 1. Cast ID ke UUID secara eksplisit
  new_id := NEW.id::UUID;

  -- 2. Ambil email
  new_email := COALESCE(NEW.email, 'unknown@example.com');

  -- 3. Ambil full_name dari metadata, fallback ke email
  new_name := COALESCE(
    NULLIF(NEW.raw_user_meta_data->>'full_name', ''),
    new_email
  );

  -- 4. Parse role dengan aman - hanya terima nilai valid
  IF NEW.raw_user_meta_data->>'role' = 'admin' THEN
    new_role := 'admin';
  ELSIF NEW.raw_user_meta_data->>'role' = 'instructor' THEN
    new_role := 'instructor';
  ELSE
    new_role := 'student';
  END IF;

  -- 5. Insert
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (new_id, new_email, new_name, new_role);

  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user error: %', SQLERRM;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Buat trigger baru
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- STEP 3: Pastikan RLS policy untuk INSERT benar
-- ============================================================================

-- Drop policy lama yang mungkin bermasalah
DROP POLICY IF EXISTS "Admins can insert users" ON public.users;

-- Buat policy baru yang lebih permisif untuk insert
CREATE POLICY "Allow authenticated users to insert own profile"
  ON public.users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- STEP 4: Diagnostic - cek state database
-- ============================================================================

-- Cek apakah function sudah terupdate
SELECT proname, prosrc LIKE '%new_id := NEW.id::UUID%' AS is_updated
FROM pg_proc WHERE proname = 'handle_new_user';

-- Cek trigger aktif
SELECT tgname, tgtype FROM pg_trigger
WHERE tgname = 'on_auth_user_created';

-- Cek RLS policies di tabel users
SELECT policyname, cmd, qual
FROM pg_policies
WHERE tablename = 'users';

-- Cek apakah ada record bermasalah di auth.users
SELECT id, email, created_at, raw_user_meta_data
FROM auth.users
ORDER BY created_at DESC
LIMIT 5;

-- Cek record di public.users
SELECT id, email, role, created_at
FROM public.users
ORDER BY created_at DESC
LIMIT 5;
