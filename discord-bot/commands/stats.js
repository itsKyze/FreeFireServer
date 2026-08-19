'use strict';

const os = require('os');
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Show server stats (players, system, services)'),

  async execute(interaction, { pool, AUTH_SCHEMA, safeExec, isDockerAvailable, formatBytes, formatUptime }) {
    await interaction.deferReply();

    const totalPlayers = parseInt((await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.guests`)).rows[0]?.c || 0);
    const bannedPlayers = parseInt((await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.accounts WHERE banned = true`)).rows[0]?.c || 0);
    const totalKeys = parseInt((await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.keys`)).rows[0]?.c || 0);
    const unusedKeys = parseInt((await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.keys WHERE status = 'unused'`)).rows[0]?.c || 0);
    const usedKeys = totalKeys - unusedKeys;

    const cpuUsage = Math.round((os.loadavg()[0] / os.cpus().length) * 1000) / 10;
    const memUsed = os.totalmem() - os.freemem();
    const memPercent = Math.round((memUsed / os.totalmem()) * 1000) / 10;

    let diskInfo = 'N/A';
    try {
      const df = safeExec('df -B1 / | tail -1');
      const parts = df.split(/\s+/);
      if (parts.length >= 4) {
        const used = parseInt(parts[2]) || 0;
        const total = parseInt(parts[1]) || 0;
        diskInfo = `${formatBytes(used)} / ${formatBytes(total)} (${Math.round((used / total) * 100)}%)`;
      }
    } catch {}

    let servicesOnline = 0;
    let servicesTotal = 0;
    if (isDockerAvailable()) {
      const ps = safeExec('docker compose ps --format json 2>/dev/null || docker-compose ps --format json 2>/dev/null');
      for (const line of ps.split('\n')) {
        try {
          const svc = JSON.parse(line);
          servicesTotal++;
          if (svc.State === 'running') servicesOnline++;
        } catch {}
      }
    }

    const embed = new EmbedBuilder()
      .setTitle('📊 Server Stats')
      .setColor(0x00f8b9)
      .addFields(
        { name: '👤 Players', value: `Total: **${totalPlayers}**\nBanned: **${bannedPlayers}**`, inline: true },
        { name: '🔑 Keys', value: `Total: **${totalKeys}**\nUnused: **${unusedKeys}** | Used: **${usedKeys}**`, inline: true },
        { name: '🖥️ Services', value: servicesTotal ? `Online: **${servicesOnline}/${servicesTotal}**` : 'Docker N/A', inline: true },
        { name: '⚡ CPU', value: `**${cpuUsage}%** (${os.cpus().length} cores)`, inline: true },
        { name: '💾 Memory', value: `**${formatBytes(memUsed)}** / ${formatBytes(os.totalmem())} (${memPercent}%)`, inline: true },
        { name: '💿 Disk', value: diskInfo, inline: true },
        { name: '⏱️ Uptime', value: formatUptime(os.uptime()), inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
