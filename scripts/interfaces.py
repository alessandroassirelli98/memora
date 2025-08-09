from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from datetime import datetime
from pydantic import BaseModel


# Pydantic models for API
class BookCreate(BaseModel):
    title: str
    author: str
    status: str = "want-to-read"
    rating: Optional[int] = None
    notes: Optional[str] = None

class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    status: Optional[str] = None
    rating: Optional[int] = None
    notes: Optional[str] = None

class Book(BaseModel):
    id: str
    title: str
    author: str
    status: str
    rating: Optional[int] = None
    notes: Optional[str] = None
    date_added: datetime
    date_completed: Optional[datetime] = None
    user_id: str

class HighlightCreate(BaseModel):
    text: str
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    color: str = "yellow"
    type: str = "general"  # "general", "fact", "reflection", "data"

class Highlight(BaseModel):
    id: str
    book_id: str
    text: str
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    date_created: datetime
    color: str
    user_id: str
    parent_id: Optional[str] = None
    child_ids: List[str] = []
    type: str  # "general", "fact", "reflection", "data"

class AIInsight(BaseModel):
    id: str
    book_id: str
    title: str
    content: str
    date_generated: datetime
    user_id: str

class BookDetail(BaseModel):
    book: Book
    highlights: List[Highlight]
    insights: List[AIInsight]


# Repository interfaces
class BookRepository(ABC):
    @abstractmethod
    def get_all_books(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all books for a specific user"""
        pass
    
    @abstractmethod
    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific book by ID for a user"""
        pass
    
    @abstractmethod
    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new book for a user"""
        pass
    
    @abstractmethod
    def update_book(self, book_id: str, book_data: Dict[str, Any], user_id: str) -> Optional[Dict[str, Any]]:
        """Update a book for a user"""
        pass
    
    @abstractmethod
    def delete_book(self, book_id: str, user_id: str) -> bool:
        """Delete a book for a user"""
        pass
    
    @abstractmethod
    def get_user_stats(self, user_id: str) -> Dict[str, int]:
        """Get reading statistics for a user"""
        pass


class HighlightRepository(ABC):
    @abstractmethod
    def get_highlights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all highlights for a specific book and user"""
        pass
    
    @abstractmethod
    def add_highlight(self, highlight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new highlight for a user"""
        pass


class InsightRepository(ABC):
    @abstractmethod
    def get_insights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all AI insights for a specific book and user"""
        pass
    
    @abstractmethod
    def add_insight(self, insight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new AI insight for a user"""
        pass


# Combined repository interface
class DataRepository(ABC):
    @abstractmethod
    def get_all_books(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all books for a specific user"""
        pass
    
    @abstractmethod
    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific book by ID for a user"""
        pass
    
    @abstractmethod
    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new book for a user"""
        pass
    
    @abstractmethod
    def update_book(self, book_id: str, book_data: Dict[str, Any], user_id: str) -> Optional[Dict[str, Any]]:
        """Update a book for a user"""
        pass
    
    @abstractmethod
    def delete_book(self, book_id: str, user_id: str) -> bool:
        """Delete a book for a user"""
        pass
    
    @abstractmethod
    def get_user_stats(self, user_id: str) -> Dict[str, int]:
        """Get reading statistics for a user"""
        pass
    
    @abstractmethod
    def get_highlights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all highlights for a specific book and user"""
        pass
    
    @abstractmethod
    def add_highlight(self, highlight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new highlight for a user"""
        pass
    
    @abstractmethod
    def get_insights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all AI insights for a specific book and user"""
        pass
    
    @abstractmethod
    def add_insight(self, insight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new AI insight for a user"""
        pass 