'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('restart')
    .setDescription('Restart a Docker service')
    .addStringOption(opt => opt.setName('service').setDescription('Service name').setRequired(true))
    .addStringOption(opt =>
      opt.setName('action')
        .setDescription('Action to perform')
        .addChoices(
          { name: 'Restart', value: 'restart' },
          { name: 'Stop', value: 'stop' },
          { name: 'Start', value: 'start' },
          { name: 'Restart ALL', value: 'restart-all' },
          { name: 'Stop ALL', value: 'stop-all' },
        )
    ),

  async execute(interaction, { safeExec, isDockerAvailable, webhookLog, COMPOSE_DIR }) {
    const service = interaction.options.getString('service');
    const action = interaction.options.getString('action') || 'restart';
    await interaction.deferReply();

    if (!isDockerAvailable()) {
      return interaction.editReply('❌ Docker is not available.');
    }

    const { exec } = require('child_process');
    let cmd;
    if (action === 'restart-all') {
      cmd = 'docker compose restart 2>/dev/null || docker-compose restart 2>/dev/null';
    } else if (action === 'stop-all') {
      cmd = 'docker compose stop 2>/dev/null || docker-compose stop 2>/dev/null';
    } else {
      cmd = `docker compose ${action} ${service} 2>/dev/null || docker-compose ${action} ${service} 2>/dev/null`;
    }

    exec(cmd, { timeout: 30000, cwd: COMPOSE_DIR }, async (err) => {
      if (err) {
        return interaction.editReply(`❌ Error: ${err.message}`);
      }

      const embed = new EmbedBuilder()
        .setTitle(`🔄 ${action === 'restart-all' ? 'All Services Restarted' : action === 'stop-all' ? 'All Services Stopped' : `Service ${action.charAt(0).toUpperCase() + action.slice(1)}`}`)
        .setColor(0x00f8b9)
        .addFields(
          { name: 'Service', value: action.includes('all') ? 'ALL' : service, inline: true },
          { name: 'Action', value: action, inline: true },
          { name: 'By', value: interaction.user.tag, inline: true },
        )
        .setTimestamp();

      await interaction.editReply({ embeds: [embed] });

      await webhookLog(
        new EmbedBuilder()
          .setTitle(`🔄 Service ${action} via Bot`)
          .setColor(0x00f8b9)
          .setDescription(`**${interaction.user.tag}** performed **${action}** on **${action.includes('all') ? 'ALL' : service}**`)
          .setTimestamp()
      );
    });
  },
};
