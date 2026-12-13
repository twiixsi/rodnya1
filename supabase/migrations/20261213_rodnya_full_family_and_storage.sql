-- ====================================================================
-- Цифровая экосистема «Родныя» — Полная схема БД, Семейный доступ, RLS и Storage
-- ====================================================================

-- 1. ПРИВАТНАЯ СХЕМА ДЛЯ SECURITY DEFINER ХЕЛПЕРОВ (не экспонируется в Data API)
CREATE SCHEMA IF NOT EXISTS app_private;
REVOKE ALL ON SCHEMA app_private FROM PUBLIC;
GRANT USAGE ON SCHEMA app_private TO authenticated, anon;

-- 2. ТАБЛИЦЫ СЕМЕЙНОГО ДОСТУПА
CREATE TABLE IF NOT EXISTS public.families (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL DEFAULT 'Моя семья',
    owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.family_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    relation TEXT NOT NULL DEFAULT 'owner' CHECK (relation IN ('owner', 'mother', 'father', 'grandmother', 'grandfather', 'guardian')),
    display_name TEXT NOT NULL,
    phone TEXT,
    can_calendar BOOLEAN NOT NULL DEFAULT TRUE,
    can_tasks BOOLEAN NOT NULL DEFAULT TRUE,
    can_documents BOOLEAN NOT NULL DEFAULT FALSE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (family_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.family_invites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    invited_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    invite_code TEXT NOT NULL UNIQUE,
    invitee_name TEXT NOT NULL,
    relation TEXT NOT NULL DEFAULT 'father' CHECK (relation IN ('father', 'grandmother', 'grandfather', 'guardian')),
    phone TEXT,
    can_calendar BOOLEAN NOT NULL DEFAULT TRUE,
    can_tasks BOOLEAN NOT NULL DEFAULT TRUE,
    can_documents BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'invited' CHECK (status IN ('invited', 'connected', 'revoked')),
    accepted_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    accepted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. ОБЩИЕ ЗАДАЧИ СЕМЬИ, НАГРАДЫ, ПРИЁМЫ ВРАЧЕЙ, ПРИВИВКИ
CREATE TABLE IF NOT EXISTS public.family_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES public.families(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    assignee TEXT NOT NULL DEFAULT 'Мама',
    due_date DATE,
    category TEXT NOT NULL DEFAULT 'household' CHECK (category IN ('household', 'doctors', 'kids', 'shopping')),
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.redeemed_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    family_id UUID REFERENCES public.families(id) ON DELETE SET NULL,
    reward_id TEXT NOT NULL,
    partner_name TEXT NOT NULL,
    discount_label TEXT NOT NULL,
    title TEXT NOT NULL,
    cost_hearts INT NOT NULL DEFAULT 0,
    promo_code TEXT NOT NULL,
    redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.doctor_appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    family_id UUID REFERENCES public.families(id) ON DELETE CASCADE,
    specialist_id TEXT,
    doctor_name TEXT NOT NULL,
    specialty_label TEXT NOT NULL,
    institution_name TEXT NOT NULL,
    child_name TEXT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'in_person' CHECK (type IN ('online', 'in_person')),
    notes TEXT,
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.user_vaccines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    family_id UUID REFERENCES public.families(id) ON DELETE CASCADE,
    vaccine_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('completed', 'scheduled', 'overdue', 'future')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, vaccine_id)
);

-- 4. РАСШИРЕНИЕ СУЩЕСТВУЮЩИХ ТАБЛИЦ
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS active_family_id UUID REFERENCES public.families(id) ON DELETE SET NULL;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS onboarding_profile JSONB;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hearts_balance INT NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS tree_care_count INT NOT NULL DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS hospital_bag_packed BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.children ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES public.families(id) ON DELETE CASCADE;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS height_cm INT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS weight_kg NUMERIC(5, 2);
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS blood_type TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS allergies TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS clinic_name TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS pediatrician_name TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS kindergarten_name TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS kindergarten_queue_number TEXT;
ALTER TABLE public.children ADD COLUMN IF NOT EXISTS hobbies JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.user_events ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES public.families(id) ON DELETE CASCADE;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES public.families(id) ON DELETE CASCADE;
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS storage_path TEXT;
ALTER TABLE public.family_members ADD COLUMN IF NOT EXISTS family_id UUID REFERENCES public.families(id) ON DELETE CASCADE;

-- 5. ИНДЕКСЫ ДЛЯ БЫСТРЫХ RLS-ЗАПРОСОВ И ВНЕШНИХ КЛЮЧЕЙ
CREATE INDEX IF NOT EXISTS idx_families_owner_id ON public.families(owner_id);
CREATE INDEX IF NOT EXISTS idx_family_memberships_user_id ON public.family_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_family_memberships_family_id ON public.family_memberships(family_id);
CREATE INDEX IF NOT EXISTS idx_family_invites_family_id ON public.family_invites(family_id);
CREATE INDEX IF NOT EXISTS idx_family_invites_code ON public.family_invites(invite_code);
CREATE INDEX IF NOT EXISTS idx_family_tasks_family_id ON public.family_tasks(family_id);
CREATE INDEX IF NOT EXISTS idx_children_user_id ON public.children(user_id);
CREATE INDEX IF NOT EXISTS idx_children_family_id ON public.children(family_id);
CREATE INDEX IF NOT EXISTS idx_user_events_user_id ON public.user_events(user_id);
CREATE INDEX IF NOT EXISTS idx_user_events_family_id ON public.user_events(family_id);
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON public.documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_family_id ON public.documents(family_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_doctor_appointments_family_id ON public.doctor_appointments(family_id);
CREATE INDEX IF NOT EXISTS idx_redeemed_rewards_user_id ON public.redeemed_rewards(user_id);

-- 6. ХЕЛПЕРЫ В ПРИВАТНОЙ СХЕМЕ ДЛЯ RLS (без рекурсии)
CREATE OR REPLACE FUNCTION app_private.can_access_family(p_family_id UUID, p_perm TEXT DEFAULT 'any')
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    p_family_id IS NOT NULL
    AND (SELECT auth.uid()) IS NOT NULL
    AND (
      EXISTS (
        SELECT 1 FROM public.families f
        WHERE f.id = p_family_id AND f.owner_id = (SELECT auth.uid())
      )
      OR EXISTS (
        SELECT 1 FROM public.family_memberships fm
        WHERE fm.family_id = p_family_id
          AND fm.user_id = (SELECT auth.uid())
          AND (
            p_perm = 'any'
            OR (p_perm = 'calendar' AND fm.can_calendar = TRUE)
            OR (p_perm = 'tasks' AND fm.can_tasks = TRUE)
            OR (p_perm = 'documents' AND fm.can_documents = TRUE)
          )
      )
    );
$$;

CREATE OR REPLACE FUNCTION app_private.is_staff_role(p_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid())
      AND p.role = ANY(p_roles)
  );
$$;

REVOKE ALL ON FUNCTION app_private.can_access_family(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_private.can_access_family(UUID, TEXT) TO authenticated;
REVOKE ALL ON FUNCTION app_private.is_staff_role(TEXT[]) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION app_private.is_staff_role(TEXT[]) TO authenticated;

-- 7. ТРИГГЕР АВТО-СОЗДАНИЯ ПРОФИЛЯ И СЕМЬИ ПРИ РЕГИСТРАЦИИ В AUTH.USERS
CREATE OR REPLACE FUNCTION app_private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_full_name TEXT;
  v_region TEXT;
  v_family_id UUID;
BEGIN
  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''),
    split_part(COALESCE(NEW.email, 'Пользователь'), '@', 1)
  );
  v_region := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'region'), ''), 'г. Минск');

  INSERT INTO public.profiles (id, email, full_name, role, region)
  VALUES (NEW.id, COALESCE(NEW.email, NEW.id::text || '@rodnya.local'), v_full_name, 'user', v_region)
  ON CONFLICT (id) DO NOTHING;

  -- Создаём личное семейное пространство по умолчанию
  INSERT INTO public.families (name, owner_id)
  VALUES ('Семья ' || split_part(v_full_name, ' ', 1), NEW.id)
  RETURNING id INTO v_family_id;

  INSERT INTO public.family_memberships (family_id, user_id, relation, display_name, can_calendar, can_tasks, can_documents)
  VALUES (v_family_id, NEW.id, 'owner', v_full_name, TRUE, TRUE, TRUE)
  ON CONFLICT (family_id, user_id) DO NOTHING;

  UPDATE public.profiles
  SET active_family_id = v_family_id
  WHERE id = NEW.id AND active_family_id IS NULL;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION app_private.handle_new_user();

