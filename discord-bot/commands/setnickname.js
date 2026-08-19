'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setnickname')
    .setDescription('Change a player\'s in-game nickname')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true))
    .addStringOption(opt => opt.setName('name').setDescription('New nickname').setRequired(true)),

  async execute(interaction, { pool, AUTH_SCHEMA, findByUid, findPlayerAccount, getGameAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    const name = interaction.options.getString('name').trim();
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    const gameAcc = await getGameAccount(player.open_id);

    if (gameAcc) {
      await pool.query(`UPDATE public.accounts SET nickname = $2 WHERE open_id = $1`, [player.open_id, name]);
    }

    await pool.query(
      `INSERT INTO ${AUTH_SCHEMA}.accounts (open_id, uid, nickname, created_at)
       VALUES ($1, $2, $3, NOW()::text)
       ON CONFLICT (open_id) DO UPDATE SET nickname = $3`,
      [player.open_id, uid, name]
    );

    const acc = await findPlayerAccount(player.open_id);

    const embed = new EmbedBuilder()
      .setTitle('✏️ Nickname Updated')
      .setColor(0x00f8b9)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Old Name', value: acc?.nickname || player.dc_handle || 'N/A', inline: true },
        { name: 'New Name', value: name, inline: true },
        { name: 'Changed by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('✏️ Nickname Changed via Bot')
        .setColor(0x00f8b9)
        .setDescription(`**${interaction.user.tag}** changed UID **${uid}** nickname to **${name}**`)
        .setTimestamp()
    );
  },
};
