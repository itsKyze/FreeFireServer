'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Kick a player (clear session tokens)')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true)),

  async execute(interaction, { pool, AUTH_SCHEMA, findByUid, findPlayerAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    await pool.query(`UPDATE ${AUTH_SCHEMA}.guests SET access_token = NULL, refresh_token = NULL WHERE open_id = $1`, [player.open_id]);

    const acc = await findPlayerAccount(player.open_id);

    const embed = new EmbedBuilder()
      .setTitle('🥾 Player Kicked')
      .setColor(0xffaa00)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Player', value: acc?.nickname || player.dc_handle || player.open_id, inline: true },
        { name: 'Kicked by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('🥾 Player Kicked via Bot')
        .setColor(0xffaa00)
        .setDescription(`**${interaction.user.tag}** kicked player UID **${uid}** (cleared session)`)
        .setTimestamp()
    );
  },
};