-- 8. RPC-ФУНКЦИИ ДЛЯ ПРИГЛАШЕНИЙ В СЕМЬЮ
-- Предпросмотр кода приглашения на странице регистрации (без раскрытия персональных данных)
CREATE OR REPLACE FUNCTION public.preview_family_invite(p_invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_code TEXT := UPPER(TRIM(COALESCE(p_invite_code, '')));
  v_inv RECORD;
BEGIN
  IF v_code = '' THEN
    RETURN jsonb_build_object('valid', FALSE);
  END IF;

  SELECT fi.invitee_name, fi.relation, fi.can_calendar, fi.can_tasks, fi.can_documents, fi.status, f.name AS family_name
  INTO v_inv
  FROM public.family_invites fi
  JOIN public.families f ON f.id = fi.family_id
  WHERE fi.invite_code = v_code
  LIMIT 1;

  IF NOT FOUND OR v_inv.status <> 'invited' THEN
    RETURN jsonb_build_object('valid', FALSE);
  END IF;

  RETURN jsonb_build_object(
    'valid', TRUE,
    'family_name', v_inv.family_name,
    'invitee_name', v_inv.invitee_name,
    'relation', v_inv.relation,
    'permissions', jsonb_build_object(
      'calendar', v_inv.can_calendar,
      'tasks', v_inv.can_tasks,
      'documents', v_inv.can_documents
    )
  );
END;
$$;

REVOKE ALL ON FUNCTION public.preview_family_invite(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.preview_family_invite(TEXT) TO authenticated;

-- Принятие приглашения авторизованным пользователем
CREATE OR REPLACE FUNCTION public.accept_family_invite(p_invite_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_code TEXT := UPPER(TRIM(COALESCE(p_invite_code, '')));
  v_inv RECORD;
  v_user_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Необходима авторизация');
  END IF;

  IF v_code = '' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Введите код приглашения');
  END IF;

  SELECT fi.*, f.name AS family_name
  INTO v_inv
  FROM public.family_invites fi
  JOIN public.families f ON f.id = fi.family_id
  WHERE fi.invite_code = v_code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Код приглашения не найден');
  END IF;

  IF v_inv.status = 'revoked' THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Приглашение было отозвано');
  END IF;

  IF v_inv.status = 'connected' AND v_inv.accepted_by IS DISTINCT FROM v_uid THEN
    RETURN jsonb_build_object('ok', FALSE, 'message', 'Этот код уже использован другим участником');
  END IF;

  SELECT full_name INTO v_user_name FROM public.profiles WHERE id = v_uid;

  INSERT INTO public.family_memberships (
    family_id, user_id, relation, display_name, phone, can_calendar, can_tasks, can_documents
  )
  VALUES (
    v_inv.family_id,
    v_uid,
    v_inv.relation,
    COALESCE(v_user_name, v_inv.invitee_name),
    v_inv.phone,
    v_inv.can_calendar,
    v_inv.can_tasks,
    v_inv.can_documents
  )
  ON CONFLICT (family_id, user_id) DO UPDATE
  SET relation = EXCLUDED.relation,
      can_calendar = EXCLUDED.can_calendar,
      can_tasks = EXCLUDED.can_tasks,
      can_documents = EXCLUDED.can_documents;

  UPDATE public.family_invites
  SET status = 'connected',
      accepted_by = v_uid,
      accepted_at = NOW()
  WHERE id = v_inv.id;

  UPDATE public.profiles
  SET active_family_id = v_inv.family_id,
      updated_at = NOW()
  WHERE id = v_uid;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'family_id', v_inv.family_id,
    'family_name', v_inv.family_name,
    'relation', v_inv.relation
  );
END;
$$;

REVOKE ALL ON FUNCTION public.accept_family_invite(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.accept_family_invite(TEXT) TO authenticated;

-- Обеспечить наличие семьи у текущего пользователя (если аккаунт создан до миграции)
CREATE OR REPLACE FUNCTION public.ensure_user_family()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_family_id UUID;
  v_full_name TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT active_family_id, full_name INTO v_family_id, v_full_name
  FROM public.profiles WHERE id = v_uid;

  IF v_family_id IS NOT NULL THEN
    RETURN v_family_id;
  END IF;

  SELECT family_id INTO v_family_id
  FROM public.family_memberships WHERE user_id = v_uid LIMIT 1;

  IF v_family_id IS NULL THEN
    INSERT INTO public.families (name, owner_id)
    VALUES ('Семья ' || COALESCE(split_part(v_full_name, ' ', 1), 'Родныя'), v_uid)
    RETURNING id INTO v_family_id;

    INSERT INTO public.family_memberships (family_id, user_id, relation, display_name, can_calendar, can_tasks, can_documents)
    VALUES (v_family_id, v_uid, 'owner', COALESCE(v_full_name, 'Владелец'), TRUE, TRUE, TRUE)
    ON CONFLICT (family_id, user_id) DO NOTHING;
  END IF;

  UPDATE public.profiles SET active_family_id = v_family_id WHERE id = v_uid;
  RETURN v_family_id;
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_user_family() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_user_family() TO authenticated;

-- 9. ВКЛЮЧЕНИЕ RLS НА ВСЕХ ТАБЛИЦАХ PUBLIC И СТРОГИЕ ПОЛИТИКИ
ALTER TABLE public.families ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.family_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.redeemed_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_vaccines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "Пользователь управляет своим профилем" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = id OR app_private.is_staff_role(ARRAY['admin']));
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = id)
  WITH CHECK ((SELECT auth.uid()) = id);

-- Families
CREATE POLICY "families_select_member" ON public.families FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()) OR app_private.can_access_family(id, 'any'));
CREATE POLICY "families_insert_owner" ON public.families FOR INSERT TO authenticated
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY "families_update_owner" ON public.families FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));

