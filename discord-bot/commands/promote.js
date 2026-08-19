'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const ROLE_MAP = {
  none: 0, gm: 1, contestant: 2, streamer: 4, replay: 8,
  roommaster: 16, roompartner: 32, personage: 64, company: 128,
  preparation: 256, ugc: 512,
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('promote')
    .setDescription('Set a player\'s game role')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true))
    .addStringOption(opt =>
      opt.setName('role')
        .setDescription('Role to set')
        .setRequired(true)
        .addChoices(
          { name: 'GM (1)', value: '1' },
          { name: 'Contestant (2)', value: '2' },
          { name: 'Streamer (4)', value: '4' },
          { name: 'Replay (8)', value: '8' },
          { name: 'Room Master (16)', value: '16' },
          { name: 'Room Partner (32)', value: '32' },
          { name: 'Personage (64)', value: '64' },
          { name: 'Company (128)', value: '128' },
          { name: 'Preparation (256)', value: '256' },
          { name: 'UGC (512)', value: '512' },
          { name: 'Admin Combo (87)', value: '87' },
          { name: 'Reset to 0', value: '0' },
        )
    ),

  async execute(interaction, { pool, AUTH_SCHEMA, findByUid, findPlayerAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    const roleVal = parseInt(interaction.options.getString('role'));
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    await pool.query(`UPDATE ${AUTH_SCHEMA}.guests SET game_role = $2 WHERE open_id = $1`, [player.open_id, roleVal]);

    const acc = await findPlayerAccount(player.open_id);
    const roleName = Object.entries(ROLE_MAP).find(([, v]) => v === roleVal)?.[0] || String(roleVal);

    const embed = new EmbedBuilder()
      .setTitle('⬆️ Player Role Updated')
      .setColor(0x00f8b9)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Player', value: acc?.nickname || player.dc_handle || player.open_id, inline: true },
        { name: 'New Role', value: `${roleName} (${roleVal})`, inline: true },
        { name: 'Previous Role', value: String(player.game_role ?? 0), inline: true },
        { name: 'Set by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('⬆️ Player Role Updated via Bot')
        .setColor(0x00f8b9)
        .setDescription(`**${interaction.user.tag}** set UID **${uid}** game_role to **${roleVal}** (${roleName})`)
        .setTimestamp()
    );
  },
};
