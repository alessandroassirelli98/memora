# Supabase Setup Guide

## Current Issue
Your app is experiencing a "Failed to fetch" error when trying to connect to Supabase. This is because the Supabase project URL `https://zasqykdbyxvlcocsmpmn.supabase.co` is not accessible.

## Solutions

### Option 1: Create a New Supabase Project (Recommended)

1. **Go to [supabase.com](https://supabase.com)** and sign in to your account
2. **Click "New Project"**
3. **Fill in the project details:**
   - Name: `readwise-clone` (or any name you prefer)
   - Database Password: Choose a strong password
   - Region: Select the closest region to you
4. **Click "Create new project"**
5. **Wait for the project to be created** (this may take a few minutes)

### Get Your Project Credentials

1. **Go to your project dashboard**
2. **Click on "Settings" in the left sidebar**
3. **Click on "API"**
4. **Copy the following values:**
   - **Project URL** (looks like: `https://xxxxxxxxxxxxx.supabase.co`)
   - **anon public** key (starts with `eyJ...`)

### Update Your Environment Variables

1. **Open your `.env.local` file**
2. **Replace the existing values with your new credentials:**

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-new-project-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-new-anon-key
```

3. **Save the file**

### Set Up Your Database Schema

1. **Go to the SQL Editor in your Supabase dashboard**
2. **Run the SQL scripts from your `scripts/` folder:**
   - `create_books_table.sql`
   - `create_highlights_table.sql`

### Option 2: Use Local Development (Alternative)

If you want to continue development without Supabase for now:

1. **Comment out Supabase-related code temporarily**
2. **Use mock data for development**
3. **Re-enable Supabase when you're ready to deploy**

## Testing the Connection

After updating your credentials:

1. **Restart your development server:**
   ```bash
   npm run dev
   ```

2. **Check the browser console** for any remaining errors

3. **Try to sign up/sign in** to test the authentication

## Common Issues

- **"Could not resolve host"**: The project URL is incorrect or the project was deleted
- **"Invalid API key"**: The anon key is incorrect
- **"CORS error"**: Make sure your project URL is correct and the project is active

## Need Help?

If you continue to have issues:

1. **Check the Supabase status page**: [status.supabase.com](https://status.supabase.com)
2. **Verify your project is active** in the Supabase dashboard
3. **Check the browser console** for more detailed error messages
4. **Try creating a fresh project** if the current one seems corrupted 