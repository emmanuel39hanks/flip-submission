# ⚡ Flip - AI Esports Coach

> **Your AI-powered esports analytics and coaching platform** — Built for competitive teams to dominate the game.

## 🎯 What is Flip?

Flip is an AI-powered esports coaching platform that transforms **real-time match data** from GRID into **actionable strategic insights**. Whether you're scouting opponents, analyzing live matches, or making in-game calls, Flip gives your team the edge.

## ✨ Features

### 🔍 Scouting Reports
- **AI-Generated Reports**: Automated analysis of opponent teams using real GRID data
- **Champion Pool Analysis**: Identify comfort picks, ban targets, and exploit weaknesses
- **Visual Insights**: Champion images from Data Dragon, win rates, and performance metrics
- **PDF Export**: Print-ready reports for team briefings

### 🎮 Real-Time Head-to-Head
- **Oracle Predictor**: "What if" scenario analysis for Valorant (e.g., "What if we're down 3v5 with bomb planted?")
- **Live Win Rate Calculations**: Uses real team statistics to predict round outcomes
- **Strategic Recommendations**: AI explains when to save, retake, or force buy

### 🎙️ Discord Voice Integration
- **Tactical Callouts**: Send AI-generated voice messages to your Discord voice channel
- **OpenAI TTS**: Crystal-clear, natural-sounding voice with ultra-low latency
- **Reaction Commands**: Instant hype callouts (CLUTCH, ACE, NT, SHEESH)
- **Robust Connection**: Auto-reconnect handling for stable voice sessions

### 📊 Command Center Dashboard
- **Beautiful UI**: Glassmorphism, premium dark theme, and smooth animations
- **Team Management**: Organize your roster and track performance
- **Multi-Game Support**: LoL and Valorant with extensible architecture for CS2, Dota 2

## 🚀 Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL + Prisma ORM
- **Authentication**: Better Auth
- **APIs**: 
  - GRID Esports Data API
  - OpenAI & TTS
  - Riot Data Dragon
  - Discord.js
- **Voice**: @discordjs/voice, ffmpeg, OpenAI TTS

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/emmanuel30hanks/flip.git
   cd flip
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Fill in your API keys (see `.env.example` for required variables)

4. **Set up the database**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open [http://localhost:3000](http://localhost:3000)**

## 🎮 Usage

1. **Sign up** and create your team profile
2. **Create a Scouting Report**:
   - Search for an opponent team (e.g., "Gen.G")
   - Select game (LoL/Valorant)
   - Let AI generate insights
3. **Use the Oracle** for in-game predictions:
   - Navigate to Real-Time H2H
   - Select a scenario
   - Get AI-powered win probability and strategy
4. **Connect Discord** for live voice callouts:
   - Configure your Discord bot in Settings
   - Join a voice channel
   - Send tactical callouts with one click

## 🔑 Required API Keys

- **GRID API**: [Get your key](https://grid.gg)
- **Better Auth**: [Documentation](https://better-auth.com)
- **OpenAI**: [Get your key](https://platform.openai.com)
- **Discord Bot**: [Create a bot](https://discord.com/developers/applications)

## 🏆 Built For

This project was built for **Sky’s the Limit - Cloud9 x JetBrains Hackathon** to showcase the power of AI in competitive esports.

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

This is a hackathon project, but contributions are welcome! Feel free to open issues or submit PRs.

## 🙏 Acknowledgments

- **GRID** for providing real esports data
- **Riot Games** for Data Dragon assets
- **OpenAI** for AI Models and TTS
- **Better Auth** for authentication
- **Discord** for voice integration

---

**Made with ⚡ and ☕ by Emmanuel**
