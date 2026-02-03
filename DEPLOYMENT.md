# Vercel Deployment Guide

## Prerequisites

1. **Database**: Set up a PostgreSQL database (recommended: [Neon](https://neon.tech) or [Supabase](https://supabase.com))
2. **API Keys**: Have all your API keys ready (see `.env.example`)

## Deployment Steps

### 1. Install Vercel CLI (Optional)
```bash
npm i -g vercel
```

### 2. Connect to Vercel
- Go to [vercel.com](https://vercel.com)
- Import your GitHub repository
- Select "Next.js" as the framework preset

### 3. Environment Variables
Add these to your Vercel project settings:

**Database**
- `DATABASE_URL` - Your PostgreSQL connection string

**Authentication (Better Auth)**
- `BETTER_AUTH_SECRET` - Generate with `openssl rand -base64 32`
- `BETTER_AUTH_URL` - Your production URL (e.g., `https://your-app.vercel.app`)
- `NEXT_PUBLIC_APP_URL` - Same as above

**APIs**
- `GRID_API_KEY`
- `OPENAI_API_KEY`

**Discord (Optional)**
- `DISCORD_BOT_TOKEN`
- `DISCORD_CLIENT_ID`
- `DISCORD_CLIENT_SECRET`
- `DISCORD_GUILD_ID`

**ElevenLabs (Optional)**
- `ELEVENLABS_API_KEY` - Only if using ElevenLabs instead of OpenAI TTS

### 4. Build Settings
Vercel will auto-detect Next.js. If needed, configure:
- **Build Command**: `prisma generate && next build`
- **Output Directory**: `.next`
- **Install Command**: `npm install`

### 5. Deploy
```bash
vercel --prod
```

Or push to your main branch for automatic deployment.

## Post-Deployment

1. **Database Migration**: Run Prisma migrations via Vercel CLI or set up a migration pipeline
2. **Test**: Visit your deployment URL and test all features
3. **Discord Bot**: Update your Discord bot's webhook URLs to point to your production domain

## Troubleshooting

**Build Fails on Prisma**
- Ensure `DATABASE_URL` is set in environment variables
- Check that `postinstall` script runs `prisma generate`

**Discord Bot Not Working**
- Verify bot token is correct
- Ensure voice channel permissions are set
- Check Vercel function timeout limits (Discord voice may need longer timeouts)

**GRID API Errors**
- Confirm API key is valid
- Check rate limits

---

**Your app should now be live! 🚀**
