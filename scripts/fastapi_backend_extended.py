from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
from supabase import create_client, Client
import jwt
from datetime import datetime
from openai import OpenAI

app = FastAPI(title="ReadWise Clone API Extended", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Supabase setup
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_ANON_KEY")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# OpenAI setup (optional - for AI insights)
openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY")) if os.getenv("OPENAI_API_KEY") else None

# Security
security = HTTPBearer()

# Pydantic models
class HighlightCreate(BaseModel):
    text: str
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    color: str = "yellow"

class HighlightUpdate(BaseModel):
    text: Optional[str] = None
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    color: Optional[str] = None

class Highlight(BaseModel):
    id: str
    book_id: str
    text: str
    note: Optional[str] = None
    page_number: Optional[int] = None
    chapter: Optional[str] = None
    color: str
    date_created: datetime
    user_id: str

class AIInsightCreate(BaseModel):
    book_id: str
    type: str
    title: str
    content: str

class AIInsight(BaseModel):
    id: str
    book_id: str
    type: str
    title: str
    content: str
    date_generated: datetime
    user_id: str

# Authentication dependency
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SUPABASE_JWT_SECRET, algorithms=["HS256"])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return user_id
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

# Highlight routes
@app.get("/books/{book_id}/highlights", response_model=List[Highlight])
async def get_highlights(book_id: str, user_id: str = Depends(get_current_user)):
    """Get all highlights for a specific book"""
    try:
        # Verify book belongs to user
        book_response = supabase.table("books").select("id").eq("id", book_id).eq("user_id", user_id).execute()
        if not book_response.data:
            raise HTTPException(status_code=404, detail="Book not found")
        
        response = supabase.table("highlights").select("*").eq("book_id", book_id).eq("user_id", user_id).order("date_created", desc=True).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/books/{book_id}/highlights", response_model=Highlight)
async def create_highlight(book_id: str, highlight: HighlightCreate, user_id: str = Depends(get_current_user)):
    """Create a new highlight for a book"""
    try:
        # Verify book belongs to user
        book_response = supabase.table("books").select("id").eq("id", book_id).eq("user_id", user_id).execute()
        if not book_response.data:
            raise HTTPException(status_code=404, detail="Book not found")
        
        highlight_data = highlight.dict()
        highlight_data["book_id"] = book_id
        highlight_data["user_id"] = user_id
        highlight_data["date_created"] = datetime.now().isoformat()
        
        response = supabase.table("highlights").insert(highlight_data).execute()
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/highlights/{highlight_id}", response_model=Highlight)
async def update_highlight(highlight_id: str, highlight_update: HighlightUpdate, user_id: str = Depends(get_current_user)):
    """Update a specific highlight"""
    try:
        update_data = {k: v for k, v in highlight_update.dict().items() if v is not None}
        
        response = supabase.table("highlights").update(update_data).eq("id", highlight_id).eq("user_id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Highlight not found")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/highlights/{highlight_id}")
