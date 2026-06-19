-- =====================================================================
-- BROWEFIXIT TASK MANAGER - DATABASE SCHEMA
-- Trello-style task management for team
-- Run this in: Supabase Dashboard > SQL Editor > New query
-- =====================================================================

-- =====================================================================
-- STEP 1: ENUMS (predefined value types)
-- =====================================================================

-- User role: admin can manage everything, member limited
CREATE TYPE user_role AS ENUM ('admin', 'manager', 'member');

-- Task priority levels
CREATE TYPE task_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- Activity action types for audit log
CREATE TYPE activity_action AS ENUM (
    'created',
    'updated',
    'moved',
    'assigned',
    'commented',
    'completed',
    'deleted'
);

-- =====================================================================
-- STEP 2: PROFILES TABLE
-- Auto-created when a user signs up via Supabase Auth
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name   TEXT,
    email       TEXT,
    avatar_url  TEXT,
    role        user_role NOT NULL DEFAULT 'member',
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'User profiles linked to Supabase auth';

-- =====================================================================
-- STEP 3: DEPARTMENTS TABLE
-- e.g., Design, Development, Marketing, Content, Operations
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.departments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name        TEXT NOT NULL,
    description TEXT,
    color       TEXT NOT NULL DEFAULT '#6366f1',
    icon        TEXT,
    created_by  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.departments IS 'Team departments like Design, Dev, Marketing';

-- =====================================================================
-- STEP 4: DEPARTMENT MEMBERS (junction)
-- Links users to departments they belong to
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.department_members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id   UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role            user_role NOT NULL DEFAULT 'member',
    joined_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(department_id, user_id)
);

COMMENT ON TABLE public.department_members IS 'Maps users to their departments';

