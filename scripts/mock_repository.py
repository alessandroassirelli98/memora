from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional
from interfaces import DataRepository

# Mock books data
MOCK_BOOKS: List[Dict[str, Any]] = [
    {
        "id": "1",
        "title": "Atomic Habits",
        "author": "James Clear",
        "status": "completed",
        "rating": 5,
        "notes": "Excellent book on habit formation. The 1% improvement concept is powerful.",
        "date_added": (datetime.now() - timedelta(days=45)).isoformat(),
        "date_completed": (datetime.now() - timedelta(days=15)).isoformat(),
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "2",
        "title": "The Psychology of Money",
        "author": "Morgan Housel",
        "status": "reading",
        "rating": None,
        "notes": "Great insights on how people think about money. Currently on chapter 8.",
        "date_added": (datetime.now() - timedelta(days=30)).isoformat(),
        "date_completed": None,
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "3",
        "title": "Sapiens: A Brief History of Humankind",
        "author": "Yuval Noah Harari",
        "status": "want-to-read",
        "rating": None,
        "notes": "Recommended by a friend. Looking forward to reading about human evolution.",
        "date_added": (datetime.now() - timedelta(days=10)).isoformat(),
        "date_completed": None,
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "4",
        "title": "Deep Work",
        "author": "Cal Newport",
        "status": "completed",
        "rating": 4,
        "notes": "Good book on focus and productivity. The concept of deep work is valuable.",
        "date_added": (datetime.now() - timedelta(days=60)).isoformat(),
        "date_completed": (datetime.now() - timedelta(days=35)).isoformat(),
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "5",
        "title": "The 7 Habits of Highly Effective People",
        "author": "Stephen R. Covey",
        "status": "reading",
        "rating": None,
        "notes": "Classic book on personal development. Currently implementing habit 3.",
        "date_added": (datetime.now() - timedelta(days=20)).isoformat(),
        "date_completed": None,
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "6",
        "title": "Thinking, Fast and Slow",
        "author": "Daniel Kahneman",
        "status": "want-to-read",
        "rating": None,
        "notes": "Want to understand cognitive biases better.",
        "date_added": (datetime.now() - timedelta(days=5)).isoformat(),
        "date_completed": None,
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "7",
        "title": "The Power of Habit",
        "author": "Charles Duhigg",
        "status": "completed",
        "rating": 4,
        "notes": "Good companion to Atomic Habits. The habit loop concept is well explained.",
        "date_added": (datetime.now() - timedelta(days=50)).isoformat(),
        "date_completed": (datetime.now() - timedelta(days=25)).isoformat(),
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "8",
        "title": "Zero to One",
        "author": "Peter Thiel",
        "status": "want-to-read",
        "rating": None,
        "notes": "Recommended for understanding startup thinking.",
        "date_added": (datetime.now() - timedelta(days=3)).isoformat(),
        "date_completed": None,
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    }
]

# Mock highlights data
MOCK_HIGHLIGHTS: List[Dict[str, Any]] = [
    {
        "id": "1",
        "book_id": "1",
        "text": "You do not rise to the level of your goals. You fall to the level of your systems.",
        "note": "Focus on systems rather than goals.",
        "page_number": 27,
        "chapter": "Chapter 1",
        "date_created": (datetime.now() - timedelta(days=25)).isoformat(),
        "color": "yellow",
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144",
        "parent_id": None,
        "child_ids": ["2"],
        "type": "reflection"
    },
    {
        "id": "2",
        "book_id": "1",
        "text": "Every action you take is a vote for the type of person you wish to become.",
        "note": "Identity-based habits are powerful.",
        "page_number": 38,
        "chapter": "Chapter 2",
        "date_created": (datetime.now() - timedelta(days=23)).isoformat(),
        "color": "blue",
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144",
        "parent_id": "1",
        "child_ids": [],
        "type": "general"
    },
    {
        "id": "3",
        "book_id": "1",
        "text": "Habits are the compound interest of self-improvement.",
        "note": "Small changes compound over time.",
        "page_number": 45,
        "chapter": "Chapter 2",
        "date_created": (datetime.now() - timedelta(days=20)).isoformat(),
        "color": "green",
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144",
        "parent_id": None,
        "child_ids": [],
        "type": "fact"
    },
    {
        "id": "4",
        "book_id": "2",
        "text": "The highest form of wealth is the ability to wake up every morning and say, 'I can do whatever I want today.'",
        "note": "Freedom is the ultimate wealth.",
        "page_number": 15,
        "chapter": "Chapter 1",
        "date_created": (datetime.now() - timedelta(days=10)).isoformat(),
        "color": "yellow",
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144",
        "parent_id": None,
        "child_ids": [],
        "type": "reflection"
    }
]

