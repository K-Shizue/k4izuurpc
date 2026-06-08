# Supabase Setup Guide

This guide will help you set up Supabase (PostgreSQL) for persistent data storage in the RPC Omega API.

## Step 1: Create a Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in the project details:
   - **Name**: `rpc-omega` (or any name you prefer)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose the region closest to your users
4. Click "Create new project" and wait for it to initialize (usually 1-2 minutes)

## Step 2: Get Your API Credentials

1. Once your project is created, go to **Settings → API**
2. You'll see:
   - **Project URL** (looks like `https://your-project.supabase.co`)
   - **anon public** key (this is your `SUPABASE_ANON_KEY`)
3. Copy both values and save them

## Step 3: Create the Database Table

### Option A: Using Supabase SQL Editor (Recommended)

1. In your Supabase project, go to **SQL Editor**
2. Click "New Query"
3. Copy and paste the SQL from `supabase/migrations/001_create_servers_table.sql`
4. Click "Run"

The table will be created with the following structure:
- `id`: Unique identifier (UUID)
- `address`: Server address (IP:PORT) - unique constraint
- `client`: Discord Application ID
- `discord`: Discord invite code
- `slot`: Maximum player slots
- `masked`: Mask keyword
- `created_at`: Timestamp when created
- `updated_at`: Timestamp when last updated

### Option B: Using Supabase CLI

```bash
# Install Supabase CLI
npm install -g supabase

# Link your project
supabase link --project-ref your-project-ref

# Run migrations
supabase migration up
```

## Step 4: Configure Environment Variables

### For Local Development

Create a `.env.local` file in the project root:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

Replace with your actual values from Step 2.

### For Vercel Deployment

1. Go to your Vercel project settings
2. Navigate to **Settings → Environment Variables**
3. Add two new variables:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_ANON_KEY`: Your Supabase anon key
4. Make sure they're set for all environments (Production, Preview, Development)

## Step 5: Test the Connection

### Local Testing

```bash
# Start the development server
pnpm dev

# Test the API
curl http://localhost:3000/health

# You should see:
# {"status":"ok","database":"supabase","timestamp":"2026-06-08T..."}
```

### Add a Test Server

```bash
curl -X POST http://localhost:3000/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "address": "test.example.com:7777",
    "client": "1055101091504717924",
    "discord": "test-code",
    "slot": "100",
    "masked": "_masked"
  }'
```

### Verify Data Persistence

1. Restart your server: `Ctrl+C` then `pnpm dev`
2. Query the server again:
   ```bash
   curl http://localhost:3000/server/test.example.com:7777
   ```
3. The data should still be there!

## Troubleshooting

### "SUPABASE_URL or SUPABASE_ANON_KEY not found"

- Make sure your `.env.local` file exists and has the correct values
- Restart your development server after adding environment variables
- Check that you copied the values correctly from Supabase dashboard

### "Table does not exist"

- Make sure you ran the SQL migration in Step 3
- Check that Row Level Security (RLS) is enabled on the table
- Verify the table name is `servers` (lowercase)

### "Permission denied" error

- Make sure RLS policies are created (they should be created by the SQL migration)
- Check that the `anon` role has SELECT, INSERT, UPDATE, DELETE permissions
- In Supabase, go to **Authentication → Policies** to verify

### Connection timeout

- Check your internet connection
- Make sure your Supabase project is active (not paused)
- Verify the Project URL is correct

## Database Schema Reference

```sql
CREATE TABLE servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address TEXT NOT NULL UNIQUE,
  client TEXT NOT NULL DEFAULT '1055101091504717924',
  discord TEXT NOT NULL DEFAULT '',
  slot TEXT NOT NULL DEFAULT '1000',
  masked TEXT NOT NULL DEFAULT '_masked',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints with Database

All endpoints now use Supabase:

- `GET /server/[IP:PORT]` - Get server configuration
- `GET /api/servers` - Get all servers
- `POST /api/servers` - Add/update server
- `DELETE /api/servers/[IP:PORT]` - Delete server
- `GET /health` - Check database status

## Fallback Behavior

If Supabase credentials are not configured:
- The API will use in-memory storage as a fallback
- Data will be lost when the server restarts
- A warning message will be logged at startup

## Next Steps

1. **Backup your data**: Use Supabase's backup feature for production
2. **Enable authentication**: Add user login to protect the dashboard
3. **Set up monitoring**: Enable Supabase logs to track API usage
4. **Scale your database**: Upgrade your Supabase plan if needed

## Support

For issues with Supabase:
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Discord Community](https://discord.supabase.com)

For issues with this project:
- Check the README.md for general setup
- Review the API documentation in the web dashboard
