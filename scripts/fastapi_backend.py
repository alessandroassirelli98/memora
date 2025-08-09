from dotenv import load_dotenv
import argparse
import os

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
import jwt
from datetime import datetime

# Import our normalized interfaces and repositories
from interfaces import (
    BookCreate, BookUpdate, Book, HighlightCreate, Highlight, 
    AIInsight, BookDetail, DataRepository
)
from mock_repository import MockDataRepository
from database_repository import DatabaseRepository

app = FastAPI(title="ThinkInk API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load from .env.local
load_dotenv(".env.local")  # Or just `load_dotenv()` if .env or .env.local is present

# Supabase setup (only for authentication, not for data)
SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

# Security
security = HTTPBearer(auto_error=False)  # Don't auto-raise error if no token

# Global repository instance
repository: DataRepository = None

def get_repository() -> DataRepository:
    """Get the current repository instance"""
    return repository

def get_jwt_token_from_credentials(credentials: HTTPAuthorizationCredentials) -> str:
    """Extract JWT token from authorization credentials"""
    if not credentials:
        return None
    return credentials.credentials

# Authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    # Check if we're in development mode
    dev_mode = os.getenv("DEV_MODE", "false").lower() == "true"
    
    # If no credentials provided and we're in development mode, use a default user
    if not credentials and (dev_mode or not SUPABASE_JWT_SECRET):
        print("Warning: No authentication credentials provided. Using default user for development.")
        return "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"  # Default user ID from mock data
    
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication credentials required",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    try:
        token = credentials.credentials
        
        # Check if JWT secret is configured
        if not SUPABASE_JWT_SECRET:
            # If no JWT secret is configured, try to decode without validation for development
            print("Warning: SUPABASE_JWT_SECRET not configured. Using unverified token for development.")
            try:
                unverified_payload = jwt.decode(token, options={"verify_signature": False})
                user_id = unverified_payload.get("sub")
                if user_id:
                    return user_id
                else:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="Invalid token format",
                        headers={"WWW-Authenticate": "Bearer"},
                    )
            except jwt.PyJWTError as e:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid token format",
                    headers={"WWW-Authenticate": "Bearer"},
                )
        
        # First, decode without validation to get the audience
        unverified_payload = jwt.decode(token, options={"verify_signature": False})
        audience = unverified_payload.get("aud")
        
        # Now decode with proper validation using the audience from the token
        payload = jwt.decode(
            token, 
            SUPABASE_JWT_SECRET, 
            algorithms=["HS256"],
            audience=audience  # Use the audience from the token
        )
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user_id
    except jwt.PyJWTError as e:
        print(f"JWT decode error: {e}")  # For debugging
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Routes
@app.get("/")
async def root():
    return {"message": "ThinkInk API"}

@app.get("/books", response_model=List[Book])
async def get_books(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get all books for the authenticated user using JWT"""
    try:
        # Check if we're in development mode
        dev_mode = os.getenv("DEV_MODE", "false").lower() == "true"
        
        # If no credentials provided and we're in development mode, use mock data
        if not credentials and dev_mode:
            print("Warning: No JWT credentials provided. Using mock data for development.")
            repo = get_repository()
            default_user_id = "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"
            books = repo.get_all_books(default_user_id)
            return books
        
        if not credentials:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication credentials required",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        # Extract JWT token
        jwt_token = get_jwt_token_from_credentials(credentials)
        
        # Get user ID from JWT (for verification)
        user_id = await get_current_user(credentials)
        
        # Use the new JWT authentication method
        repo = get_repository()
        if hasattr(repo, 'get_user_books_with_jwt'):
            # Use the new JWT method for DatabaseRepository
            books = repo.get_user_books_with_jwt(user_id, jwt_token)
        else:
            # Fallback for MockRepository
            books = repo.get_all_books(user_id)
        
        return books
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/books", response_model=Book)
async def create_book(book: BookCreate, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Create a new book for the authenticated user"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        book_data = book.dict()
        new_book = repo.add_book(book_data, user_id)
        return new_book
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/book/details", response_model=Book)
async def get_book_detail(book_id: str, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get complete book details including highlights and insights"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        book = repo.get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        return book
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Highlights endpoints
@app.get("/book/highlights", response_model=List[Highlight])
async def get_highlights(
    book_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get all highlights for a specific book"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        # First verify the book belongs to the user
        book = repo.get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Get highlights for this book
        highlights = repo.get_highlights_by_book_id(book_id, user_id)
        return highlights
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Insights endpoints
@app.get("/book/insights", response_model=List[AIInsight])
async def get_insights(
    book_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Get all insights for a specific book"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        # First verify the book belongs to the user
        book = repo.get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Get insights for this book
        insights = repo.get_insights_by_book_id(book_id, user_id)
        return insights
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post("/book/highlights", response_model=Highlight)
async def create_highlight(
    highlight_data: HighlightCreate,
    book_id: str,
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    """Create a new highlight for a book"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        # First verify the book belongs to the user
        book = repo.get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Add the highlight
        highlight_dict = highlight_data.dict()
        highlight_dict["book_id"] = book_id
        new_highlight = repo.add_highlight(highlight_dict, user_id)
        return new_highlight
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI Insights endpoints
@app.post("/books/insights", response_model=AIInsight)
async def create_insight(book_id: str, insight_data: dict, credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Create a new AI insight for a book"""
    try:
        # Get user ID from JWT
        user_id = await get_current_user(credentials)
        
        repo = get_repository()
        # First verify the book belongs to the user
        book = repo.get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Add the insight
        insight_data["book_id"] = book_id
        new_insight = repo.add_insight(insight_data, user_id)
        return new_insight
    except HTTPException:
        raise  # Re-raise HTTP exceptions
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def main():
    """Main function to run the FastAPI server with command line arguments"""
    parser = argparse.ArgumentParser(description="ThinkInk API Server")
    parser.add_argument(
        "--use-mock", 
        action="store_true", 
        help="Use mock data instead of database"
    )
    parser.add_argument(
        "--dev-mode", 
        action="store_true", 
        help="Run in development mode (bypasses authentication if no JWT secret configured)"
    )
    parser.add_argument(
        "--host", 
        default="0.0.0.0", 
        help="Host to bind to (default: 0.0.0.0)"
    )
    parser.add_argument(
        "--port", 
        type=int, 
        default=8000, 
        help="Port to bind to (default: 8000)"
    )
    
    args = parser.parse_args()
    
    # Initialize the appropriate repository
    global repository
    if args.use_mock:
        print("Using mock data repository")
        repository = MockDataRepository()
    else:
        print("Using database repository")
        repository = DatabaseRepository()
    
    # Set development mode
    if args.dev_mode:
        print("Running in development mode")
        os.environ["DEV_MODE"] = "true"
    
    # Run the server
    import uvicorn
    uvicorn.run(app, host=args.host, port=args.port)

if __name__ == "__main__":
    main()
