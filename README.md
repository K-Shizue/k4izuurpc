# RPC Omega Clone - Discord RPC Configuration Server

A simple API server for managing Discord Rich Presence (RPC) configurations for SA-MP (GTA SA) servers. This project is designed to be easily deployed on Vercel and replaces the original `rpc-omega.vercel.app` functionality.

## Features

- **Simple REST API** - Get server configurations via `/server/[IP:PORT]`
- **Web Dashboard** - Manage server configurations through a user-friendly interface
- **Supabase Integration** - Persistent PostgreSQL database for reliable data storage
- **Easy Deployment** - Ready to deploy on Vercel with zero configuration
- **Fallback Storage** - In-memory storage as fallback if database is not configured

## Quick Start

### Local Development

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up Supabase (Optional but Recommended):**
   - Follow the [Supabase Setup Guide](./SUPABASE_SETUP.md)
   - Create a `.env.local` file with your Supabase credentials:
     ```env
     SUPABASE_URL=https://your-project.supabase.co
     SUPABASE_ANON_KEY=your-anon-key-here
     ```
   - If not configured, the app will use in-memory storage (data lost on restart)

3. **Start the development server:**
   ```bash
   pnpm dev
   ```

   The server will run on `http://localhost:3000`

4. **Access the dashboard:**
   - Open your browser to `http://localhost:3000`
   - Add server configurations using the form
   - View and manage all configured servers

### API Usage

#### Get Server Configuration

```bash
curl https://your-domain.vercel.app/server/127.0.0.1:7777
```

**Response:**
```json
{
  "client": "1055101091504717924",
  "discord": "YOUR_DISCORD_INVITE_CODE",
  "slot": "1000",
  "masked": "_masked"
}
```

#### Add/Update Server Configuration

```bash
curl -X POST https://your-domain.vercel.app/api/servers \
  -H "Content-Type: application/json" \
  -d '{
    "address": "127.0.0.1:7777",
    "client": "1055101091504717924",
    "discord": "YOUR_CODE",
    "slot": "1000",
    "masked": "_masked"
  }'
```

#### Get All Servers

```bash
curl https://your-domain.vercel.app/api/servers
```

#### Delete Server Configuration

```bash
curl -X DELETE https://your-domain.vercel.app/api/servers/127.0.0.1:7777
```

## Database Setup

This project supports **Supabase (PostgreSQL)** for persistent data storage. See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed instructions.

### Without Database (In-Memory Storage)

If you don't configure Supabase:
- Data is stored in server memory
- Data is lost when the server restarts
- Perfect for testing and development

### With Supabase (Recommended for Production)

- Data persists across server restarts
- Scalable PostgreSQL database
- Free tier available at [supabase.com](https://supabase.com)
- Easy integration with Vercel

## Deployment on Vercel

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/rpc-omega-clone.git
git push -u origin main
```

### Step 2: Configure Environment Variables (If Using Supabase)

1. In your Vercel project settings, go to **Settings → Environment Variables**
2. Add two variables:
   - `SUPABASE_URL`: Your Supabase project URL
   - `SUPABASE_ANON_KEY`: Your Supabase anon key
3. Save and redeploy

### Step 3: Deploy on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "New Project"
3. Select your GitHub repository
4. Add environment variables (if using Supabase)
5. Click "Deploy"

That's it! Vercel will automatically detect the Next.js/Express setup and deploy your application.

### Step 4: Update Your MoonLoader Script

In your MoonLoader script, change the Vercel URL from:
```lua
local var_1_3, var_1_4 = var_0_2.request("https://rpc-omega.vercel.app/server/" .. var_1_2)
```

To your new Vercel domain:
```lua
local var_1_3, var_1_4 = var_0_2.request("https://your-project-name.vercel.app/server/" .. var_1_2)
```

## Configuration

### Data Storage

**With Supabase:**
- Configurations are stored in PostgreSQL database
- Data persists across server restarts
- Accessible via Supabase dashboard

**Without Supabase (Fallback):**
- Configurations are stored in server memory
- Default servers defined in `server/index.ts`
- Data is lost when server restarts

### Adding Servers

You can add server configurations in three ways:

1. **Web Dashboard** - Use the form on the homepage
2. **API Endpoint** - POST request to `/api/servers`
3. **Direct Database** - Insert rows in Supabase (if using database)

### Understanding Configuration Fields

| Field | Description | Example |
|-------|-------------|---------|
| `address` | Server IP and port | `127.0.0.1:7777` |
| `client` | Discord Application ID | `1055101091504717924` |
| `discord` | Discord server invite code | `YOUR_CODE` |
| `slot` | Maximum player slots | `1000` |
| `masked` | Keyword for masked players | `_masked` |

## MoonLoader Script Integration

The MoonLoader script expects the API to return this JSON structure:

```json
{
  "client": "Discord App ID",
  "discord": "Discord invite code",
  "slot": "Max players",
  "masked": "Mask keyword"
}
```

These values are used to:
- **client**: Set a custom Discord Application ID for the RPC
- **discord**: Generate a "Join Discord" button link
- **slot**: Display the server's player capacity
- **masked**: Detect if a player's nickname contains this keyword (for privacy)

## Project Structure

```
rpc-omega-clone/
├── client/                 # Frontend (React + Tailwind)
│   ├── src/
│   │   ├── pages/
│   │   │   └── Home.tsx   # Dashboard page
│   │   └── ...
│   └── index.html
├── server/                 # Backend (Express)
│   └── index.ts           # API endpoints
├── package.json
└── README.md
```

## Building for Production

```bash
pnpm build
pnpm start
```

**Important:** Make sure environment variables are set before building:
```bash
export SUPABASE_URL=your-url
export SUPABASE_ANON_KEY=your-key
pnpm build
```

## Troubleshooting

### "Server not found" error in MoonLoader

This means the API returned a 404 status. Check that:
1. The server address format is correct: `IP:PORT`
2. The server is configured in the dashboard
3. The Vercel URL is correct in your script

### CORS errors

The API includes CORS headers to allow requests from any origin. If you still experience issues, check your browser console for specific error messages.

### Database Connection Issues

If you see "Failed to load servers" in the dashboard:
1. Check that `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set correctly
2. Verify your Supabase project is active (not paused)
3. Check the browser console for detailed error messages
4. See [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for troubleshooting

### Changes not appearing

If you're using in-memory storage:
- Changes are lost when the server restarts
- Set up Supabase for persistent storage

If you're using Supabase:
- Check that the `servers` table exists in your database
- Verify Row Level Security (RLS) policies are enabled
- Check Supabase logs for database errors

## Future Enhancements

- [ ] User authentication and dashboard protection
- [ ] Server status monitoring and health checks
- [ ] Analytics dashboard with usage statistics
- [ ] Bulk import/export (JSON/CSV)
- [ ] Server groups and categories
- [ ] Automatic backups and data export
- [ ] Rate limiting and API key management

## License

MIT

## Changelog

### v1.1.0 - Supabase Integration
- Added Supabase PostgreSQL database support
- Persistent data storage across server restarts
- Fallback in-memory storage when database not configured
- Health check endpoint (`/health`)
- Comprehensive setup guide

### v1.0.0 - Initial Release
- REST API for server configurations
- Web dashboard for management
- Vercel deployment ready

## Support

For issues or questions:
- Check [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for database setup help
- Review the API documentation in the web dashboard
- Open an issue on GitHub

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

---

**Note:** This is a clone/replacement for the original `rpc-omega.vercel.app`. It provides the same API functionality with an easy-to-use management dashboard and persistent database storage.
