import { supabase } from '../supabase';
import { BookData, Highlight, Note } from '../scrapers/types';

export interface DatabaseBook {
  id?: string;
  user_id: string;
  title: string;
  author: string;
  status: 'reading' | 'completed' | 'want-to-read';
  rating?: number;
  notes?: string;
  date_added?: string;
  date_completed?: string;
  metadata?: {
    totalHighlights?: number;
    totalNotes?: number;
    lastAccessed?: string;
    bookCoverUrl?: string;
    source?: string;
    url?: string;
  };
}

export interface DatabaseHighlight {
  id?: string;
  book_id: string;
  user_id: string;
  text: string;
  note?: string;
  page_number?: number;
  chapter?: string;
  color: string;
  date_created?: string;
  location?: string;
  type: 'highlight' | 'note';
}

export class DatabaseService {
  private async getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) {
      throw new Error('User not authenticated');
    }
    return user;
  }

  async saveBookData(bookData: BookData): Promise<{ bookId: string; highlightsCount: number; notesCount: number; skippedHighlights: number; skippedNotes: number }> {
    try {
      const user = await this.getCurrentUser();
      
      // First, check if the book already exists for this user
      const { data: existingBooks, error: fetchError } = await supabase
        .from('books')
        .select('id, title, author')
        .eq('user_id', user.id)
        .eq('title', bookData.title)
        .eq('author', bookData.author);

      if (fetchError) {
        throw new Error(`Error checking existing book: ${fetchError.message}`);
      }

      let bookId: string;

      if (existingBooks && existingBooks.length > 0) {
        // Book already exists, update it
        bookId = existingBooks[0].id;
        
        const { error: updateError } = await supabase
          .from('books')
          .update({
            updated_at: new Date().toISOString(),
            metadata: {
              totalHighlights: bookData.metadata?.totalHighlights,
              totalNotes: bookData.metadata?.totalNotes,
              lastAccessed: bookData.metadata?.lastAccessed,
              bookCoverUrl: bookData.metadata?.bookCoverUrl,
              source: bookData.source,
              url: bookData.url
            }
          })
          .eq('id', bookId);

        if (updateError) {
          throw new Error(`Error updating book: ${updateError.message}`);
        }
      } else {
        // Create new book
        const newBook: DatabaseBook = {
          user_id: user.id,
          title: bookData.title,
          author: bookData.author,
          status: 'reading',
          metadata: {
            totalHighlights: bookData.metadata?.totalHighlights,
            totalNotes: bookData.metadata?.totalNotes,
            lastAccessed: bookData.metadata?.lastAccessed,
            bookCoverUrl: bookData.metadata?.bookCoverUrl,
            source: bookData.source,
            url: bookData.url
          }
        };

        const { data: insertedBook, error: insertError } = await supabase
          .from('books')
          .insert(newBook)
          .select('id')
          .single();

        if (insertError) {
          throw new Error(`Error creating book: ${insertError.message}`);
        }

        bookId = insertedBook.id;
      }

      // Check for existing highlights and notes to avoid duplicates
      const { data: existingHighlights, error: highlightsFetchError } = await supabase
        .from('highlights')
        .select('text, type')
        .eq('book_id', bookId)
        .eq('user_id', user.id);

      if (highlightsFetchError) {
        throw new Error(`Error checking existing highlights: ${highlightsFetchError.message}`);
      }

      // Create sets of existing texts for quick lookup
      const existingHighlightTexts = new Set(
        existingHighlights
          ?.filter(h => h.type === 'highlight')
          .map(h => h.text) || []
      );
      
      const existingNoteTexts = new Set(
        existingHighlights
          ?.filter(h => h.type === 'note')
          .map(h => h.text) || []
      );

      // Filter out existing highlights
      const newHighlights = bookData.highlights.filter(highlight => 
        !existingHighlightTexts.has(highlight.text)
      );

      // Filter out existing notes
      const newNotes = bookData.notes.filter(note => 
        !existingNoteTexts.has(note.text)
      );

      // Log what was found vs what's new
      const skippedHighlights = bookData.highlights.length - newHighlights.length;
      const skippedNotes = bookData.notes.length - newNotes.length;
      
      if (skippedHighlights > 0 || skippedNotes > 0) {
        console.log(`Found ${skippedHighlights} existing highlights and ${skippedNotes} existing notes, skipping them`);
      }
      
      if (newHighlights.length > 0 || newNotes.length > 0) {
        console.log(`Will insert ${newHighlights.length} new highlights and ${newNotes.length} new notes`);
      }

      // Prepare highlights to insert
      const highlightsToInsert: DatabaseHighlight[] = newHighlights.map(highlight => ({
        book_id: bookId,
        user_id: user.id,
        text: highlight.text,
        note: highlight.note,
        color: highlight.color || 'yellow',
        type: highlight.type,
        location: highlight.location
      }));

      // Prepare notes to insert
      const notesToInsert: DatabaseHighlight[] = newNotes.map(note => ({
        book_id: bookId,
        user_id: user.id,
        text: note.text,
        note: note.header,
        color: 'yellow',
        type: 'note',
        location: note.location
      }));

      // Insert new highlights and notes
      const allItems = [...highlightsToInsert, ...notesToInsert];
      
      if (allItems.length > 0) {
        const { error: highlightsError } = await supabase
          .from('highlights')
          .insert(allItems);

        if (highlightsError) {
          throw new Error(`Error saving highlights: ${highlightsError.message}`);
        }
      }

      return {
        bookId,
        highlightsCount: newHighlights.length,
        notesCount: newNotes.length,
        skippedHighlights,
        skippedNotes
      };

    } catch (error) {
      console.error('Database service error:', error);
      throw error;
    }
  }

  async getBooks(): Promise<DatabaseBook[]> {
    try {
      const user = await this.getCurrentUser();
      
      const { data: books, error } = await supabase
        .from('books')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Error fetching books: ${error.message}`);
      }

      return books || [];
    } catch (error) {
      console.error('Error getting books:', error);
      throw error;
    }
  }

  async getHighlightsForBook(bookId: string): Promise<DatabaseHighlight[]> {
    try {
      const user = await this.getCurrentUser();
      
      const { data: highlights, error } = await supabase
        .from('highlights')
        .select('*')
        .eq('book_id', bookId)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(`Error fetching highlights: ${error.message}`);
      }

      return highlights || [];
    } catch (error) {
      console.error('Error getting highlights:', error);
      throw error;
    }
  }

  async deleteHighlight(highlightId: string): Promise<void> {
    const { error } = await supabase.from('highlights').delete().eq('id', highlightId);
    if (error) throw new Error(error.message);
  }

  async addHighlights(highlights: DatabaseHighlight[]): Promise<void> {
    if (highlights.length === 0) return;
    
    try {
      const user = await this.getCurrentUser();
      
      // Get existing highlights for the book to avoid duplicates
      const bookIds = [...new Set(highlights.map(h => h.book_id))];
      const existingHighlights: { text: string; book_id: string }[] = [];
      
      // Fetch existing highlights for all books involved
      for (const bookId of bookIds) {
        const { data: bookHighlights, error } = await supabase
          .from('highlights')
          .select('text, book_id')
          .eq('book_id', bookId)
          .eq('user_id', user.id);
          
        if (error) {
          throw new Error(`Error checking existing highlights: ${error.message}`);
        }
        
        if (bookHighlights) {
          existingHighlights.push(...bookHighlights);
        }
      }
      
      // Create a set of existing texts for quick lookup
      const existingTexts = new Set(
        existingHighlights.map(h => `${h.book_id}:${h.text}`)
      );
      
      // Filter out existing highlights
      const newHighlights = highlights.filter(highlight => 
        !existingTexts.has(`${highlight.book_id}:${highlight.text}`)
      );
      
      if (newHighlights.length === 0) {
        console.log('All highlights already exist, skipping insertion');
        return;
      }
      
      // Ensure all highlights have the same keys
      const allKeys = [
        'book_id', 'user_id', 'text', 'note', 'page_number', 'chapter', 'color', 'date_created', 'location', 'type'
      ];
      const normalized = newHighlights.map(h => {
        const obj: any = {};
        const hAny = h as any;
        for (const key of allKeys) obj[key] = hAny[key] ?? null;
        return obj;
      });
      
      // Insert only new highlights
      const { error } = await supabase.from('highlights').insert(normalized);
      if (error) throw new Error(error.message);
      
      console.log(`Inserted ${newHighlights.length} new highlights out of ${highlights.length} total`);
    } catch (error) {
      console.error('Error adding highlights:', error);
      throw error;
    }
  }
} 