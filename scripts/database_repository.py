from typing import List, Dict, Any, Optional
from datetime import datetime
from interfaces import DataRepository
from supabase import create_client, Client
import os


def _convert_string_to_datetime(data: Dict[str, Any]) -> Dict[str, Any]:
    """Convert string dates to datetime objects for Pydantic compatibility"""
    converted = data.copy()
    
    # Convert date_added
    if "date_added" in converted and isinstance(converted["date_added"], str):
        converted["date_added"] = datetime.fromisoformat(converted["date_added"].replace('Z', '+00:00'))
    
    # Convert date_completed
    if "date_completed" in converted and isinstance(converted["date_completed"], str):
        converted["date_completed"] = datetime.fromisoformat(converted["date_completed"].replace('Z', '+00:00'))
    
    # Convert date_created
    if "date_created" in converted and isinstance(converted["date_created"], str):
        converted["date_created"] = datetime.fromisoformat(converted["date_created"].replace('Z', '+00:00'))
    
    # Convert date_generated
    if "date_generated" in converted and isinstance(converted["date_generated"], str):
        converted["date_generated"] = datetime.fromisoformat(converted["date_generated"].replace('Z', '+00:00'))
    
    return converted


class DatabaseRepository(DataRepository):
    def __init__(self):
        # Supabase setup
        supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
        supabase_key = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
        self.supabase: Client = create_client(supabase_url, supabase_key)

    def get_all_books(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all books for a specific user"""
        try:
            response = self.supabase.table("books").select("*").eq("user_id", user_id).execute()
            books = response.data if response.data else []
            return [_convert_string_to_datetime(book) for book in books]
        except Exception as e:
            print(f"Error getting books: {e}")
            return []

    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific book by ID for a user"""
        try:
            response = self.supabase.table("books").select("*").eq("id", book_id).eq("user_id", user_id).execute()
            if response.data:
                return _convert_string_to_datetime(response.data[0])
            return None
        except Exception as e:
            print(f"Error getting book: {e}")
            return None

    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new book for a user"""
        try:
            book_data["user_id"] = user_id
            book_data["date_added"] = datetime.now().isoformat()
            
            if book_data.get("status") == "completed":
                book_data["date_completed"] = datetime.now().isoformat()
            
            response = self.supabase.table("books").insert(book_data).execute()
            if response.data:
                return _convert_string_to_datetime(response.data[0])
            return {}
        except Exception as e:
            print(f"Error adding book: {e}")
            return {}

    def update_book(self, book_id: str, book_data: Dict[str, Any], user_id: str) -> Optional[Dict[str, Any]]:
        """Update a book for a user"""
        try:
            # Handle completion date
            if book_data.get("status") == "completed":
                book_data["date_completed"] = datetime.now().isoformat()
            elif book_data.get("status") in ["reading", "want-to-read"]:
                book_data["date_completed"] = None
            
            response = self.supabase.table("books").update(book_data).eq("id", book_id).eq("user_id", user_id).execute()
            if response.data:
                return _convert_string_to_datetime(response.data[0])
            return None
        except Exception as e:
            print(f"Error updating book: {e}")
            return None

    def delete_book(self, book_id: str, user_id: str) -> bool:
        """Delete a book for a user"""
        try:
            response = self.supabase.table("books").delete().eq("id", book_id).eq("user_id", user_id).execute()
            return len(response.data) > 0 if response.data else False
        except Exception as e:
            print(f"Error deleting book: {e}")
            return False

    def get_user_stats(self, user_id: str) -> Dict[str, int]:
        """Get reading statistics for a user"""
        try:
            user_books = self.get_all_books(user_id)
            
            return {
                "total_books": len(user_books),
                "completed": len([b for b in user_books if b["status"] == "completed"]),
                "reading": len([b for b in user_books if b["status"] == "reading"]),
                "want_to_read": len([b for b in user_books if b["status"] == "want-to-read"])
            }
        except Exception as e:
            print(f"Error getting user stats: {e}")
            return {"total_books": 0, "completed": 0, "reading": 0, "want_to_read": 0}

    def get_highlights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all highlights for a specific book and user"""
        try:
            response = self.supabase.table("highlights").select("*").eq("book_id", book_id).eq("user_id", user_id).execute()
            highlights = response.data if response.data else []
            return [_convert_string_to_datetime(highlight) for highlight in highlights]
        except Exception as e:
            print(f"Error getting highlights: {e}")
            return []

    def add_highlight(self, highlight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new highlight for a user"""
        try:
            highlight_data["user_id"] = user_id
            highlight_data["date_created"] = datetime.now().isoformat()
            highlight_data["type"] = highlight_data.get("type", "general")
            
            response = self.supabase.table("highlights").insert(highlight_data).execute()
            if response.data:
                return _convert_string_to_datetime(response.data[0])
            return {}
        except Exception as e:
            print(f"Error adding highlight: {e}")
            return {}

    def get_insights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all AI insights for a specific book and user"""
        try:
            response = self.supabase.table("ai_insights").select("*").eq("book_id", book_id).eq("user_id", user_id).execute()
            insights = response.data if response.data else []
            return [_convert_string_to_datetime(insight) for insight in insights]
        except Exception as e:
            print(f"Error getting insights: {e}")
            return []

    def add_insight(self, insight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new AI insight for a user"""
        try:
            insight_data["user_id"] = user_id
            insight_data["date_generated"] = datetime.now().isoformat()
            
            response = self.supabase.table("ai_insights").insert(insight_data).execute()
            if response.data:
                return _convert_string_to_datetime(response.data[0])
            return {}
        except Exception as e:
            print(f"Error adding insight: {e}")
            return {} 