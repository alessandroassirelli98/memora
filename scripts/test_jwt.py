import os
import jwt
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET")

def test_jwt_decode():
    """Test JWT decoding with a sample token"""
    # This is just for testing - you'll need a real token from your frontend
    print(f"JWT Secret available: {'Yes' if SUPABASE_JWT_SECRET else 'No'}")
    
    if not SUPABASE_JWT_SECRET:
        print("ERROR: SUPABASE_JWT_SECRET environment variable not set!")
        print("Please set it to your Supabase JWT secret from the dashboard.")
        return
    
    print("JWT Secret length:", len(SUPABASE_JWT_SECRET))
    print("First 10 characters:", SUPABASE_JWT_SECRET[:10] + "...")

if __name__ == "__main__":
    test_jwt_decode() 