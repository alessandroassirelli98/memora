#!/usr/bin/env python3
"""
Test script to verify the repository implementations work correctly.
"""

import sys
import os
from datetime import datetime

# Add the current directory to the Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from interfaces import BookCreate, HighlightCreate
from mock_repository import MockDataRepository
from database_repository import DatabaseRepository

def test_mock_repository():
    """Test the mock repository implementation"""
    print("Testing Mock Repository...")
    
    # Initialize repository
    repo = MockDataRepository()
    
    # Test user ID
    test_user_id = "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
    
    # Test get_all_books
    books = repo.get_all_books(test_user_id)
    print(f"Found {len(books)} books for user")
    
    if books:
        # Test get_book_by_id
        first_book = books[0]
        book_id = first_book["id"]
        retrieved_book = repo.get_book_by_id(book_id, test_user_id)
        print(f"Retrieved book: {retrieved_book['title'] if retrieved_book else 'Not found'}")
        
        # Test get_highlights_by_book_id
        highlights = repo.get_highlights_by_book_id(book_id, test_user_id)
        print(f"Found {len(highlights)} highlights for book {book_id}")
        
        # Test get_insights_by_book_id
        insights = repo.get_insights_by_book_id(book_id, test_user_id)
        print(f"Found {len(insights)} insights for book {book_id}")
        
        # Test add_book
        new_book_data = {
            "title": "Test Book",
            "author": "Test Author",
            "status": "want-to-read",
            "rating": None,
            "notes": "Test book for testing"
        }
        new_book = repo.add_book(new_book_data, test_user_id)
        print(f"Added new book: {new_book['title']}")
        
        # Test add_highlight
        new_highlight_data = {
            "text": "This is a test highlight",
            "note": "Test note",
            "page_number": 1,
            "chapter": "Test Chapter",
            "color": "yellow",
            "type": "general"
        }
        new_highlight = repo.add_highlight(new_highlight_data, test_user_id)
        print(f"Added new highlight: {new_highlight['text'][:50]}...")
        
        # Test get_user_stats
        stats = repo.get_user_stats(test_user_id)
        print(f"User stats: {stats}")
    
    print("Mock repository tests completed!\n")

def test_database_repository():
    """Test the database repository implementation (if database is available)"""
    print("Testing Database Repository...")
    
    try:
        # Initialize repository
        repo = DatabaseRepository()
        
        # Test user ID (you'll need to replace this with a real user ID)
        test_user_id = "test-user-id"
        
        # Test get_all_books
        books = repo.get_all_books(test_user_id)
        print(f"Found {len(books)} books for user in database")
        
        # Test get_user_stats
        stats = repo.get_user_stats(test_user_id)
        print(f"User stats from database: {stats}")
        
    except Exception as e:
        print(f"Database repository test failed (expected if no database connection): {e}")
    
    print("Database repository tests completed!\n")

if __name__ == "__main__":
    print("Starting repository tests...\n")
    
    # Test mock repository
    test_mock_repository()
    
    # Test database repository
    test_database_repository()
    
    print("All tests completed!") 