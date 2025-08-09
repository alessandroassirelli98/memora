#!/usr/bin/env python3
"""
Demonstrate the difference between anon key and service role key with RLS
"""

import os
import sys
from pathlib import Path
from supabase import create_client, Client

# Add parent directory to path and load env
parent_dir = Path(__file__).parent.parent
sys.path.append(str(parent_dir))

def load_env_file():
    """Load environment variables from .env.local file"""
    env_file = parent_dir / ".env.local"
    if env_file.exists():
        with open(env_file) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    os.environ[key] = value

def test_rls_behavior():
    """Test the difference between anon key and service role key"""
    
    load_env_file()
    
    supabase_url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
    anon_key = os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    service_key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    
    print("🔍 Testing RLS behavior with different keys...\n")
    
    # Test 1: Anon key (subject to RLS)
    print("1️⃣ Testing with ANON KEY (subject to RLS):")
    print("   Key type: Anonymous/Public")
    print("   RLS: ✅ Enforced")
    
    anon_client = create_client(supabase_url, anon_key)
    try:
        response = anon_client.table("books").select("*").execute()
        books = response.data if response.data else []
        print(f"   Result: {len(books)} books found")
        if len(books) == 0:
            print("   ❌ Empty result due to RLS policies")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print()
    
    # Test 2: Service role key (bypasses RLS)
    print("2️⃣ Testing with SERVICE ROLE KEY (bypasses RLS):")
    print("   Key type: Service Role (admin)")
    print("   RLS: ❌ Bypassed")
    
    service_client = create_client(supabase_url, service_key)
    try:
        response = service_client.table("books").select("*").execute()
        books = response.data if response.data else []
        print(f"   Result: {len(books)} books found")
        if len(books) > 0:
            print("   ✅ Data found! RLS was the issue")
            print("   Sample book:")
            book = books[0]
            for key, value in list(book.items())[:4]:  # Show first 4 fields
                print(f"     {key}: {value}")
        else:
            print("   📋 Table is genuinely empty")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    print("\n" + "="*50)
    print("🎯 CONCLUSION:")
    print("If service role key shows data but anon key doesn't,")
    print("then RLS policies are blocking anon access.")
    print("This is NORMAL and EXPECTED behavior for security!")

if __name__ == "__main__":
    test_rls_behavior()