-- Family memberships
CREATE POLICY "family_memberships_select" ON public.family_memberships FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'));
CREATE POLICY "family_memberships_delete_owner_or_self" ON public.family_memberships FOR DELETE TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.families f WHERE f.id = family_id AND f.owner_id = (SELECT auth.uid()))
  );

-- Family invites
CREATE POLICY "family_invites_select_family" ON public.family_invites FOR SELECT TO authenticated
  USING (invited_by = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'));
CREATE POLICY "family_invites_insert_family" ON public.family_invites FOR INSERT TO authenticated
  WITH CHECK (invited_by = (SELECT auth.uid()) AND app_private.can_access_family(family_id, 'any'));
CREATE POLICY "family_invites_delete_inviter" ON public.family_invites FOR DELETE TO authenticated
  USING (
    invited_by = (SELECT auth.uid())
    OR EXISTS (SELECT 1 FROM public.families f WHERE f.id = family_id AND f.owner_id = (SELECT auth.uid()))
  );

-- Children (общий доступ для всех участников семьи)
DROP POLICY IF EXISTS "Пользователь видит своих детей" ON public.children;
CREATE POLICY "children_select_family" ON public.children FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'));
CREATE POLICY "children_insert_family" ON public.children FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (family_id IS NULL OR app_private.can_access_family(family_id, 'any')));
CREATE POLICY "children_update_family" ON public.children FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'));
CREATE POLICY "children_delete_family" ON public.children FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'));

