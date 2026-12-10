-- MilGaya — Initial Database Schema, RLS Policies, RPCs, and Storage Setup
-- Repeatable migration: safe to re-run on a fresh or existing Supabase project.

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Trigger Helpers
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Tables

-- 3.1 items: Lost and Found reports
CREATE TABLE IF NOT EXISTS public.items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('lost', 'found')),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  color TEXT,
  city TEXT NOT NULL CHECK (city IN ('Rawalpindi', 'Islamabad')),
  area TEXT NOT NULL,
  approx_date DATE NOT NULL,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'matched', 'returned')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_items_updated_at ON public.items;
CREATE TRIGGER trg_items_updated_at
  BEFORE UPDATE ON public.items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Prevent direct client-side changes to user_id or status on items
CREATE OR REPLACE FUNCTION public.enforce_item_update_rules()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
    RAISE EXCEPTION 'Cannot change report ownership (user_id).';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status
     AND current_user IN ('anon', 'authenticated') THEN
    RAISE EXCEPTION 'Item status cannot be changed directly. Use the designated workflow action.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_items_enforce_update_rules ON public.items;
CREATE TRIGGER trg_items_enforce_update_rules
  BEFORE UPDATE ON public.items
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_item_update_rules();

CREATE INDEX IF NOT EXISTS idx_items_type ON public.items(type);
CREATE INDEX IF NOT EXISTS idx_items_city ON public.items(city);
CREATE INDEX IF NOT EXISTS idx_items_category ON public.items(category);
CREATE INDEX IF NOT EXISTS idx_items_status ON public.items(status);
CREATE INDEX IF NOT EXISTS idx_items_user_id ON public.items(user_id);

-- Public-safe view for browsing items without exposing internal user_id
CREATE OR REPLACE VIEW public.public_items AS
SELECT
  id,
  type,
  title,
  category,
  description,
  color,
  city,
  area,
  approx_date,
  image_url,
  status,
  created_at,
  updated_at,
  (auth.uid() IS NOT NULL AND auth.uid() = user_id) AS is_owner
FROM public.items;

GRANT SELECT ON public.public_items TO anon, authenticated;

-- 3.2 matches: AI-generated or rule-based potential matches
CREATE TABLE IF NOT EXISTS public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lost_item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  found_item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  score NUMERIC(5, 2),
  explanation TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('gemini', 'rule_based')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_matches_pair UNIQUE (lost_item_id, found_item_id)
);

CREATE INDEX IF NOT EXISTS idx_matches_lost_item_id ON public.matches(lost_item_id);
CREATE INDEX IF NOT EXISTS idx_matches_found_item_id ON public.matches(found_item_id);

-- 3.3 claims: Ownership claims for found reports
CREATE TABLE IF NOT EXISTS public.claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES public.items(id) ON DELETE CASCADE,
  claimant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  verification_details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_claims_updated_at ON public.claims;
CREATE TRIGGER trg_claims_updated_at
  BEFORE UPDATE ON public.claims
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX IF NOT EXISTS idx_claims_item_id ON public.claims(item_id);
CREATE INDEX IF NOT EXISTS idx_claims_claimant_id ON public.claims(claimant_id);

-- 4. Row Level Security (RLS)

ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;

-- 4.1 items policies
DROP POLICY IF EXISTS "Public can view items" ON public.items;
DROP POLICY IF EXISTS "Authenticated users can view items" ON public.items;
CREATE POLICY "Authenticated users can view items"
  ON public.items FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can create own items" ON public.items;
CREATE POLICY "Authenticated users can create own items"
  ON public.items FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND status = 'open'
  );

DROP POLICY IF EXISTS "Users can update own items" ON public.items;
CREATE POLICY "Users can update own items"
  ON public.items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own items" ON public.items;
