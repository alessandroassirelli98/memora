# Database Service

This directory contains the database service that handles saving scraped book data to Supabase for ThinkInk.

## Overview

The `DatabaseService` class provides methods to:
- Save scraped book data to the database
- Retrieve books and highlights for a user
- Handle duplicate detection and updates
- Manage user authentication

## Database Schema

### Books Table

The books table stores book information with enhanced metadata:

```sql
CREATE TABLE books (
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
```

### Highlights Table

The highlights table stores individual highlights and notes:

```sql
CREATE TABLE highlights (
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
    type VARCHAR(20) CHECK (type IN ('highlight', 'note')) DEFAULT 'highlight'
);
```

## Key Features

### 1. Duplicate Detection

The service automatically detects if a book already exists for the user and updates it instead of creating a duplicate:

```typescript
// Check if book exists
const existingBooks = await supabase
  .from('books')
  .select('id, title, author')
  .eq('user_id', user.id)
  .eq('title', bookData.title)
  .eq('author', bookData.author);
```

### 2. Metadata Storage

Rich metadata is stored in the `metadata` JSONB field:

```typescript
metadata: {
  totalHighlights: number,
  totalNotes: number,
  lastAccessed: string,
  bookCoverUrl: string,
  source: string, // 'kindle', 'thinkink', etc.
  url: string
}
```

### 3. Highlight Organization

Highlights are organized with:
- **Color coding**: Yellow, Pink, Blue, Orange, Green, Red, Purple
- **Type classification**: 'highlight' or 'note'
- **Location tracking**: Page/location information from source
- **Associated notes**: Notes linked to highlights

### 4. User Authentication

All operations are secured with Row Level Security (RLS):
- Users can only access their own data
- Authentication is handled via Supabase Auth
- Automatic user ID injection for all operations

## Usage

### Saving Scraped Data

```typescript
import { DatabaseService } from '../services/database-service';

const databaseService = new DatabaseService();

// Save scraped book data
const result = await databaseService.saveBookData(bookData);
console.log(`Saved ${result.highlightsCount} highlights and ${result.notesCount} notes`);
```

### Retrieving Books

```typescript
// Get all books for the current user
const books = await databaseService.getBooks();
```

### Retrieving Highlights

```typescript
// Get highlights for a specific book
const highlights = await databaseService.getHighlightsForBook(bookId);
```

## Database Setup

### 1. Create Tables

Run the enhanced table creation scripts:

```bash
# Create enhanced books table
psql -d your_database -f scripts/create_books_table_enhanced.sql

# Create enhanced highlights table  
psql -d your_database -f scripts/create_highlights_table_enhanced.sql
```

### 2. Migrate Existing Tables

If you have existing tables, run the migration script:

```bash
psql -d your_database -f scripts/migrate_tables.sql
```

### 3. Enable Row Level Security

The scripts automatically enable RLS and create appropriate policies.

## Error Handling

The service includes comprehensive error handling:

- **Authentication errors**: User not logged in
- **Database errors**: Connection issues, constraint violations
- **Duplicate handling**: Automatic book updates instead of duplicates
- **Validation errors**: Invalid data format

## Integration with Scraping System

The database service integrates seamlessly with the modular scraper system:

1. **Scraper extracts data** → `BookData` object
2. **Database service saves data** → Books and highlights tables
3. **User gets confirmation** → Success message with counts

This creates a complete pipeline from web scraping to data persistence. 