-- User events / Calendar (общий доступ при праве can_calendar)
DROP POLICY IF EXISTS "Пользователь видит свои события в календаре" ON public.user_events;
CREATE POLICY "user_events_select_family" ON public.user_events FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'calendar'));
CREATE POLICY "user_events_insert_family" ON public.user_events FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (family_id IS NULL OR app_private.can_access_family(family_id, 'calendar')));
CREATE POLICY "user_events_update_family" ON public.user_events FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'calendar'))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'calendar'));
CREATE POLICY "user_events_delete_family" ON public.user_events FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'calendar'));

-- Family tasks (общий доступ при праве can_tasks)
CREATE POLICY "family_tasks_select" ON public.family_tasks FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'tasks'));
CREATE POLICY "family_tasks_insert" ON public.family_tasks FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND app_private.can_access_family(family_id, 'tasks'));
CREATE POLICY "family_tasks_update" ON public.family_tasks FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'tasks'))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'tasks'));
CREATE POLICY "family_tasks_delete" ON public.family_tasks FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'tasks'));

-- Documents (общий доступ при праве can_documents)
DROP POLICY IF EXISTS "Пользователь видит свои документы" ON public.documents;
CREATE POLICY "documents_select_family" ON public.documents FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'documents'));
CREATE POLICY "documents_insert_family" ON public.documents FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()) AND (family_id IS NULL OR app_private.can_access_family(family_id, 'documents')));
CREATE POLICY "documents_update_family" ON public.documents FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'documents'))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'documents'));
CREATE POLICY "documents_delete_owner" ON public.documents FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- Family members
DROP POLICY IF EXISTS "Пользователь видит членов своей семьи" ON public.family_members;
CREATE POLICY "family_members_all" ON public.family_members FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Redeemed rewards, doctor appointments, user vaccines
CREATE POLICY "redeemed_rewards_own" ON public.redeemed_rewards FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "doctor_appointments_family" ON public.doctor_appointments FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'calendar'))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "user_vaccines_family" ON public.user_vaccines FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.can_access_family(family_id, 'any'))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- Saved articles, favorites, checklists, consultations, moderation, audit, settings
CREATE POLICY "saved_articles_own" ON public.saved_articles FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "user_favorites_own" ON public.user_favorites FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "checklists_public_read" ON public.checklists FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "checklist_items_public_read" ON public.checklist_items FOR SELECT TO anon, authenticated USING (TRUE);

