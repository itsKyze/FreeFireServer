'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a player by UID')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true))
    .addStringOption(opt => opt.setName('reason').setDescription('Ban reason')),

  async execute(interaction, { pool, AUTH_SCHEMA, findByUid, findPlayerAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    const reason = interaction.options.getString('reason') || 'Banned by admin';
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    const acc = await findPlayerAccount(player.open_id);
    if (acc?.banned) return interaction.editReply(`❌ Player ${uid} is already banned.`);

    await pool.query(
      `INSERT INTO ${AUTH_SCHEMA}.accounts (open_id, uid, nickname, banned, ban_reason, authorized, created_at)
       VALUES ($1, $2, $3, true, $4, false, NOW()::text)
       ON CONFLICT (open_id) DO UPDATE SET banned = true, ban_reason = $4, authorized = false`,
      [player.open_id, uid, acc?.nickname || player.dc_handle || null, reason]
    );

    await pool.query(`UPDATE ${AUTH_SCHEMA}.guests SET access_token = NULL, refresh_token = NULL WHERE open_id = $1`, [player.open_id]);

    const embed = new EmbedBuilder()
      .setTitle('🔨 Player Banned')
      .setColor(0xff4444)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Player', value: acc?.nickname || player.dc_handle || player.open_id, inline: true },
        { name: 'Reason', value: reason, inline: false },
        { name: 'Banned by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('🔨 Player Banned via Bot')
        .setColor(0xff4444)
        .setDescription(`**${interaction.user.tag}** banned player UID **${uid}**\nReason: ${reason}`)
        .setTimestamp()
    );
  },
};