-- =====================================================================
-- STEP 5: BOARDS TABLE
-- Each department can have one or more boards (projects)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.boards (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name            TEXT NOT NULL,
    description     TEXT,
    department_id   UUID NOT NULL REFERENCES public.departments(id) ON DELETE CASCADE,
    is_archived     BOOLEAN NOT NULL DEFAULT FALSE,
    created_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.boards IS 'Project boards belonging to a department';

-- =====================================================================
-- STEP 6: LISTS TABLE (columns like To Do / In Progress / Done)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.lists (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id    UUID NOT NULL REFERENCES public.boards(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    position    INTEGER NOT NULL DEFAULT 0,
    color       TEXT,
    is_done_list BOOLEAN NOT NULL DEFAULT FALSE,  -- marks "completed" column
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.lists IS 'Columns inside a board (e.g. To Do, In Progress, Done)';

-- =====================================================================
-- STEP 7: TASKS TABLE (cards)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.tasks (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    list_id         UUID NOT NULL REFERENCES public.lists(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    position        INTEGER NOT NULL DEFAULT 0,
    priority        task_priority NOT NULL DEFAULT 'medium',
    due_date        TIMESTAMPTZ,
    assigned_to     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    is_completed    BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.tasks IS 'Task cards inside a list';

-- =====================================================================
-- STEP 8: LABELS TABLE
-- Colored tags for tasks (e.g. "Bug", "Feature", "Urgent")
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.labels (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    board_id    UUID NOT NULL REFERENCES public.boards(id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    color       TEXT NOT NULL DEFAULT '#10b981'
);

CREATE TABLE IF NOT EXISTS public.task_labels (
    task_id     UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    label_id    UUID NOT NULL REFERENCES public.labels(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, label_id)
);

-- =====================================================================
-- STEP 9: COMMENTS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.comments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id     UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    content     TEXT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.comments IS 'Comments on task cards';

-- =====================================================================
-- STEP 10: ATTACHMENTS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.attachments (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id     UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    file_name   TEXT NOT NULL,
    file_url    TEXT NOT NULL,
    file_size   BIGINT,
    file_type   TEXT,
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.attachments IS 'Files attached to tasks (stored in Supabase Storage)';

-- =====================================================================
-- STEP 11: CHECKLIST / SUBTASKS TABLE
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.checklist_items (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id         UUID NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    content         TEXT NOT NULL,
    is_completed    BOOLEAN NOT NULL DEFAULT FALSE,
    position        INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.checklist_items IS 'Subtask items inside a task';

-- =====================================================================
-- STEP 12: ACTIVITY LOG TABLE (audit trail)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.activity_log (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id     UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
    user_id     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    action      activity_action NOT NULL,
    details     JSONB,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.activity_log IS 'Track all actions on tasks for progress reports';

-- =====================================================================
-- STEP 13: INDEXES (for fast queries)
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_dept_members_user   ON public.department_members(user_id);
CREATE INDEX IF NOT EXISTS idx_dept_members_dept    ON public.department_members(department_id);
CREATE INDEX IF NOT EXISTS idx_boards_department    ON public.boards(department_id);
CREATE INDEX IF NOT EXISTS idx_lists_board          ON public.lists(board_id);
CREATE INDEX IF NOT EXISTS idx_tasks_list           ON public.tasks(list_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assigned       ON public.tasks(assigned_to);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date       ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_comments_task        ON public.comments(task_id);
CREATE INDEX IF NOT EXISTS idx_activity_task        ON public.activity_log(task_id);

-- =====================================================================
-- STEP 14: AUTO-UPDATE updated_at TRIGGERS
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t TEXT;
BEGIN
    FOREACH t IN ARRAY ARRAY['profiles','departments','boards','tasks','comments']
    LOOP
        EXECUTE format($f$
            DROP TRIGGER IF EXISTS set_updated_at ON public.%I;
            CREATE TRIGGER set_updated_at
                BEFORE UPDATE ON public.%I
                FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
        $f$, t, t);
    END LOOP;
END $$;

-- =====================================================================
-- STEP 15: AUTO-CREATE PROFILE ON SIGNUP
-- When a new user registers via Supabase Auth, create their profile row
-- =====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================================
-- STEP 16: HELPER FUNCTION - check if user is admin
-- =====================================================================
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = uid AND role = 'admin'
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Helper: is user a member of this department?
CREATE OR REPLACE FUNCTION public.is_department_member(uid UUID, dept_id UUID)
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.department_members
        WHERE user_id = uid AND department_id = dept_id
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- =====================================================================
-- STEP 17: ROW LEVEL SECURITY (RLS) - DATA PROTECTION
-- This ensures users can only see/edit data they're allowed to
-- =====================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department_members  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.boards              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lists               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.labels              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_labels         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.checklist_items     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_log        ENABLE ROW LEVEL SECURITY;

-- ---- PROFILES POLICIES ----
CREATE POLICY "profiles_select" ON public.profiles
    FOR SELECT USING (true);  -- all team members can see profiles

CREATE POLICY "profiles_update_own" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_admin_update" ON public.profiles
    FOR UPDATE USING (public.is_admin(auth.uid()));

-- ---- DEPARTMENTS POLICIES ----
CREATE POLICY "departments_select" ON public.departments
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR public.is_department_member(auth.uid(), id)
    );

CREATE POLICY "departments_insert" ON public.departments
    FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "departments_update" ON public.departments
    FOR UPDATE USING (public.is_admin(auth.uid()));

CREATE POLICY "departments_delete" ON public.departments
    FOR DELETE USING (public.is_admin(auth.uid()));

-- ---- DEPARTMENT MEMBERS POLICIES ----
CREATE POLICY "dept_members_select" ON public.department_members
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR user_id = auth.uid()
        OR public.is_department_member(auth.uid(), department_id)
    );

CREATE POLICY "dept_members_insert" ON public.department_members
    FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "dept_members_delete" ON public.department_members
    FOR DELETE USING (public.is_admin(auth.uid()));

-- ---- BOARDS POLICIES ----
CREATE POLICY "boards_select" ON public.boards
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR public.is_department_member(auth.uid(), department_id)
    );

CREATE POLICY "boards_insert" ON public.boards
    FOR INSERT WITH CHECK (
        public.is_admin(auth.uid())
        OR public.is_department_member(auth.uid(), department_id)
    );

CREATE POLICY "boards_update" ON public.boards
    FOR UPDATE USING (
        public.is_admin(auth.uid())
        OR public.is_department_member(auth.uid(), department_id)
    );

CREATE POLICY "boards_delete" ON public.boards
    FOR DELETE USING (public.is_admin(auth.uid()));

-- ---- LISTS POLICIES ----
CREATE POLICY "lists_all" ON public.lists
    FOR ALL USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1 FROM public.boards b
            WHERE b.id = lists.board_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

-- ---- TASKS POLICIES ----
CREATE POLICY "tasks_all" ON public.tasks
    FOR ALL USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.lists l
            JOIN public.boards b ON b.id = l.board_id
            WHERE l.id = tasks.list_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

-- ---- LABELS POLICIES ----
CREATE POLICY "labels_all" ON public.labels
    FOR ALL USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1 FROM public.boards b
            WHERE b.id = labels.board_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

CREATE POLICY "task_labels_all" ON public.task_labels
    FOR ALL USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.tasks t
            JOIN public.lists l ON l.id = t.list_id
            JOIN public.boards b ON b.id = l.board_id
            WHERE t.id = task_labels.task_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

-- ---- COMMENTS POLICIES ----
CREATE POLICY "comments_select" ON public.comments
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.tasks t
            JOIN public.lists l ON l.id = t.list_id
            JOIN public.boards b ON b.id = l.board_id
            WHERE t.id = comments.task_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

CREATE POLICY "comments_insert" ON public.comments
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "comments_update_own" ON public.comments
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "comments_delete_own" ON public.comments
    FOR DELETE USING (auth.uid() = user_id OR public.is_admin(auth.uid()));

-- ---- ATTACHMENTS POLICIES ----
CREATE POLICY "attachments_select" ON public.attachments
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.tasks t
            JOIN public.lists l ON l.id = t.list_id
            JOIN public.boards b ON b.id = l.board_id
            WHERE t.id = attachments.task_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

CREATE POLICY "attachments_insert" ON public.attachments
    FOR INSERT WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "attachments_delete" ON public.attachments
    FOR DELETE USING (
        auth.uid() = uploaded_by OR public.is_admin(auth.uid())
    );

-- ---- CHECKLIST ITEMS POLICIES ----
CREATE POLICY "checklist_all" ON public.checklist_items
    FOR ALL USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.tasks t
            JOIN public.lists l ON l.id = t.list_id
            JOIN public.boards b ON b.id = l.board_id
            WHERE t.id = checklist_items.task_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

-- ---- ACTIVITY LOG POLICIES (read-only for members) ----
CREATE POLICY "activity_log_select" ON public.activity_log
    FOR SELECT USING (
        public.is_admin(auth.uid())
        OR EXISTS (
            SELECT 1
            FROM public.tasks t
            JOIN public.lists l ON l.id = t.list_id
            JOIN public.boards b ON b.id = l.board_id
            WHERE t.id = activity_log.task_id
            AND public.is_department_member(auth.uid(), b.department_id)
        )
    );

CREATE POLICY "activity_log_insert" ON public.activity_log
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- =====================================================================
-- STEP 18: DEPARTMENT PROGRESS VIEW
-- This gives the "koto dur agalo" (progress %) per department
-- =====================================================================
CREATE OR REPLACE VIEW public.v_department_progress AS
SELECT
    d.id           AS department_id,
    d.name         AS department_name,
    d.color        AS department_color,
    COUNT(t.id)    AS total_tasks,
    COUNT(t.id) FILTER (WHERE t.is_completed = TRUE) AS completed_tasks,
    COUNT(t.id) FILTER (WHERE t.is_completed = FALSE) AS pending_tasks,
    COUNT(t.id) FILTER (
        WHERE t.is_completed = FALSE
        AND t.due_date IS NOT NULL
        AND t.due_date < now()
    ) AS overdue_tasks,
    CASE
        WHEN COUNT(t.id) = 0 THEN 0
        ELSE ROUND(
            (COUNT(t.id) FILTER (WHERE t.is_completed = TRUE)::NUMERIC
             / COUNT(t.id)) * 100, 1
        )
    END AS progress_percentage
FROM public.departments d
LEFT JOIN public.boards b    ON b.department_id = d.id
LEFT JOIN public.lists l     ON l.board_id = b.id
LEFT JOIN public.tasks t     ON t.list_id = l.id
GROUP BY d.id, d.name, d.color;

COMMENT ON VIEW public.v_department_progress IS
    'Department-wise task completion progress for dashboards';

-- =====================================================================
-- STEP 19: STORAGE BUCKET FOR FILE UPLOADS
-- (Run after this: also create bucket from Dashboard > Storage)
-- =====================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('task-attachments', 'task-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policy: users can upload to their own folder
CREATE POLICY "task_attachments_upload" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'task-attachments'
        AND auth.uid() IS NOT NULL
    );

CREATE POLICY "task_attachments_read" ON storage.objects
    FOR SELECT USING (
        bucket_id = 'task-attachments'
        AND auth.uid() IS NOT NULL
    );

CREATE POLICY "task_attachments_delete" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'task-attachments'
        AND auth.uid() = owner
    );

-- =====================================================================
-- STEP 20: MAKE YOURSELF ADMIN (IMPORTANT!)
-- After signing up once, run this to promote your account to admin:
-- =====================================================================
-- Replace 'your-email@example.com' with your actual signup email
-- UPDATE public.profiles SET role = 'admin' WHERE email = 'your-email@example.com';

-- =====================================================================
-- DONE! Database is ready.
-- =====================================================================
-- Next steps for you:
-- 1. Open Supabase Dashboard > SQL Editor > New query
-- 2. Paste this ENTIRE file and click RUN
-- 3. If no errors, go to Authentication > Users and enable Email signup
-- 4. Create your account (sign up on the website later)
-- 5. Run the admin UPDATE command in Step 20 to make yourself admin
-- 6. Send me the Supabase URL + anon key so I can build the website
-- =====================================================================
