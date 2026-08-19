'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('players')
    .setDescription('Search/list players')
    .addStringOption(opt => opt.setName('search').setDescription('Search by name, email, or UID'))
    .addIntegerOption(opt => opt.setName('page').setDescription('Page number (default 1)')),

  async execute(interaction, { pool, AUTH_SCHEMA }) {
    const search = interaction.options.getString('search') || '';
    const page = Math.max(1, interaction.options.getInteger('page') || 1);
    const limit = 10;
    const offset = (page - 1) * limit;
    await interaction.deferReply();

    let where = '';
    let params = [];
    if (search) {
      where = `WHERE uid::text = $1 OR dc_handle ILIKE $2 OR dc_email ILIKE $2`;
      params = [search, `%${search}%`];
    }

    const countR = await pool.query(`SELECT COUNT(*) AS total FROM ${AUTH_SCHEMA}.guests ${where}`, search ? [search, `%${search}%`] : []);
    const total = parseInt(countR.rows[0]?.total || 0);

    params.push(limit);
    const sql = `SELECT uid, dc_handle, dc_email, platform, game_role, registered_at FROM ${AUTH_SCHEMA}.guests ${where} ORDER BY uid DESC LIMIT $${params.length}`;
    params.push(offset);
    const { rows } = await pool.query(sql.replace(`LIMIT $${params.length}`, `LIMIT $${params.length - 1} OFFSET $${params.length}`), params);

    if (!rows.length) return interaction.editReply('❌ No players found.');

    const embed = new EmbedBuilder()
      .setTitle(`👥 Players (Page ${page}/${Math.ceil(total / limit)})`)
      .setColor(0x00f8b9)
      .setDescription(rows.map(r =>
        `**${r.dc_handle || 'N/A'}** — UID: \`${r.uid}\` | Role: ${r.game_role ?? 0} | Platform: ${r.platform ?? 'N/A'}`
      ).join('\n'))
      .setFooter({ text: `Total: ${total} players` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
