'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Send a server announcement via webhook')
    .addStringOption(opt => opt.setName('title').setDescription('Announcement title').setRequired(true))
    .addStringOption(opt => opt.setName('message').setDescription('Announcement message').setRequired(true))
    .addStringOption(opt =>
      opt.setName('color')
        .setDescription('Embed color')
        .addChoices(
          { name: 'Cyan (default)', value: 'cyan' },
          { name: 'Red', value: 'red' },
          { name: 'Green', value: 'green' },
          { name: 'Orange', value: 'orange' },
          { name: 'Purple', value: 'purple' },
        )
    ),

  async execute(interaction, { webhookLog }) {
    const title = interaction.options.getString('title');
    const message = interaction.options.getString('message');
    const color = interaction.options.getString('color') || 'cyan';
    await interaction.deferReply();

    const colorMap = {
      cyan: 0x00f8b9,
      red: 0xff4444,
      green: 0x00ff00,
      orange: 0xffaa00,
      purple: 0xaa00ff,
    };

    const embed = new EmbedBuilder()
      .setTitle(title)
      .setDescription(message)
      .setColor(colorMap[color] || 0x00f8b9)
      .setFooter({ text: `Announced by ${interaction.user.tag}` })
      .setTimestamp();

    await webhookLog(embed);

    await interaction.editReply({
      embeds: [new EmbedBuilder()
        .setTitle('📢 Announcement Sent')
        .setColor(0x00f8b9)
        .setDescription(`Announcement "**${title}**" sent to the security log channel.`)
        .setTimestamp()]
    });
  },
};
