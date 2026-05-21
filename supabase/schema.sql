-- Database schema for Smooth City ("Infrastructure intelligence for accessible cities.")

-- Create the reports table
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    location_name TEXT NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 5),
    accessibility_impact INTEGER NOT NULL CHECK (accessibility_impact >= 1 AND accessibility_impact <= 5),
    location_importance INTEGER NOT NULL CHECK (location_importance >= 1 AND location_importance <= 5),
    report_count INTEGER NOT NULL DEFAULT 1 CHECK (report_count >= 1),
    priority_score INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'reported' CHECK (status IN ('reported', 'reviewing', 'fixed')),
    image_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
-- Since this is an MVP without authentication, we will add policies that allow public read and write access.
-- This ensures everything runs smoothly for a hackathon demo without needing logins.
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Explicit Data API grants are required for new Supabase projects.
GRANT SELECT, INSERT, UPDATE ON TABLE public.reports TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.reports TO service_role;

-- Create policy for public read access
DROP POLICY IF EXISTS "Allow public read access" ON public.reports;
CREATE POLICY "Allow public read access" ON public.reports
    FOR SELECT
    TO anon, authenticated
    USING (true);

-- Create policy for public insert access (to submit reports)
DROP POLICY IF EXISTS "Allow public insert access" ON public.reports;
CREATE POLICY "Allow public insert access" ON public.reports
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

-- Create policy for public update access (to update status)
DROP POLICY IF EXISTS "Allow public update access" ON public.reports;
CREATE POLICY "Allow public update access" ON public.reports
    FOR UPDATE
    TO anon, authenticated
    USING (true)
    WITH CHECK (true);

-- Create trigger function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create the trigger on the reports table
DROP TRIGGER IF EXISTS update_reports_updated_at ON public.reports;
CREATE TRIGGER update_reports_updated_at
    BEFORE UPDATE ON public.reports
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Create optimized indexes for dashboard metrics and filtering queries
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports (status);
CREATE INDEX IF NOT EXISTS idx_reports_category ON public.reports (category);
CREATE INDEX IF NOT EXISTS idx_reports_priority_score ON public.reports (priority_score DESC);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports (created_at DESC);

-- Storage bucket used by report image uploads.
INSERT INTO storage.buckets (id, name, public)
VALUES ('report-images', 'report-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read access for report images" ON storage.objects;
CREATE POLICY "Public read access for report images" ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'report-images');

DROP POLICY IF EXISTS "Public uploads for report images" ON storage.objects;
CREATE POLICY "Public uploads for report images" ON storage.objects
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (bucket_id = 'report-images');