CREATE POLICY "user_checklists_own" ON public.user_checklists FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "consultations_own_or_staff" ON public.consultations FOR ALL TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'doctor', 'specialist']))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "moderation_requests_select" ON public.moderation_requests FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'moderator']));
CREATE POLICY "moderation_requests_insert" ON public.moderation_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "moderation_requests_update_staff" ON public.moderation_requests FOR UPDATE TO authenticated
  USING (app_private.is_staff_role(ARRAY['admin', 'moderator']))
  WITH CHECK (app_private.is_staff_role(ARRAY['admin', 'moderator']));

CREATE POLICY "audit_logs_admin_only" ON public.audit_logs FOR ALL TO authenticated
  USING (app_private.is_staff_role(ARRAY['admin']))
  WITH CHECK (app_private.is_staff_role(ARRAY['admin']));

CREATE POLICY "app_settings_public_read" ON public.app_settings FOR SELECT TO anon, authenticated USING (TRUE);
CREATE POLICY "app_settings_admin_write" ON public.app_settings FOR ALL TO authenticated
  USING (app_private.is_staff_role(ARRAY['admin']))
  WITH CHECK (app_private.is_staff_role(ARRAY['admin']));

-- Ужесточаем политики на kindergarten_applications и hobby_enrollments (вместо USING (true))
DROP POLICY IF EXISTS "Allow users and admins access to applications" ON public.kindergarten_applications;
CREATE POLICY "kindergarten_apps_select" ON public.kindergarten_applications FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'kindergarten_admin']));
CREATE POLICY "kindergarten_apps_insert" ON public.kindergarten_applications FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "kindergarten_apps_update" ON public.kindergarten_applications FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'kindergarten_admin']))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'kindergarten_admin']));

DROP POLICY IF EXISTS "Allow access to enrollments" ON public.hobby_enrollments;
CREATE POLICY "hobby_enrollments_select" ON public.hobby_enrollments FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'hobby_admin']));
CREATE POLICY "hobby_enrollments_insert" ON public.hobby_enrollments FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY "hobby_enrollments_update" ON public.hobby_enrollments FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'hobby_admin']))
  WITH CHECK (user_id = (SELECT auth.uid()) OR app_private.is_staff_role(ARRAY['admin', 'hobby_admin']));