# Mock AI insights data
MOCK_AI_INSIGHTS: List[Dict[str, Any]] = [
    {
        "id": "1",
        "book_id": "1",
        "title": "Key Themes",
        "content": "The book emphasizes systems over goals, identity-based habits, and the compound effect of small improvements. The author argues that focusing on who you want to become rather than what you want to achieve leads to more sustainable behavior change.",
        "date_generated": (datetime.now() - timedelta(days=15)).isoformat(),
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    },
    {
        "id": "2",
        "book_id": "1",
        "title": "Actionable Insights",
        "content": "Based on your highlights, focus on: 1) Building systems instead of setting goals, 2) Making habits part of your identity, 3) Understanding that small changes compound over time. Consider implementing the habit stacking technique mentioned in the book.",
        "date_generated": (datetime.now() - timedelta(days=12)).isoformat(),
        "user_id": "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    }
]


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


class MockDataRepository(DataRepository):
    def get_all_books(self, user_id: str) -> List[Dict[str, Any]]:
        """Get all books for a specific user"""
        books = [book for book in MOCK_BOOKS if book["user_id"] == user_id]
        return [_convert_string_to_datetime(book) for book in books]

    def get_book_by_id(self, book_id: str, user_id: str) -> Optional[Dict[str, Any]]:
        """Get a specific book by ID for a user"""
        for book in MOCK_BOOKS:
            if book["id"] == book_id and book["user_id"] == user_id:
                return _convert_string_to_datetime(book)
        return None

    def add_book(self, book_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new book for a user"""
        new_book = {
            "id": str(len(MOCK_BOOKS) + 1),
            **book_data,
            "user_id": user_id,
            "date_added": datetime.now()
        }
        
        if book_data.get("status") == "completed":
            new_book["date_completed"] = datetime.now()
        
        MOCK_BOOKS.append(new_book)
        return new_book

    def update_book(self, book_id: str, book_data: Dict[str, Any], user_id: str) -> Optional[Dict[str, Any]]:
        """Update a book for a user"""
        for i, book in enumerate(MOCK_BOOKS):
            if book["id"] == book_id and book["user_id"] == user_id:
                # Update the book with new data
                for key, value in book_data.items():
                    if value is not None:
                        book[key] = value
                
                # Handle completion date
                if book_data.get("status") == "completed":
                    book["date_completed"] = datetime.now()
                elif book_data.get("status") in ["reading", "want-to-read"]:
                    book["date_completed"] = None
                
                MOCK_BOOKS[i] = book
                return _convert_string_to_datetime(book)
        return None

    def delete_book(self, book_id: str, user_id: str) -> bool:
        """Delete a book for a user"""
        for i, book in enumerate(MOCK_BOOKS):
            if book["id"] == book_id and book["user_id"] == user_id:
                MOCK_BOOKS.pop(i)
                return True
        return False

    def get_user_stats(self, user_id: str) -> Dict[str, int]:
        """Get reading statistics for a user"""
        user_books = self.get_all_books(user_id)
        
        return {
            "total_books": len(user_books),
            "completed": len([b for b in user_books if b["status"] == "completed"]),
            "reading": len([b for b in user_books if b["status"] == "reading"]),
            "want_to_read": len([b for b in user_books if b["status"] == "want-to-read"])
        }

    def get_highlights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all highlights for a specific book and user"""
        highlights = [highlight for highlight in MOCK_HIGHLIGHTS 
                     if highlight["book_id"] == book_id and highlight["user_id"] == user_id]
        return [_convert_string_to_datetime(highlight) for highlight in highlights]

    def add_highlight(self, highlight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new highlight for a user"""
        new_highlight = {
            "id": str(len(MOCK_HIGHLIGHTS) + 1),
            **highlight_data,
            "user_id": user_id,
            "date_created": datetime.now(),
            "type": highlight_data.get("type", "general")  # Default to "general" if not specified
        }
        
        MOCK_HIGHLIGHTS.append(new_highlight)
        return new_highlight

    def get_insights_by_book_id(self, book_id: str, user_id: str) -> List[Dict[str, Any]]:
        """Get all AI insights for a specific book and user"""
        insights = [insight for insight in MOCK_AI_INSIGHTS 
                   if insight["book_id"] == book_id and insight["user_id"] == user_id]
        return [_convert_string_to_datetime(insight) for insight in insights]

    def add_insight(self, insight_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
        """Add a new AI insight for a user"""
        new_insight = {
            "id": str(len(MOCK_AI_INSIGHTS) + 1),
            **insight_data,
            "user_id": user_id,
            "date_generated": datetime.now()
        }
        
        MOCK_AI_INSIGHTS.append(new_insight)
        return new_insight 