-- Migration script to add new fields to existing tables
-- Run this if you already have the basic tables and want to add the enhanced features

-- Add metadata column to books table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'books' AND column_name = 'metadata'
    ) THEN
        ALTER TABLE books ADD COLUMN metadata JSONB;
        CREATE INDEX IF NOT EXISTS idx_books_metadata ON books USING GIN (metadata);
    END IF;
END $$;

-- Add location and type columns to highlights table if they don't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'highlights' AND column_name = 'location'
    ) THEN
        ALTER TABLE highlights ADD COLUMN location VARCHAR(255);
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'highlights' AND column_name = 'type'
    ) THEN
        ALTER TABLE highlights ADD COLUMN type VARCHAR(20) DEFAULT 'highlight';
        ALTER TABLE highlights ADD CONSTRAINT highlights_type_check 
            CHECK (type IN ('highlight', 'note'));
        CREATE INDEX IF NOT EXISTS idx_highlights_type ON highlights(type);
    END IF;
END $$;

-- Update color constraint to include new colors
DO $$ 
BEGIN
    -- Drop existing constraint if it exists
    ALTER TABLE highlights DROP CONSTRAINT IF EXISTS highlights_color_check;
    
    -- Add new constraint with additional colors
    ALTER TABLE highlights ADD CONSTRAINT highlights_color_check 
        CHECK (color IN ('yellow', 'blue', 'green', 'red', 'purple', 'pink', 'orange'));
END $$;

-- Add unique constraint to prevent duplicate books for the same user
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'idx_books_user_title_author'
    ) THEN
        CREATE UNIQUE INDEX idx_books_user_title_author 
        ON books(user_id, title, author);
    END IF;
END $$;

-- Add unique constraint to prevent duplicate highlights
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_indexes 
        WHERE indexname = 'idx_highlights_book_user_text'
    ) THEN
        CREATE UNIQUE INDEX idx_highlights_book_user_text 
        ON highlights(book_id, user_id, text) WHERE text IS NOT NULL;
    END IF;
END $$; 