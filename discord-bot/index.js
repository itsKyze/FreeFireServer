'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const { Client, GatewayIntentBits, Collection, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const { execSync, exec } = require('child_process');
const os = require('os');
const crypto = require('crypto');

// ── Database ────────────────────────────────────────────────────────
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const AUTH_SCHEMA = process.env.AUTH_PG_SCHEMA || 'auth';

// ── Config ──────────────────────────────────────────────────────────
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const GUILD_ID = process.env.ADMIN_DISCORD_GUILD_ID;
const ADMIN_ROLE_ID = process.env.ADMIN_DISCORD_ROLE_ID;
const COMPOSE_PATH = process.env.COMPOSE_FILE_PATH || path.resolve(__dirname, '..', 'docker-compose.yml');
const COMPOSE_DIR = path.dirname(COMPOSE_PATH);
const WEBHOOK_URL = process.env.DISCORD_SECURITY_WEBHOOK_URL;

if (!BOT_TOKEN) { console.error('DISCORD_BOT_TOKEN is required'); process.exit(1); }
if (!GUILD_ID) { console.error('ADMIN_DISCORD_GUILD_ID is required'); process.exit(1); }
if (!ADMIN_ROLE_ID) { console.error('ADMIN_DISCORD_ROLE_ID is required'); process.exit(1); }

// ── Helpers ─────────────────────────────────────────────────────────
function safeExec(cmd, opts = {}) {
  try {
    return execSync(cmd, { encoding: 'utf8', timeout: 15000, cwd: COMPOSE_DIR, ...opts }).trim();
  } catch (e) {
    return e.stdout ? e.stdout.trim() : '';
  }
}

function isDockerAvailable() {
  try {
    execSync('docker version --format "{{.Server.Version}}"', { encoding: 'utf8', timeout: 5000, cwd: COMPOSE_DIR });
    return true;
  } catch { return false; }
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function formatUptime(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return `${d}d ${h}h ${m}m`;
}

// ── DB Helpers ──────────────────────────────────────────────────────
async function findPlayerByUid(uid) {
  const r = await pool.query(`SELECT * FROM ${AUTH_SCHEMA}.guests WHERE uid = $1`, [uid]);
  return r.rows[0] || null;
}

async function findPlayerBySearch(query) {
  const r = await pool.query(
    `SELECT * FROM ${AUTH_SCHEMA}.guests
     WHERE uid::text = $1 OR dc_handle ILIKE $2 OR dc_email ILIKE $2
     LIMIT 5`,
    [query, `%${query}%`]
  );
  return r.rows;
}

async function findPlayerAccount(openId) {
  const r = await pool.query(`SELECT * FROM ${AUTH_SCHEMA}.accounts WHERE open_id = $1`, [openId]);
  return r.rows[0] || null;
}

async function getGameAccount(openId) {
  try {
    const r = await pool.query(`SELECT account_id, nickname, level, region FROM public.accounts WHERE open_id = $1`, [openId]);
    return r.rows[0] || null;
  } catch { return null; }
}

async function getWallet(accountId) {
  try {
    const r = await pool.query(`SELECT coins, gems FROM public.wallets WHERE account_id = $1`, [accountId]);
    return r.rows[0] || null;
  } catch { return null; }
}

async function findByUid(uid) {
  const maxR = await pool.query(`SELECT MAX(uid) AS max FROM ${AUTH_SCHEMA}.guests`);
  const maxUid = Number(maxR.rows[0]?.max || 0);
  for (let i = 10000001; i <= Math.max(10000001, maxUid) && i < 10000001 + 20000; i++) {
    try {
      const r = await pool.query(`SELECT * FROM ${AUTH_SCHEMA}.guests WHERE uid = $1`, [i]);
      if (r.rows[0] && String(r.rows[0].uid) === String(uid)) return r.rows[0];
    } catch {}
  }
  return null;
}

// ── Role Check ──────────────────────────────────────────────────────
function isAdmin(member) {
  return member.roles.cache.has(ADMIN_ROLE_ID);
}

// ── Webhook Logger ──────────────────────────────────────────────────
async function webhookLog(embed) {
  if (!WEBHOOK_URL) return;
  try {
    await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ embeds: [embed.toJSON()] }),
    });
  } catch {}
}

// ── Discord Client ──────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
  ],
});

client.commands = new Collection();

// ── Load Commands ───────────────────────────────────────────────────
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data && command.execute) {
    client.commands.set(command.data.name, command);
  }
}

// ── Events ──────────────────────────────────────────────────────────
client.once('ready', async () => {
  console.log(`[BOT] Logged in as ${client.user.tag}`);
  console.log(`[BOT] Guild: ${GUILD_ID} | Admin Role: ${ADMIN_ROLE_ID}`);

  try {
    const guild = await client.guilds.fetch(GUILD_ID);
    const role = guild.roles.cache.get(ADMIN_ROLE_ID);
    console.log(`[BOT] Admin role: ${role ? role.name : 'NOT FOUND'}`);
  } catch (e) {
    console.warn(`[BOT] Could not fetch guild: ${e.message}`);
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  // Admin role check
  const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);
  if (!member || !isAdmin(member)) {
    return interaction.reply({ content: '❌ You need the admin role to use this command.', ephemeral: true });
  }

  try {
    await command.execute(interaction, { pool, AUTH_SCHEMA, findPlayerByUid, findPlayerBySearch, findPlayerAccount, getGameAccount, getWallet, findByUid, safeExec, isDockerAvailable, formatBytes, formatUptime, webhookLog, COMPOSE_DIR, GUILD_ID });
  } catch (e) {
    console.error(`[CMD] Error in /${interaction.commandName}:`, e);
    const reply = { content: `❌ Error: ${e.message}`, ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(reply).catch(() => {});
    } else {
      await interaction.reply(reply).catch(() => {});
    }
  }
});

// ── Login ───────────────────────────────────────────────────────────
client.login(BOT_TOKEN);
