# Flip - AI Esports Coach | Submission Script

## 🎬 Devpost Submission Text

**About Flip:**
Your AI-powered esports coaching platform — built for competitive teams to dominate.

**Description:**

Flip is an AI esports coach that transforms real-time match data into actionable strategic insights. We built it to solve a critical problem: **coaches don't have time to analyze hours of opponent footage before scrims.**

Instead of spending 4+ hours manually reviewing VODs, teams can now:
- Generate AI scouting reports in **under 60 seconds**
- Get live win-probability predictions during matches
- Send tactical callouts to Discord voice channels with **AI voice**

### What We Built

1. **AI Scouting Reports** 
   - Pulls real data from GRID (Gen.G, T1, Cloud9, etc.)
   - Analyzes champion pools, vision scores, first blood rates
   - Exports print-ready PDFs for team briefings

2. **Oracle Predictor** (Real-Time Scenarios)
   - "What if we're 3v5 with bomb planted?"
   - Uses **real team win rates** from GRID to calculate probabilities
   - Recommends save/retake/force with AI reasoning

3. **Discord Voice Integration**
   - Sends **OpenAI TTS callouts** to Discord voice channels
   - Tactical commands: "Enemy down mid!", "Rotate A!"
   - Hype reactions: "CLUTCH!", "ACE!", "SHEESH!"

### Tech Stack

- **Next.js 15** (App Router, Server Actions)
- **GRID API** (Real esports data)
- **OpenAI GPT-4 & TTS** (Analysis + Voice)
- **Discord.js** (Voice integration)
- **Prisma + PostgreSQL** (Data persistence)
- **Better Auth** (Authentication)

### Challenges We Faced

1. **GRID API Complexity**: Different games (LoL, Valorant) have different schemas. We built a dynamic query system to handle this.
2. **Discord Voice Stability**: Socket closures were killing our bot. We implemented auto-reconnect with connection monitoring.
3. **Real-Time TTS Latency**: Switched from ElevenLabs to OpenAI's new TTS for sub-500ms latency.

### What's Next

- Add CS2 and Dota 2 support
- Live match tracking with auto-generated callouts
- Team analytics dashboard (practice vs. scrim performance)
- Mobile app for coaches to access reports on the go

### Try It

- **Live Demo**: [your-demo-url]
- **GitHub**: [your-github-url]
- **Video**: [your-video-url]

---

## 📋 Submission Checklist

- [x] Project Title: "Flip - AI Esports Coach"
- [x] Tagline: "Your AI-powered esports coaching platform"
- [x] Description: See above
- [x] Built With: Next.js, GRID API, OpenAI, Discord.js, PostgreSQL
- [x] Try It: [Demo URL]
- [x] Video: [Video URL]
- [x] GitHub: [Repo URL]

## 🎯 Key Points to Emphasize

1. **Real Data**: We use GRID's official API (not mock data)
2. **Instant Value**: Scouting reports in 60 seconds vs. 4+ hours manually
3. **Production-Ready**: Real Discord bot, real voice integration, real AI
4. **Multi-Game**: Works for LoL, Valorant (extensible to CS2, Dota 2)

## 💡 Judging Criteria Alignment

**Innovation**: AI voice coaching + real-time scenario prediction is unique
**Execution**: Fully functional Discord bot, real API integrations, polished UI
**Usefulness**: Directly helps teams prepare faster and make better in-game decisions
**Design**: Command center aesthetic, glassmorphism, premium dark theme

---

**Good luck! 🚀**
