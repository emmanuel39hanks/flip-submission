## What you’re building (clean mental model)

**Flip Live Coach Feed → Discord Bot → Voice Channel TTS (read-aloud) + Text Channel (log)**

So when Flip generates a live insight (e.g., “They’re hitting B 70% after losing pistol”), it:

1. posts a short message into a Discord text channel, and
2. optionally reads it aloud in a Discord voice channel your team is in.

---

## MVP user flow (fast + not complicated)

### In Flip (web app)

1. Coach clicks **Connect Discord**
2. Selects:

   * Discord server
   * Text channel (for message log)
   * Voice channel (for read-aloud)
   * “Read aloud: ON/OFF”
3. Click **Save**

### During live match

* Flip pushes “Coach Feed” messages as events
* Discord receives them instantly
* Bot posts text + reads aloud (if enabled)

---

## How to do it technically (best approach)

### Option A (Recommended MVP): **Discord Bot + OAuth2**

You create a bot and install it into the team’s server.

**Pieces:**

* Flip backend (your server)
* Discord bot service (can be same server)
* DB table storing each team’s Discord config + tokens

**Why this is best:**

* You can post messages
* You can join voice and do TTS
* It’s a real integration, looks impressive to judges

---

## Discord requirements you’ll need

### 1) OAuth2 install flow

Use Discord OAuth2 so a coach can authorize Flip to:

* install the bot to a server (with correct permissions)
* select channels

### 2) Permissions your bot needs

* `Send Messages` (text channel)
* `Read Message History` (optional)
* `Connect` + `Speak` (voice channel)
* (Optional) `Use Voice Activity` or `Priority Speaker`

---

## Read-aloud (TTS) implementation choices

### Best (real voice): Generate audio → play in voice channel

Discord bots can’t just “use system TTS” reliably; the clean way is:

1. Flip generates a short audio file from text (TTS)
2. Bot streams that audio into the voice channel

**TTS provider options:**

* ElevenLabs / OpenAI TTS / Google / AWS Polly
  For hackathon, pick the easiest you already have access to.

### Ultra-simple fallback (still cool):

If voice is too much, do:

* **Text channel messages**
* * “coach command” like `/readlast` that joins voice and reads the latest message

---

## Message format that works in real comms

Keep it short + structured:

**Text channel example**

> **[LIVE] Anti-strat:** They hit B after losing pistol **72%** (last 20 rounds).
> **Call:** Stack B early, hold flank, save util for 0:45.
> **Confidence:** High

**Voice read-aloud (shortened)**

> “Live anti-strat. They hit B after losing pistol seventy-two percent. Stack B early. Confidence high.”

---

## Key design constraint (so it doesn’t annoy teams)

Add **cooldown + priority**:

* Don’t speak more than once every **10–15 seconds**
* Only read aloud **High** confidence items
* Allow “Do Not Disturb” toggle

This makes it feel professional, not spammy.

---

## Minimal data model (multi-tenant friendly)

Store per team/org:

* `discord_guild_id`
* `text_channel_id`
* `voice_channel_id`
* `read_aloud_enabled`
* `min_confidence_to_speak` (e.g., Medium/High)
* oauth tokens (encrypted) *or* just bot-installed + you only store IDs

---

## If you want the simplest build plan (1–2 days)

1. Create Discord bot (Discord Developer Portal)
2. Add “Connect Discord” OAuth install button in Flip
3. After install, show dropdowns for channels
4. Implement: POST `/integrations/discord/notify`
5. Bot posts to text channel
6. Add voice join + audio play (TTS) as step 2 after text works

---