'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('keys')
    .setDescription('List access keys')
    .addStringOption(opt =>
      opt.setName('filter')
        .setDescription('Filter keys')
        .addChoices(
          { name: 'All', value: 'all' },
          { name: 'Unused only', value: 'unused' },
          { name: 'Used only', value: 'used' },
        )
    ),

  async execute(interaction, { pool, AUTH_SCHEMA }) {
    const filter = interaction.options.getString('filter') || 'all';
    await interaction.deferReply();

    let where = '';
    if (filter === 'unused') where = "WHERE status = 'unused'";
    else if (filter === 'used') where = "WHERE status = 'used'";

    const { rows } = await pool.query(
      `SELECT key, status, owner_dc_id, used_by_open_id, created_at, used_at FROM ${AUTH_SCHEMA}.keys ${where} ORDER BY created_at DESC LIMIT 25`
    );

    if (!rows.length) return interaction.editReply('❌ No keys found.');

    const total = (await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.keys ${where}`)).rows[0]?.c || 0;
    const unused = (await pool.query(`SELECT COUNT(*) AS c FROM ${AUTH_SCHEMA}.keys WHERE status = 'unused'`)).rows[0]?.c || 0;

    const embed = new EmbedBuilder()
      .setTitle(`🔑 Access Keys (${filter})`)
      .setColor(0x00f8b9)
      .setDescription(rows.map(r => {
        const icon = r.status === 'used' ? '🟢' : '⚪';
        return `${icon} \`${r.key}\` — ${r.status}${r.used_by_open_id ? ` (by ${r.used_by_open_id})` : ''}`;
      }).join('\n'))
      .setFooter({ text: `Showing ${rows.length}/${total} | Unused: ${unused}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
