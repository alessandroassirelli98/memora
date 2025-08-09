from dotenv import load_dotenv

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from supabase import create_client, Client
import jwt
from datetime import datetime
from mock_data import (
    get_all_books,
    get_books_by_user_id, 
    get_book_by_id, 
    add_book, 
    update_book, 
    delete_book, 
    get_user_stats,
    get_highlights_by_book_id,
    get_insights_by_book_id,
    add_highlight,
    add_insight
)

app = FastAPI(title="ReadWise Clone API", version="1.0.0")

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

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Security
security = HTTPBearer()

# Pydantic models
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

# Authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        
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
    return {"message": "ReadWise Clone API"}

@app.get("/books", response_model=List[Book])
async def get_books(user_id: str = Depends(get_current_user)):
    """Get all books for the authenticated user"""
    try:
        # Use mock data instead of database query
        books = get_all_books()
        return books
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/books", response_model=Book)
async def create_book(book: BookCreate, user_id: str = Depends(get_current_user)):
    """Create a new book for the authenticated user"""
    try:
        book_data = book.dict()
        # Use mock data instead of database insert
        new_book = add_book(book_data, user_id)
        return new_book
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/book/details", response_model=Book)
async def get_book_detail(book_id: str, user_id: str = Depends(get_current_user)):
    """Get complete book details including highlights and insights"""
    try:
        # Get book details
        book = get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        return book
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Highlights endpoints
@app.get("/book/highlights", response_model=List[Highlight])
async def get_highlights(
    book_id: str,
    user_id: str = Depends(get_current_user)
):
    """Get all highlights for a specific book"""
    try:
        # First verify the book belongs to the user
        book = get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Get highlights for this book
        highlights = get_highlights_by_book_id(book_id, user_id)
        return highlights
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Insights endpoints
@app.get("/book/insights", response_model=List[AIInsight])
async def get_insights(
    book_id: str,
    user_id: str = Depends(get_current_user)
):
    """Get all insights for a specific book"""
    try:
        # First verify the book belongs to the user
        book = get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Get insights for this book
        insights = get_insights_by_book_id(book_id, user_id)
        return insights
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    
@app.post("/book/highlights", response_model=Highlight)
async def create_highlight(
    highlight_data: HighlightCreate,
    book_id: str,
    user_id: str = Depends(get_current_user)
):
    """Create a new highlight for a book"""
    try:
        # First verify the book belongs to the user
        book = get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Add the highlight
        highlight_dict = highlight_data.dict()
        highlight_dict["book_id"] = book_id
        new_highlight = add_highlight(highlight_dict, user_id)
        return new_highlight
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI Insights endpoints
@app.post("/books/insights", response_model=AIInsight)
async def create_insight(book_id: str, insight_data: dict, user_id: str = Depends(get_current_user)):
    """Create a new AI insight for a book"""
    try:
        # First verify the book belongs to the user
        book = get_book_by_id(book_id, user_id)
        if not book:
            raise HTTPException(status_code=404, detail="Book not found")
        
        # Add the insight
        insight_data["book_id"] = book_id
        new_insight = add_insight(insight_data, user_id)
        return new_insight
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
