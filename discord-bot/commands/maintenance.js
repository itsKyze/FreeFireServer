'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('maintenance')
    .setDescription('Toggle maintenance mode')
    .addStringOption(opt =>
      opt.setName('mode')
        .setDescription('Maintenance mode')
        .setRequired(true)
        .addChoices(
          { name: 'ON', value: 'on' },
          { name: 'OFF', value: 'off' },
        )
    )
    .addStringOption(opt => opt.setName('message').setDescription('Maintenance message')),

  async execute(interaction, { webhookLog }) {
    const mode = interaction.options.getString('mode');
    const message = interaction.options.getString('message') || 'The server is currently under maintenance. Please try again later.';
    await interaction.deferReply();

    const envPath = path.resolve(process.cwd(), '..', '.env');
    let env = '';
    try { env = fs.readFileSync(envPath, 'utf8'); } catch {
      try {
        env = fs.readFileSync(path.resolve(__dirname, '..', '..', '.env'), 'utf8');
      } catch {
        return interaction.editReply('❌ Could not find .env file.');
      }
    }

    const isOn = mode === 'on';
    env = env.replace(/MAINTENANCE_MODE=.*/g, `MAINTENANCE_MODE=${isOn}`);
    env = env.replace(/MAINTENANCE_ANNOUNCEMENT=.*/g, `MAINTENANCE_ANNOUNCEMENT="${message}"`);

    try {
      const writePath = envPath.includes('..') ? path.resolve(__dirname, '..', '..', '.env') : envPath;
      fs.writeFileSync(writePath, env.trim() + '\n');
    } catch (e) {
      return interaction.editReply(`❌ Failed to write .env: ${e.message}`);
    }

    const embed = new EmbedBuilder()
      .setTitle(`🔧 Maintenance Mode: ${isOn ? 'ON' : 'OFF'}`)
      .setColor(isOn ? 0xff4444 : 0x00f8b9)
      .addFields(
        { name: 'Mode', value: isOn ? '🟢 Enabled' : '🔴 Disabled', inline: true },
        { name: 'Message', value: isOn ? message : 'N/A', inline: false },
        { name: 'By', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle(`🔧 Maintenance ${isOn ? 'Enabled' : 'Disabled'} via Bot`)
        .setColor(isOn ? 0xff4444 : 0x00f8b9)
        .setDescription(`**${interaction.user.tag}** set maintenance to **${mode}**\nMessage: ${message}`)
        .setTimestamp()
    );
  },
};
