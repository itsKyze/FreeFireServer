'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a player by UID')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true)),

  async execute(interaction, { pool, AUTH_SCHEMA, findByUid, findPlayerAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    const acc = await findPlayerAccount(player.open_id);
    if (!acc?.banned) return interaction.editReply(`❌ Player ${uid} is not banned.`);

    await pool.query(
      `UPDATE ${AUTH_SCHEMA}.accounts SET banned = false, ban_reason = NULL, authorized = true WHERE open_id = $1`,
      [player.open_id]
    );

    const embed = new EmbedBuilder()
      .setTitle('✅ Player Unbanned')
      .setColor(0x00f8b9)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Player', value: acc?.nickname || player.dc_handle || player.open_id, inline: true },
        { name: 'Unbanned by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('✅ Player Unbanned via Bot')
        .setColor(0x00f8b9)
        .setDescription(`**${interaction.user.tag}** unbanned player UID **${uid}**`)
        .setTimestamp()
    );
  },
};
