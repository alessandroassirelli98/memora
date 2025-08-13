from typing import List, Dict, Any, Optional
from datetime import datetime
from interfaces import DataRepository
from supabase import create_client, Client
import os
import sys
from pathlib import Path

# Load environment variables from .env.local if running from scripts directory
def _load_env_file():
    """Load environment variables from .env.local file"""
    current_dir = Path(__file__).parent
    parent_dir = current_dir.parent
    env_file = parent_dir / ".env.local"
    
    if env_file.exists():
        with open(env_file) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    if key not in os.environ:  # Don't override existing env vars
                        os.environ[key] = value
        return True
    return False

# Try to load environment variables
_load_env_file()


def _convert_string_to_datetime(data: Dict[str, Any]) -> Dict[str, Any]:
    """Convert string dates to datetime objects for Pydantic compatibility"""
    converted = data.copy()
    
    # Convert date_added
    if "date_added" in converted and isinstance(converted["date_added"], str):
        try:
            converted["date_added"] = datetime.fromisoformat(converted["date_added"].replace('Z', '+00:00'))
        except ValueError:
            print(f"Warning: Could not parse date_added: {converted['date_added']}")
    
    # Convert date_completed
    if "date_completed" in converted and isinstance(converted["date_completed"], str):
        try:
            converted["date_completed"] = datetime.fromisoformat(converted["date_completed"].replace('Z', '+00:00'))
        except ValueError:
            print(f"Warning: Could not parse date_completed: {converted['date_completed']}")
    
    # Convert date_created
    if "date_created" in converted:
        if isinstance(converted["date_created"], str):
            try:
                converted["date_created"] = datetime.fromisoformat(converted["date_created"].replace('Z', '+00:00'))
            except ValueError:
                print(f"Warning: Could not parse date_created: {converted['date_created']}")
                converted["date_created"] = datetime.now()  # Use current time as fallback
        elif converted["date_created"] is None:
            # Handle None values by setting to current time
            converted["date_created"] = datetime.now()
    
    # Convert date_generated
    if "date_generated" in converted:
        if isinstance(converted["date_generated"], str):
            try:
                converted["date_generated"] = datetime.fromisoformat(converted["date_generated"].replace('Z', '+00:00'))
            except ValueError:
                print(f"Warning: Could not parse date_generated: {converted['date_generated']}")
                converted["date_generated"] = datetime.now()  # Use current time as fallback
        elif converted["date_generated"] is None:
            # Handle None values by setting to current time
            converted["date_generated"] = datetime.now()
    
    return converted


def _map_database_to_interface(data: Dict[str, Any], table_name: str) -> Dict[str, Any]:
    """Map database field names to interface field names"""
    mapped = data.copy()
    
    if table_name == "books":
        # Books table mapping
        # Database: id, user_id, title, author, status, rating, notes, date_added, date_completed, created_at, updated_at, metadata
        # Interface: id, title, author, status, rating, notes, date_added, date_completed, user_id
        # No mapping needed for books as field names match
        pass
    
    elif table_name == "highlights":
        # Highlights table mapping
        # Database: id, book_id, user_id, text, note, page_number, chapter, color, date_created, created_at, updated_at, location, type
        # Interface: id, book_id, text, note, page_number, chapter, date_created, color, user_id, parent_id, child_ids, type
        
        # Map 'type' field to match interface expectations
        if "type" in mapped and mapped["type"] == "highlight":
            mapped["type"] = "general"  # Default to general for highlights
        elif "type" in mapped and mapped["type"] == "note":
            mapped["type"] = "reflection"  # Map notes to reflection type
        
        # Add missing fields that interface expects
        if "parent_id" not in mapped:
            mapped["parent_id"] = None
        if "child_ids" not in mapped:
            mapped["child_ids"] = []
    
    elif table_name == "ai_insights":
        # AI insights table mapping
        # Database: id, book_id, user_id, type, title, content, date_generated, created_at, updated_at
        # Interface: id, book_id, title, content, date_generated, user_id
        # No mapping needed for ai_insights as field names match
        pass
    
    return mapped


