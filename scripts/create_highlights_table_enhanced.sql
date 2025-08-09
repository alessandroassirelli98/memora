-- Create enhanced highlights table for storing user book highlights with additional metadata
-- Note: user_id is kept for performance, security (RLS), and data integrity reasons
-- Even though it can be derived from book_id, direct user_id access provides:
-- 1. Faster queries for user-specific operations
-- 2. Direct RLS enforcement without joins
-- 3. Better data safety and audit trails
-- 4. Easier user-centric queries and bulk operations
CREATE TABLE IF NOT EXISTS highlights (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    book_id UUID REFERENCES books(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    text TEXT NOT NULL,
    note TEXT,
    page_number INTEGER,
    chapter VARCHAR(255),
    color VARCHAR(20) CHECK (color IN ('yellow', 'blue', 'green', 'red', 'purple', 'pink', 'orange')) DEFAULT 'yellow',
    date_created TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    location VARCHAR(255), -- Page/location information from source
    type VARCHAR(20) CHECK (type IN ('highlight', 'note')) DEFAULT 'highlight' -- Distinguish between highlights and notes
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_highlights_book_id ON highlights(book_id);
CREATE INDEX IF NOT EXISTS idx_highlights_user_id ON highlights(user_id);
CREATE INDEX IF NOT EXISTS idx_highlights_date_created ON highlights(date_created);
CREATE INDEX IF NOT EXISTS idx_highlights_type ON highlights(type);
CREATE INDEX IF NOT EXISTS idx_highlights_color ON highlights(color);

-- Enable Row Level Security (RLS)
ALTER TABLE highlights ENABLE ROW LEVEL SECURITY;

-- Create policies for highlights
CREATE POLICY "Users can view their own highlights" ON highlights
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own highlights" ON highlights
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own highlights" ON highlights
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own highlights" ON highlights
    FOR DELETE USING (auth.uid() = user_id);

-- Add a unique constraint to prevent duplicate highlights for the same book and user
CREATE UNIQUE INDEX IF NOT EXISTS idx_highlights_book_user_text 
ON highlights(book_id, user_id, text) WHERE text IS NOT NULL; 