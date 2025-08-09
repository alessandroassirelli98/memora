import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Set your Supabase credentials (use environment variables or hardcode for testing)
# Load from .env.local
load_dotenv(".env.local")  # Or just `load_dotenv()` if .env or .env.local is present

# Supabase setup (only for authentication, not for data)
SUPABASE_URL = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Example user_id (replace with a real user ID from your auth.users table)
user_id = "b7b9d31b-59e8-4bd2-b55b-c5aa12b6f144"

# Example book data
book_data = {
    "user_id": user_id,
    "title": "Ikigai: Il metodo giapponese. Trovare il senso della vita per essere felici (Italian Edition)",
    "author": "Bettina Lemke",
    "status": "reading",
    # "metadata": {
    #     "totalHighlights": 4,
    #     "totalNotes": 1,
    #     "lastAccessed": "2024-06-01",
    #     "bookCoverUrl": "https://m.media-amazon.com/images/I/71jBip+hJlL._SY160.jpg",
    #     "source": "kindle",
    #     "url": "https://www.amazon.com/dp/B0CW1GN74P"
    # }
}

# Insert the book
try:
    book_resp = supabase.table("books").insert(book_data).execute()
    print(book_resp)
except Exception as e:
    print("Error:", e)

book_id = book_resp.data[0]["id"]
print("Inserted book with ID:", book_id)

# Example highlights
highlights = [
    {
        "book_id": book_id,
        "user_id": user_id,
        "text": "Highlight 1",
        "color": "yellow",
        "type": "highlight",
        "location": "107",
        "note": None,           # Always include all possible keys
        "page_number": None,
        "chapter": None
    },
    {
        "book_id": book_id,
        "user_id": user_id,
        "text": "Highlight 2",
        "color": "pink",
        "type": "highlight",
        "location": "112",
        "note": None,
        "page_number": None,
        "chapter": None
    }
]

# List all possible keys
all_keys = {"book_id", "user_id", "text", "color", "type", "location", "note", "page_number", "chapter"}

for h in highlights:
    for key in all_keys:
        if key not in h:
            h[key] = None

# Insert highlights
highlight_resp = supabase.table("highlights").insert(highlights).execute()
print("Inserted highlights:", highlight_resp.data)

# Query books
books = supabase.table("books").select("*").eq("user_id", user_id).execute()
print("Books for user:", books.data)

# Query highlights for the book
book_highlights = supabase.table("highlights").select("*").eq("book_id", book_id).execute()
print("Highlights for book:", book_highlights.data)