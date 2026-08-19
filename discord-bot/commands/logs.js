'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('logs')
    .setDescription('View Docker container logs')
    .addStringOption(opt => opt.setName('service').setDescription('Service name').setRequired(true))
    .addIntegerOption(opt => opt.setName('lines').setDescription('Number of lines (default 30)')),

  async execute(interaction, { safeExec, isDockerAvailable }) {
    const service = interaction.options.getString('service');
    const lines = Math.min(interaction.options.getInteger('lines') || 30, 100);
    await interaction.deferReply();

    if (!isDockerAvailable()) {
      return interaction.editReply('❌ Docker is not available.');
    }

    const logs = safeExec(`docker compose logs ${service} --tail=${lines} --no-color 2>/dev/null || docker-compose logs ${service} --tail=${lines} --no-color 2>/dev/null`);

    if (!logs) return interaction.editReply(`❌ No logs found for \`${service}\`.`);

    const truncated = logs.length > 1900 ? logs.slice(-1900) + '\n... (truncated)' : logs;

    const embed = new EmbedBuilder()
      .setTitle(`📋 Logs: ${service} (last ${lines} lines)`)
      .setColor(0x00f8b9)
      .setDescription(`\`\`\`\n${truncated}\n\`\`\``)
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
