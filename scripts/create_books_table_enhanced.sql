-- Create enhanced books table for storing user reading data with metadata
CREATE TABLE IF NOT EXISTS books (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    status VARCHAR(20) CHECK (status IN ('reading', 'completed', 'want-to-read')) DEFAULT 'want-to-read',
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    notes TEXT,
    date_added TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date_completed TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB -- Store additional metadata like source, total highlights, etc.
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_books_user_id ON books(user_id);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_date_added ON books(date_added);
CREATE INDEX IF NOT EXISTS idx_books_metadata ON books USING GIN (metadata);

-- Enable Row Level Security (RLS)
ALTER TABLE books ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to only see their own books
CREATE POLICY "Users can view their own books" ON books
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own books" ON books
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own books" ON books
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own books" ON books
    FOR DELETE USING (auth.uid() = user_id);

-- Add a unique constraint to prevent duplicate books for the same user
CREATE UNIQUE INDEX IF NOT EXISTS idx_books_user_title_author 
ON books(user_id, title, author); 