CREATE POLICY "Users can delete own items"
  ON public.items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4.2 matches policies (server-side service-role only for INSERT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Public can view potential matches" ON public.matches;
CREATE POLICY "Public can view potential matches"
  ON public.matches FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can insert matches" ON public.matches;

-- 4.3 claims policies (status transitions handled exclusively via RPCs)
DROP POLICY IF EXISTS "Claimant and finder can view claims" ON public.claims;
CREATE POLICY "Claimant and finder can view claims"
  ON public.claims FOR SELECT
  TO authenticated
  USING (
    auth.uid() = claimant_id
    OR EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id
        AND items.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Authenticated users can submit claims on others found items" ON public.claims;
CREATE POLICY "Authenticated users can submit claims on others found items"
  ON public.claims FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = claimant_id
    AND status = 'pending'
    AND EXISTS (
      SELECT 1 FROM public.items
      WHERE items.id = claims.item_id
        AND items.type = 'found'
        AND items.status = 'open'
        AND items.user_id <> auth.uid()
    )
  );

DROP POLICY IF EXISTS "Finder can approve or reject claims on their found items" ON public.claims;

-- 5. Secure Workflow RPCs (SECURITY DEFINER with fixed search_path)

-- 5.1 Approve a pending claim (finder only)
CREATE OR REPLACE FUNCTION public.approve_claim(p_claim_id UUID)
RETURNS public.claims
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claim public.claims;
  v_item public.items;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT * INTO v_claim
  FROM public.claims
  WHERE id = p_claim_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Claim not found.';
  END IF;

  IF v_claim.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending claims can be approved.';
  END IF;

  SELECT * INTO v_item
  FROM public.items
  WHERE id = v_claim.item_id
  FOR UPDATE;

  IF NOT FOUND OR v_item.type <> 'found' OR v_item.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the finder of this item can approve claims.';
  END IF;

  IF v_item.status <> 'open' THEN
    RAISE EXCEPTION 'Only open found items can have claims approved.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.claims
    WHERE item_id = v_item.id
      AND status = 'approved'
      AND id <> p_claim_id
  ) THEN
    RAISE EXCEPTION 'Another claim has already been approved for this item.';
  END IF;

  UPDATE public.claims
  SET status = 'approved'
  WHERE id = p_claim_id
  RETURNING * INTO v_claim;

  UPDATE public.items
  SET status = 'matched'
  WHERE id = v_item.id;

  RETURN v_claim;
END;
$$;

REVOKE ALL ON FUNCTION public.approve_claim(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_claim(UUID) TO authenticated;

-- 5.2 Reject a pending claim (finder only)
CREATE OR REPLACE FUNCTION public.reject_claim(p_claim_id UUID)
RETURNS public.claims
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_claim public.claims;
  v_item public.items;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT * INTO v_claim
  FROM public.claims
  WHERE id = p_claim_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Claim not found.';
  END IF;

  IF v_claim.status <> 'pending' THEN
    RAISE EXCEPTION 'Only pending claims can be rejected.';
  END IF;

  SELECT * INTO v_item
  FROM public.items
  WHERE id = v_claim.item_id
  FOR UPDATE;

  IF NOT FOUND OR v_item.type <> 'found' OR v_item.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the finder of this item can reject claims.';
  END IF;

  UPDATE public.claims
  SET status = 'rejected'
  WHERE id = p_claim_id
  RETURNING * INTO v_claim;

  RETURN v_claim;
END;
$$;

REVOKE ALL ON FUNCTION public.reject_claim(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.reject_claim(UUID) TO authenticated;

-- 5.3 Mark an item as returned after handover (owner only; found items require an approved claim)
CREATE OR REPLACE FUNCTION public.mark_item_returned(p_item_id UUID)
RETURNS public.items
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_item public.items;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required.';
  END IF;

  SELECT * INTO v_item
  FROM public.items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item not found.';
  END IF;

  IF v_item.user_id <> auth.uid() THEN
    RAISE EXCEPTION 'Only the report owner can mark this item as returned.';
  END IF;

  IF v_item.status = 'returned' THEN
    RAISE EXCEPTION 'Item is already marked as returned.';
  END IF;

  IF v_item.type = 'found' AND NOT EXISTS (
    SELECT 1 FROM public.claims
    WHERE item_id = p_item_id
      AND status = 'approved'
  ) THEN
    RAISE EXCEPTION 'A found item can only be marked returned after a claim is approved.';
  END IF;

  UPDATE public.items
  SET status = 'returned'
  WHERE id = p_item_id
  RETURNING * INTO v_item;

  RETURN v_item;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_item_returned(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.mark_item_returned(UUID) TO authenticated;

-- 6. Supabase Storage: item-images bucket & policies
INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view item images" ON storage.objects;
CREATE POLICY "Public can view item images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'item-images');

DROP POLICY IF EXISTS "Authenticated users can upload own item images" ON storage.objects;
CREATE POLICY "Authenticated users can upload own item images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'item-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can update own item images" ON storage.objects;
CREATE POLICY "Users can update own item images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'item-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'item-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

DROP POLICY IF EXISTS "Users can delete own item images" ON storage.objects;
CREATE POLICY "Users can delete own item images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'item-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
