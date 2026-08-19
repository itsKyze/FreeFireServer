'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('services')
    .setDescription('Show Docker service status'),

  async execute(interaction, { safeExec, isDockerAvailable }) {
    await interaction.deferReply();

    if (!isDockerAvailable()) {
      return interaction.editReply('❌ Docker is not available from this environment.');
    }

    const ps = safeExec('docker compose ps --format json 2>/dev/null || docker-compose ps --format json 2>/dev/null');
    const services = [];
    for (const line of ps.split('\n')) {
      try {
        const svc = JSON.parse(line);
        services.push(svc);
      } catch {}
    }

    if (!services.length) {
      return interaction.editReply('❌ No services found.');
    }

    const statusLines = services.map(s => {
      const icon = s.State === 'running' ? '🟢' : s.State === 'exited' ? '🔴' : '🟡';
      return `${icon} **${s.Service || s.Name}** — ${s.State} (${s.Status || ''})`;
    });

    const embed = new EmbedBuilder()
      .setTitle('🐳 Docker Services')
      .setColor(0x00f8b9)
      .setDescription(statusLines.join('\n'))
      .setFooter({ text: `${services.filter(s => s.State === 'running').length}/${services.length} running` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