async def delete_highlight(highlight_id: str, user_id: str = Depends(get_current_user)):
    """Delete a specific highlight"""
    try:
        response = supabase.table("highlights").delete().eq("id", highlight_id).eq("user_id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Highlight not found")
        return {"message": "Highlight deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# AI Insights routes
@app.get("/books/{book_id}/ai-insights", response_model=List[AIInsight])
async def get_ai_insights(book_id: str, user_id: str = Depends(get_current_user)):
    """Get all AI insights for a specific book"""
    try:
        # Verify book belongs to user
        book_response = supabase.table("books").select("id").eq("id", book_id).eq("user_id", user_id).execute()
        if not book_response.data:
            raise HTTPException(status_code=404, detail="Book not found")
        
        response = supabase.table("ai_insights").select("*").eq("book_id", book_id).eq("user_id", user_id).order("date_generated", desc=True).execute()
        return response.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/books/{book_id}/generate-insights")
async def generate_ai_insights(book_id: str, user_id: str = Depends(get_current_user)):
    """Generate AI insights for a book based on its highlights"""
    try:
        # Verify book belongs to user and get book details
        book_response = supabase.table("books").select("*").eq("id", book_id).eq("user_id", user_id).execute()
        if not book_response.data:
            raise HTTPException(status_code=404, detail="Book not found")
        
        book = book_response.data[0]
        
        # Get highlights for the book
        highlights_response = supabase.table("highlights").select("text, note").eq("book_id", book_id).eq("user_id", user_id).execute()
        highlights = highlights_response.data
        
        if not highlights:
            raise HTTPException(status_code=400, detail="No highlights found for this book")
        
        # Prepare highlights text for AI
        highlights_text = "\n\n".join([
            f"Highlight: {h['text']}" + (f"\nNote: {h['note']}" if h.get('note') else "")
            for h in highlights
        ])
        
        insights = []
        
        if openai_client:
            # Generate different types of insights using OpenAI
            insight_types = [
                {
                    "type": "summary",
                    "title": "Key Insights Summary",
                    "prompt": f"Based on these highlights from '{book['title']}' by {book['author']}, provide a comprehensive summary of the key insights:\n\n{highlights_text}"
                },
                {
                    "type": "themes",
                    "title": "Main Themes",
                    "prompt": f"Identify and explain the main themes from these highlights from '{book['title']}':\n\n{highlights_text}"
                },
                {
                    "type": "actionable",
                    "title": "Actionable Takeaways",
                    "prompt": f"Extract actionable takeaways and practical advice from these highlights from '{book['title']}':\n\n{highlights_text}"
                }
            ]
            
            for insight_type in insight_types:
                try:
                    response = openai_client.chat.completions.create(
                        model="gpt-3.5-turbo",
                        messages=[
                            {"role": "system", "content": "You are a helpful assistant that analyzes book highlights and provides insightful summaries."},
                            {"role": "user", "content": insight_type["prompt"]}
                        ],
                        max_tokens=500,
                        temperature=0.7
                    )
                    
                    content = response.choices[0].message.content
                    
                    # Save insight to database
                    insight_data = {
                        "book_id": book_id,
                        "user_id": user_id,
                        "type": insight_type["type"],
                        "title": insight_type["title"],
                        "content": content,
                        "date_generated": datetime.now().isoformat()
                    }
                    
                    db_response = supabase.table("ai_insights").insert(insight_data).execute()
                    insights.append(db_response.data[0])
                    
                except Exception as e:
                    print(f"Error generating {insight_type['type']} insight: {e}")
                    continue
        else:
            # Fallback: Generate mock insights if OpenAI is not available
            mock_insights = [
                {
                    "type": "summary",
                    "title": "Key Insights Summary",
                    "content": f"Based on your highlights from '{book['title']}', the main insights revolve around the core concepts you've captured. These highlights demonstrate your engagement with the key themes and ideas presented by {book['author']}."
                },
                {
                    "type": "themes",
                    "title": "Main Themes",
                    "content": "The highlighted passages reveal several recurring themes that appear to be central to your understanding of this book. These themes interconnect to form a comprehensive framework for the book's main message."
                }
            ]
            
            for mock_insight in mock_insights:
                insight_data = {
                    "book_id": book_id,
                    "user_id": user_id,
                    "type": mock_insight["type"],
                    "title": mock_insight["title"],
                    "content": mock_insight["content"],
                    "date_generated": datetime.now().isoformat()
                }
                
                db_response = supabase.table("ai_insights").insert(insight_data).execute()
                insights.append(db_response.data[0])
        
        return {"message": f"Generated {len(insights)} AI insights", "insights": insights}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/ai-insights/{insight_id}")
async def delete_ai_insight(insight_id: str, user_id: str = Depends(get_current_user)):
    """Delete a specific AI insight"""
    try:
        response = supabase.table("ai_insights").delete().eq("id", insight_id).eq("user_id", user_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="AI insight not found")
        return {"message": "AI insight deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
