# Quick Start Guide - RPC Omega with Supabase

## 5-Minute Setup

### 1. Create Supabase Project (2 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up (free)
2. Click "New Project"
3. Fill in:
   - **Name**: `rpc-omega`
   - **Password**: Create a strong password
   - **Region**: Choose closest to you
4. Wait for project to initialize

### 2. Get Your Credentials (1 minute)

1. In Supabase, go to **Settings → API**
2. Copy:
   - **Project URL** (e.g., `https://your-project.supabase.co`)
   - **anon public** key
3. Save these values

### 3. Create Database Table (1 minute)

1. In Supabase, go to **SQL Editor**
2. Click "New Query"
3. Paste this SQL:

```sql
CREATE TABLE IF NOT EXISTS servers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  address TEXT NOT NULL UNIQUE,
  client TEXT NOT NULL DEFAULT '1055101091504717924',
  discord TEXT NOT NULL DEFAULT '',
  slot TEXT NOT NULL DEFAULT '1000',
  masked TEXT NOT NULL DEFAULT '_masked',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_servers_address ON servers(address);

ALTER TABLE servers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read" ON servers FOR SELECT USING (true);
CREATE POLICY "Allow public write" ON servers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON servers FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow public delete" ON servers FOR DELETE USING (true);
```

4. Click "Run"

### 4. Configure Local Environment (1 minute)

Create `.env.local` in your project root:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
```

Replace with your actual values from Step 2.

### 5. Test It Works

```bash
# Restart your dev server
pnpm dev

# Test the API
curl http://localhost:3000/health

# Should return:
# {"status":"ok","database":"supabase","timestamp":"..."}
```

## Deploy to Vercel

### 1. Push to GitHub

```bash
git add .
git commit -m "Add Supabase integration"
git push
```

### 2. Add Secrets to Vercel

1. Go to your Vercel project → Settings → Environment Variables
2. Add:
   - `SUPABASE_URL`: Your Supabase URL
   - `SUPABASE_ANON_KEY`: Your Supabase key
3. Redeploy

### 3. Update MoonLoader Script

Change this line in your script:

```lua
-- OLD:
local var_1_3, var_1_4 = var_0_2.request("https://rpc-omega.vercel.app/server/" .. var_1_2)

-- NEW:
local var_1_3, var_1_4 = var_0_2.request("https://your-vercel-domain.vercel.app/server/" .. var_1_2)
```

## Verify Everything Works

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

### Restart and Verify Data Persists

```bash
# Stop the server (Ctrl+C)
# Restart it
pnpm dev

# Query the server again
curl http://localhost:3000/server/test.example.com:7777

# Data should still be there!
```

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "SUPABASE_URL not found" | Check `.env.local` exists and has correct values |
| "Table does not exist" | Run the SQL migration in Supabase SQL Editor |
| "Permission denied" | Make sure RLS policies are created (run the SQL again) |
| "Connection timeout" | Check internet connection and Supabase project is active |

## Next Steps

- ✅ Database is set up
- ✅ API is working
- ⬜ Add more servers via dashboard
- ⬜ Deploy to Vercel
- ⬜ Update MoonLoader script

For detailed help, see [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
