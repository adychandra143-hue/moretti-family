# Moretti Family — Public Website & Discord Sync (v5)

> *"Family first. Everything else is business."*

## Updated Family Tree Structure
- **Founder Line:** `Cllein Moretti` → `Gaken Moretti` → `Winter`, `Summer`, `Bren`, `Rich`, `Tram`, `Rai`, and `Pasipik` (centered anchor).
- **Co-Founder Line:** `Iyennie Moretti` → `Yoshi`, `Andi`, `Denver`, and `Aje` (centered anchor).

## Syncing Discord Profiles (`sync-discord.js`)
All all 14 Discord User IDs are already saved in `roster.json` (`discordId` field).
1. Install dependencies: `npm install`
2. Run the sync script with your bot token and Discord server ID:
   ```bash
   DISCORD_BOT_TOKEN="your_token" DISCORD_GUILD_ID="your_server_id" npm run sync
   ```
3. Commit and push the updated `roster.json` to GitHub (`git add roster.json && git commit -m "Sync Discord profiles" && git push`).
