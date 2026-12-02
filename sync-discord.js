import fs from 'fs';
import { Client, GatewayIntentBits } from 'discord.js';

const TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.DISCORD_GUILD_ID;

if (!TOKEN || !GUILD_ID) {
  console.error('Missing DISCORD_BOT_TOKEN or DISCORD_GUILD_ID environment variables.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences
  ]
});

function mapStatus(raw) {
  if (raw === 'online') return 'Online';
  if (raw === 'idle') return 'Idle';
  if (raw === 'dnd') return 'Do Not Disturb';
  return 'Offline';
}

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag} — syncing Moretti roster...`);
  const guild = await client.guilds.fetch(GUILD_ID);
  await guild.members.fetch({ withPresences: true });

  const roster = JSON.parse(fs.readFileSync('./roster.json', 'utf8'));

  for (const [key, profile] of Object.entries(roster)) {
    if (!profile.discordId) continue;
    try {
      const member = await guild.members.fetch({ user: profile.discordId, force: true });
      const user = await client.users.fetch(profile.discordId, { force: true });

      // Sync Avatar & Banner
      const avatarUrl = member.displayAvatarURL({ extension: 'png', size: 512 });
      const bannerUrl = user.bannerURL({ extension: 'png', size: 1024 });
      if (avatarUrl) profile.avatar = avatarUrl;
      if (bannerUrl) profile.banner = bannerUrl;

      // Sync Display Name & Handle
      profile.handle = `@${user.username}`;
      if (member.displayName) {
        profile.shortName = member.displayName;
      }

      // Sync Online Status & Live Activity / Spotify
      const presence = member.presence;
      profile.status = mapStatus(presence?.status);

      const spotify = presence?.activities?.find(a => a.name === 'Spotify');
      if (spotify) {
        profile.song = {
          ...profile.song,
          title: spotify.details || profile.song?.title,
          artist: spotify.state || profile.song?.artist
        };
      }

      const game = presence?.activities?.find(a => a.type === 0);
      profile.game = game ? `${game.name}${game.details ? ' · ' + game.details : ''}` : 'Not in a game right now.';

      console.log(`Synced ${key} (${user.username}) -> ${profile.status}`);
    } catch (err) {
      console.warn(`Skipped ${key} (${profile.discordId}):`, err.message);
    }
  }

  fs.writeFileSync('./roster.json', JSON.stringify(roster, null, 2));
  console.log('Saved updated roster.json!');
  client.destroy();
});

client.login(TOKEN);