class DatabaseRepository(DataRepository):
    def __init__(self, use_service_role=False):
        # Supabase setup
        supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
        
        if use_service_role:
            # Use service role key for admin operations (bypasses RLS)
            supabase_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
            key_type = "SERVICE_ROLE"
        else:
            # Use anon key for normal operations (subject to RLS)
            supabase_key = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
            key_type = "ANON"
        
        if not supabase_url or not supabase_key:
            missing_vars = []
            if not supabase_url:
                missing_vars.append("NEXT_PUBLIC_SUPABASE_URL")
            if not supabase_key:
                missing_vars.append("SUPABASE_SERVICE_ROLE_KEY" if use_service_role else "NEXT_PUBLIC_SUPABASE_ANON_KEY")
            
            raise ValueError(
                f"Supabase credentials not found. Please set: {', '.join(missing_vars)}"
            )
        
        print(f"Initializing Supabase client ({key_type}) with URL: {supabase_url[:20]}...")
        self.supabase: Client = create_client(supabase_url, supabase_key)
        self.use_service_role = use_service_role
        self.current_user = None  # Track authenticated user
        
        # Test the connection
        try:
            # Try a simple query to test the connection
            if use_service_role:
                # Service role can access everything
                test_response = self.supabase.table("books").select("count", count="exact").limit(1).execute()
                print(f"Database connection successful (SERVICE_ROLE - RLS bypassed)")
            else:
                # Anon key is subject to RLS, so this might return 0 even if table exists
                test_response = self.supabase.table("books").select("count", count="exact").limit(1).execute()
                print(f"Database connection successful (ANON - subject to RLS)")
                print("ℹ️  Note: Anon key queries are subject to Row Level Security (RLS)")
                print("   Empty results may indicate authentication is required, not missing data.")
        except Exception as e:
            print(f"Warning: Database connection test failed: {e}")
            if not use_service_role:
                print("💡 If using anon key, this might be due to RLS policies.")
                print("   Consider using service role for testing: DatabaseRepository(use_service_role=True)")

    def authenticate_user(self, email: str, password: str) -> Optional[Dict[str, Any]]:
        """Authenticate a user and return user info"""
        try:
            print(f"Authenticating user: {email}")
            response = self.supabase.auth.sign_in_with_password({
                "email": email,
                "password": password
            })
            
            if response.user:
                user_info = {
                    "id": response.user.id,
                    "email": response.user.email,
                    "authenticated": True
                }
                self.current_user = user_info  # Store authenticated user
                print(f"Authentication successful for user: {response.user.id}")
                return user_info
            else:
                print("Authentication failed: No user returned")
                return None
                
        except Exception as e:
            print(f"Authentication error: {e}")
            return None

    def authenticate_with_jwt(self, jwt_token: str) -> Optional[Dict[str, Any]]:
        """Authenticate using JWT token and return user info"""
        try:
            print(f"Authenticating with JWT token")
            
            # First, get user info from the token to verify it's valid
            user = self.supabase.auth.get_user(jwt_token)
            
            if user and user.user:
                # Set the session with the JWT token
                # This is crucial for RLS to recognize the authenticated user
                session_data = {
                    "access_token": jwt_token,
                    "refresh_token": jwt_token,  # In some cases, same token is used
                    "expires_in": 3600,  # 1 hour default
                    "token_type": "bearer",
                    "user": user.user
                }
                
                # Set the session properly
                self.supabase.auth.set_session(session_data["access_token"], session_data["refresh_token"])
                
                # Verify the session was set
                current_session = self.supabase.auth.get_session()
                if current_session and current_session.access_token:
                    print(f"✅ JWT session successfully set for user: {user.user.id}")
                else:
                    print("⚠️ Warning: Session not properly set")
                
                user_info = {
                    "id": user.user.id,
                    "email": user.user.email,
                    "authenticated": True
                }
                self.current_user = user_info  # Store authenticated user
                print(f"JWT authentication successful for user: {user.user.id}")
                return user_info
            else:
                print("JWT authentication failed: No user returned")
                return None
                
        except Exception as e:
            print(f"JWT authentication error: {e}")
            return None

    def get_user_books_with_jwt(self, user_id: str, jwt_token: str) -> List[Dict[str, Any]]:
        """Get books for a user using JWT authentication"""
        try:
            # Authenticate with JWT
            user_info = self.authenticate_with_jwt(jwt_token)
            if not user_info:
                print("JWT authentication failed")
                return []
            
            # Verify the user_id matches the JWT user
            if user_info["id"] != user_id:
                print(f"User ID mismatch: JWT user {user_info['id']} != requested user {user_id}")
                return []
            
            print(f"Getting books for authenticated user: {user_id}")
            
            # Debug: Check if we have an active session
            current_session = self.supabase.auth.get_session()
            if current_session and current_session.access_token:
                print(f"✅ Active session found for query")
            else:
                print(f"❌ No active session - RLS will block this query!")
                # Try to re-authenticate
                print(f"🔄 Re-authenticating to establish session...")
                self.authenticate_with_jwt(jwt_token)
            
            # Now get books - RLS will automatically filter for this user
            print(f"🔍 Executing query: books.select(*).eq('user_id', '{user_id}')")
            response = self.supabase.table("books").select("*").eq("user_id", user_id).execute()
            books = response.data if response.data else []
            print(f"📊 Query result: {len(books)} books found")
            
            # Debug: If no books found, let's check what RLS is doing
            if len(books) == 0:
                print(f"🔍 Debug: Checking RLS behavior...")
                print(f"   User ID in JWT: {user_info['id']}")
                print(f"   User ID in query: {user_id}")
                print(f"   Session active: {current_session is not None}")
                
                # Try a simple count query to see if we can access anything
                try:
                    count_response = self.supabase.table("books").select("id", count="exact").eq("user_id", user_id).execute()
                    print(f"   Count query result: {count_response.count if hasattr(count_response, 'count') else 'N/A'}")
                except Exception as count_error:
                    print(f"   Count query failed: {count_error}")
                
                # Check if ANY books exist for this user using service role (bypasses RLS)
                try:
                    print(f"🔍 Checking with service role to verify data exists...")
                    service_repo = DatabaseRepository(use_service_role=True)
                    service_books = service_repo.get_all_books(user_id)
                    if len(service_books) > 0:
                        print(f"   ⚠️  SERVICE ROLE found {len(service_books)} books - RLS issue!")
                        print(f"   🔧 Your authentication is working, but RLS policy might be wrong")
                    else:
                        print(f"   ✅ SERVICE ROLE also found 0 books - user genuinely has no data")
                        print(f"   💡 Suggestion: Add some test books for this user")
                except Exception as service_error:
                    print(f"   ❌ Service role check failed: {service_error}")
            
            print(f"Found {len(books)} books for user {user_id}")
            
            # Map and convert the data
            mapped_books = []
            for book in books:
                mapped_book = _map_database_to_interface(book, "books")
                converted_book = _convert_string_to_datetime(mapped_book)
                mapped_books.append(converted_book)
            
            return mapped_books
            
        except Exception as e:
            print(f"Error getting books with JWT for user {user_id}: {e}")
            return []

    def create_user(self, email: str, password: str) -> Optional[Dict[str, Any]]:
        """Create a new user account"""
        try:
            print(f"Creating new user: {email}")
            response = self.supabase.auth.sign_up({
                "email": email,
                "password": password
            })
            
            if response.user:
                user_info = {
                    "id": response.user.id,
                    "email": response.user.email,
                    "authenticated": True,
                    "email_confirmed": response.user.email_confirmed_at is not None
                }
                self.current_user = user_info  # Store authenticated user
                print(f"User created successfully: {response.user.id}")
                if not user_info["email_confirmed"]:
                    print("⚠️  Note: Email confirmation may be required")
                return user_info
            else:
                print("User creation failed: No user returned")
                return None
                
        except Exception as e:
            print(f"User creation error: {e}")
            return None

    def get_current_user(self) -> Optional[Dict[str, Any]]:
        """Get the currently authenticated user"""
        return self.current_user

    def is_authenticated(self) -> bool:
        """Check if a user is currently authenticated"""
        return self.current_user is not None

    def sign_out(self) -> bool:
        """Sign out the current user"""
        try:
            self.supabase.auth.sign_out()
            self.current_user = None
            print("User signed out successfully")
            return True
        except Exception as e:
            print(f"Sign out error: {e}")
            return False

    def diagnose_empty_results(self, user_id: str) -> None:
        """Diagnose why queries might return empty results"""
        print(f"\n🔍 DIAGNOSING EMPTY RESULTS for user: {user_id}")
        print("="*50)
        
        if self.use_service_role:
            print("✅ Using SERVICE_ROLE key - RLS is bypassed")
            print("   Empty results indicate genuine absence of data")
        else:
            print("⚠️  Using ANON key - subject to RLS policies")
            print("   Empty results could be due to:")
            print("   1. 🔐 User not authenticated (RLS blocking access)")
            print("   2. 🆔 Invalid or non-existent user_id")
            print("   3. 📚 User has no books (genuine empty result)")
            print()
            
            # Try to check if books exist using service role
            try:
                print("🔍 Checking if books exist using service role...")
                service_repo = DatabaseRepository(use_service_role=True)
                service_books = service_repo.get_all_books(user_id)
                
                if len(service_books) > 0:
                    print(f"   ✅ Found {len(service_books)} books with service role")
                    print("   ❌ Issue: RLS is blocking anon access")
                    print("   💡 Solution: Authenticate user first")
                    print(f"      repo.authenticate_user(email, password)")
                else:
                    print("   📚 No books found even with service role")
                    print("   ✅ Confirmed: User genuinely has no books")
                    
            except Exception as e:
                print(f"   ❌ Error checking with service role: {e}")
        
        print("="*50)

    def get_authenticated_user_books(self, email: str = None, password: str = None) -> List[Dict[str, Any]]:
        """
        Authenticate user and get their books (proper way with anon key)
        If email/password provided, will authenticate first.
        If already authenticated, will use current session.
        """
        try:
            # If credentials provided, authenticate first
            if email and password:
                user_info = self.authenticate_user(email, password)
                if not user_info:
                    print("Failed to authenticate user")
                    return []
            elif not self.is_authenticated():
                print("❌ No user authenticated. Please authenticate first or provide credentials.")
                return []
            
            user_id = self.current_user["id"]
            
            # Now get books for authenticated user
            # After authentication, RLS will automatically filter results
            print(f"Fetching books for authenticated user: {user_id}")
            
            # Use explicit filter for clarity (RLS will also enforce this)
            response = self.supabase.table("books").select("*").eq("user_id", user_id).execute()
            
            books = response.data if response.data else []
            print(f"Found {len(books)} books for authenticated user {user_id}")
            
            # Map and convert the data
            mapped_books = []
            for book in books:
                mapped_book = _map_database_to_interface(book, "books")
                converted_book = _convert_string_to_datetime(mapped_book)
                mapped_books.append(converted_book)
            
            return mapped_books
            
        except Exception as e:
            print(f"Error getting authenticated user books: {e}")
            return []

    def get_all_user_data(self, email: str = None, password: str = None) -> Dict[str, Any]:
        """
        Get all data for the authenticated user (books, highlights, insights)
        If email/password provided, will authenticate first.
        """
        try:
            # Authenticate if credentials provided
            if email and password:
                user_info = self.authenticate_user(email, password)
                if not user_info:
                    print("Failed to authenticate user")
                    return {}
            elif not self.is_authenticated():
                print("❌ No user authenticated. Please authenticate first or provide credentials.")
                return {}
            
            user_id = self.current_user["id"]
            print(f"Fetching all data for user: {user_id}")
            
            # Get all books
            books = self.get_all_books(user_id)
            
            # Get all highlights for all books
            all_highlights = []
            for book in books:
                highlights = self.get_highlights_by_book_id(book["id"], user_id)
                all_highlights.extend(highlights)
            
            # Get all insights for all books
            all_insights = []
            for book in books:
                insights = self.get_insights_by_book_id(book["id"], user_id)
                all_insights.extend(insights)
            
            # Get user stats
            stats = self.get_user_stats(user_id)
            
            user_data = {
                "user": self.current_user,
                "books": books,
                "highlights": all_highlights,
                "insights": all_insights,
                "stats": stats,
                "total_items": len(books) + len(all_highlights) + len(all_insights)
            }
            
            print(f"✅ Retrieved complete user data:")
            print(f"   📚 Books: {len(books)}")
            print(f"   🎯 Highlights: {len(all_highlights)}")
            print(f"   💡 Insights: {len(all_insights)}")
            print(f"   📊 Total items: {user_data['total_items']}")
            
            return user_data
            
        except Exception as e:
            print(f"Error getting all user data: {e}")
            return {}

    def get_all_books(self, user_id: str = None) -> List[Dict[str, Any]]:
        """
        Get all books for a specific user
        If user_id not provided, uses currently authenticated user
        
        ⚠️  IMPORTANT: If using anon key and getting empty results:
        This is likely due to Row Level Security (RLS) blocking unauthenticated access.
        
        Solutions:
        1. Authenticate user first: repo.authenticate_user(email, password)
        2. Use service role for testing: DatabaseRepository(use_service_role=True)
        3. Run diagnosis: repo.diagnose_empty_results(user_id)
        """
        try:
            # Use provided user_id or current authenticated user
            if user_id is None:
                if not self.is_authenticated():
                    print("❌ No user_id provided and no user authenticated")
                    return []
                user_id = self.current_user["id"]
                print(f"Using authenticated user: {user_id}")
            
            print(f"Fetching books for user: {user_id}")
            response = self.supabase.table("books").select("*").eq("user_id", user_id).execute()
            books = response.data if response.data else []
            print(f"Found {len(books)} books for user {user_id}")
            
            # Add warning if using anon key and no books found
            if len(books) == 0 and not self.use_service_role:
                if self.is_authenticated():
                    print("ℹ️  No books found for authenticated user (genuine empty result)")
                else:
                    print("⚠️  WARNING: No books found with anon key!")
                    print("   This could mean:")
                    print("   1. 🔐 User is not properly authenticated (RLS is blocking access)")
                    print("   2. 📚 User genuinely has no books")
                    print("   3. 🆔 Invalid user_id provided")
                    print("   ")
                    print("   💡 Solutions:")
                    print("   • Authenticate user first: repo.authenticate_user(email, password)")
                    print("   • Use service role for testing: DatabaseRepository(use_service_role=True)")
                    print("   • Check if user_id exists and has books in Supabase dashboard")
                    print("   • Run diagnosis: repo.diagnose_empty_results(user_id)")
            elif len(books) == 0 and self.use_service_role:
                print("ℹ️  No books found (using service role - genuine empty result)")
            
            # Map and convert the data
            mapped_books = []
            for book in books:
                mapped_book = _map_database_to_interface(book, "books")
                converted_book = _convert_string_to_datetime(mapped_book)
                mapped_books.append(converted_book)
            
            return mapped_books
        except Exception as e:
            print(f"Error getting books for user {user_id}: {e}")
            
            # Add specific warning for RLS-related errors
            if not self.use_service_role and ("policy" in str(e).lower() or "rls" in str(e).lower()):
                print("⚠️  RLS POLICY ERROR DETECTED!")
                print("   This error indicates Row Level Security is blocking access.")
                print("   💡 Solution: Authenticate user first or use service role key.")
            
            return []

    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific book by ID for a user"""
        try:
            print(f"Fetching book {book_id} for user {user_id}")
            response = self.supabase.table("books").select("*").eq("id", book_id).eq("user_id", user_id).execute()
            if response.data:
                book = _map_database_to_interface(response.data[0], "books")
                converted_book = _convert_string_to_datetime(book)
                print(f"Found book: {converted_book.get('title', 'Unknown')}")
                return converted_book
            print(f"Book {book_id} not found for user {user_id}")
            return None
        except Exception as e:
            print(f"Error getting book {book_id} for user {user_id}: {e}")
            return None

    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new book for a user"""
        try:
            book_data["user_id"] = user_id
            book_data["date_added"] = datetime.now().isoformat()
            
            if book_data.get("status") == "completed":
                book_data["date_completed"] = datetime.now().isoformat()
            
            print(f"Adding book: {book_data.get('title', 'Unknown')} for user {user_id}")
            response = self.supabase.table("books").insert(book_data).execute()
            if response.data:
                book = _map_database_to_interface(response.data[0], "books")
                converted_book = _convert_string_to_datetime(book)
                print(f"Successfully added book: {converted_book.get('title', 'Unknown')}")
                return converted_book
            print("Failed to add book: No data returned")
            return {}
        except Exception as e:
            print(f"Error adding book for user {user_id}: {e}")
            return {}

    def update_book(self, book_id: str, book_data: Dict[str, Any], user_id: str) -> Optional[Dict[str, Any]]:
        """Update a book for a user"""
        try:
            # Handle completion date
            if book_data.get("status") == "completed":
                book_data["date_completed"] = datetime.now().isoformat()
            elif book_data.get("status") in ["reading", "want-to-read"]:
                book_data["date_completed"] = None
            
            print(f"Updating book {book_id} for user {user_id}")
            response = self.supabase.table("books").update(book_data).eq("id", book_id).eq("user_id", user_id).execute()
            if response.data:
                book = _map_database_to_interface(response.data[0], "books")
                converted_book = _convert_string_to_datetime(book)
                print(f"Successfully updated book: {converted_book.get('title', 'Unknown')}")
                return converted_book
            print(f"Failed to update book {book_id}: No data returned")
            return None
        except Exception as e:
            print(f"Error updating book {book_id} for user {user_id}: {e}")
            return None

    def delete_book(self, book_id: str, user_id: str) -> bool:
        """Delete a book for a user"""
        try:
            print(f"Deleting book {book_id} for user {user_id}")
            response = self.supabase.table("books").delete().eq("id", book_id).eq("user_id", user_id).execute()
            success = len(response.data) > 0 if response.data else False
            print(f"Book deletion {'successful' if success else 'failed'}")
            return success
        except Exception as e:
            print(f"Error deleting book {book_id} for user {user_id}: {e}")
            return False

    def get_user_stats(self, user_id: str) -> Dict[str, int]:
        """Get reading statistics for a user"""
        try:
            user_books = self.get_all_books(user_id)
            
            stats = {
                "total_books": len(user_books),
                "completed": len([b for b in user_books if b["status"] == "completed"]),
                "reading": len([b for b in user_books if b["status"] == "reading"]),
                "want_to_read": len([b for b in user_books if b["status"] == "want-to-read"])
            }
            print(f"User stats for {user_id}: {stats}")
            return stats
        except Exception as e:
            print(f"Error getting user stats for {user_id}: {e}")
            return {"total_books": 0, "completed": 0, "reading": 0, "want_to_read": 0}

    def get_highlights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all highlights for a specific book and user"""
        try:
            print(f"Fetching highlights for book {book_id} and user {user_id}")
            response = self.supabase.table("highlights").select("*").eq("book_id", book_id).eq("user_id", user_id).execute()
            highlights = response.data if response.data else []
            print(f"Found {len(highlights)} highlights for book {book_id}")
            
            # Map and convert the data
            mapped_highlights = []
            for highlight in highlights:
                mapped_highlight = _map_database_to_interface(highlight, "highlights")
                converted_highlight = _convert_string_to_datetime(mapped_highlight)
                mapped_highlights.append(converted_highlight)
            
            return mapped_highlights
        except Exception as e:
            print(f"Error getting highlights for book {book_id} and user {user_id}: {e}")
            return []

    def add_highlight(self, highlight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new highlight for a user"""
        try:
            highlight_data["user_id"] = user_id
            highlight_data["date_created"] = datetime.now().isoformat()
            
            # Map interface type to database type
            if highlight_data.get("type") in ["general", "fact", "reflection", "data"]:
                highlight_data["type"] = "highlight"  # Default to highlight for these types
            
            print(f"Adding highlight for user {user_id}")
            response = self.supabase.table("highlights").insert(highlight_data).execute()
            if response.data:
                highlight = _map_database_to_interface(response.data[0], "highlights")
                converted_highlight = _convert_string_to_datetime(highlight)
                print(f"Successfully added highlight: {converted_highlight.get('text', '')[:50]}...")
                return converted_highlight
            print("Failed to add highlight: No data returned")
            return {}
        except Exception as e:
            print(f"Error adding highlight for user {user_id}: {e}")
            return {}

    def get_insights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all AI insights for a specific book and user"""
        try:
            print(f"Fetching insights for book {book_id} and user {user_id}")
            response = self.supabase.table("ai_insights").select("*").eq("book_id", book_id).eq("user_id", user_id).execute()
            insights = response.data if response.data else []
            print(f"Found {len(insights)} insights for book {book_id}")
            
            # Map and convert the data
            mapped_insights = []
            for insight in insights:
                mapped_insight = _map_database_to_interface(insight, "ai_insights")
                converted_insight = _convert_string_to_datetime(mapped_insight)
                mapped_insights.append(converted_insight)
            
            return mapped_insights
        except Exception as e:
            print(f"Error getting insights for book {book_id} and user {user_id}: {e}")
            return []

    def add_insight(self, insight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new AI insight for a user"""
        try:
            insight_data["user_id"] = user_id
            insight_data["date_generated"] = datetime.now().isoformat()
            
            print(f"Adding insight for user {user_id}")
            response = self.supabase.table("ai_insights").insert(insight_data).execute()
            if response.data:
                insight = _map_database_to_interface(response.data[0], "ai_insights")
                converted_insight = _convert_string_to_datetime(insight)
                print(f"Successfully added insight: {converted_insight.get('title', 'Unknown')}")
                return converted_insight
            print("Failed to add insight: No data returned")
            return {}
        except Exception as e:
            print(f"Error adding insight for user {user_id}: {e}")
            return {} 