-- 10. SUPABASE STORAGE БАКЕТЫ СО СТРОГИМИ ЛИМИТАМИ РАЗМЕРА (под сжатые WebP/AVIF)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 524288, ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png']),
  ('children-photos', 'children-photos', TRUE, 524288, ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png']),
  ('documents', 'documents', FALSE, 3145728, ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf']),
  ('chat-attachments', 'chat-attachments', FALSE, 2097152, ARRAY['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf'])
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Политики Storage: avatars (публичное чтение, загрузка/обновление/удаление только в свою папку {uid}/*)
DROP POLICY IF EXISTS "avatars_public_select" ON storage.objects;
DROP POLICY IF EXISTS "avatars_owner_insert" ON storage.objects;
DROP POLICY IF EXISTS "avatars_owner_update" ON storage.objects;
DROP POLICY IF EXISTS "avatars_owner_delete" ON storage.objects;

CREATE POLICY "avatars_public_select" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'avatars');
CREATE POLICY "avatars_owner_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "avatars_owner_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "avatars_owner_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

-- Политики Storage: children-photos
DROP POLICY IF EXISTS "children_photos_public_select" ON storage.objects;
DROP POLICY IF EXISTS "children_photos_owner_insert" ON storage.objects;
DROP POLICY IF EXISTS "children_photos_owner_update" ON storage.objects;
DROP POLICY IF EXISTS "children_photos_owner_delete" ON storage.objects;

CREATE POLICY "children_photos_public_select" ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'children-photos');
CREATE POLICY "children_photos_owner_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'children-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "children_photos_owner_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'children-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'children-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "children_photos_owner_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'children-photos' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

-- Политики Storage: documents (приватный бакет — доступ владельцу и семье с правом can_documents)
DROP POLICY IF EXISTS "documents_bucket_select" ON storage.objects;
DROP POLICY IF EXISTS "documents_bucket_insert" ON storage.objects;
DROP POLICY IF EXISTS "documents_bucket_update" ON storage.objects;
DROP POLICY IF EXISTS "documents_bucket_delete" ON storage.objects;

CREATE POLICY "documents_bucket_select" ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'documents'
    AND (
      (storage.foldername(name))[1] = (SELECT auth.uid())::text
      OR EXISTS (
        SELECT 1 FROM public.documents d
        WHERE d.storage_path = name
          AND app_private.can_access_family(d.family_id, 'documents')
      )
    )
  );
CREATE POLICY "documents_bucket_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "documents_bucket_update" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text)
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "documents_bucket_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documents' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

-- Политики Storage: chat-attachments
DROP POLICY IF EXISTS "chat_attachments_select" ON storage.objects;
DROP POLICY IF EXISTS "chat_attachments_insert" ON storage.objects;
DROP POLICY IF EXISTS "chat_attachments_delete" ON storage.objects;

CREATE POLICY "chat_attachments_select" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "chat_attachments_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY "chat_attachments_delete" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'chat-attachments' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);

-- 11. ЯВНЫЕ GRANT-ПРАВА ДЛЯ DATA API (Postgres 17 / Supabase Hardened Defaults)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Публичные справочники (чтение для всех, включая гостей)
GRANT SELECT ON TABLE
  public.benefits,
  public.articles,
  public.article_categories,
  public.institutions,
  public.specialists,
  public.checklists,
  public.checklist_items,
  public.app_settings
TO anon, authenticated;

-- Пользовательские и семейные таблицы (доступ строго через RLS для authenticated)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.profiles,
  public.families,
  public.family_memberships,
  public.family_invites,
  public.family_members,
  public.family_tasks,
  public.children,
  public.documents,
  public.user_events,
  public.pregnancy_records,
  public.notifications,
  public.conversations,
  public.messages,
  public.saved_articles,
  public.user_favorites,
  public.user_checklists,
  public.consultations,
  public.moderation_requests,
  public.redeemed_rewards,
  public.doctor_appointments,
  public.user_vaccines,
  public.kindergarten_applications,
  public.hobby_enrollments,
  public.audit_logs
TO authenticated;
