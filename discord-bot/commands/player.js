'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('player')
    .setDescription('Look up a player by UID or name')
    .addStringOption(opt => opt.setName('query').setDescription('UID or name/email').setRequired(true)),

  async execute(interaction, { findPlayerBySearch, findPlayerAccount, getGameAccount, getWallet }) {
    const query = interaction.options.getString('query').trim();
    await interaction.deferReply();

    let players = await findPlayerBySearch(query);
    if (!players.length) {
      return interaction.editReply('❌ No players found.');
    }

    const g = players[0];
    const acc = await findPlayerAccount(g.open_id);
    const gameAcc = await getGameAccount(g.open_id);
    const wallet = gameAcc ? await getWallet(gameAcc.account_id) : null;

    const embed = new EmbedBuilder()
      .setTitle(`👤 Player: ${acc?.nickname || gameAcc?.nickname || g.dc_handle || 'Unknown'}`)
      .setColor(acc?.banned ? 0xff4444 : 0x00f8b9)
      .addFields(
        { name: 'UID', value: String(g.uid), inline: true },
        { name: 'Open ID', value: g.open_id || 'N/A', inline: true },
        { name: 'Discord', value: g.dc_handle ? `${g.dc_handle} (${g.dc_id})` : 'N/A', inline: true },
        { name: 'Email', value: g.dc_email || 'N/A', inline: true },
        { name: 'Platform', value: String(g.platform ?? 'N/A'), inline: true },
        { name: 'Game Role', value: String(g.game_role ?? 0), inline: true },
        { name: 'Banned', value: acc?.banned ? `Yes — ${acc.ban_reason || 'No reason'}` : 'No', inline: true },
        { name: 'Authorized', value: acc?.authorized !== false ? 'Yes' : 'No', inline: true },
        { name: 'Nickname', value: gameAcc?.nickname || 'N/A', inline: true },
        { name: 'Level', value: gameAcc?.level ? String(gameAcc.level) : 'N/A', inline: true },
        { name: 'Region', value: gameAcc?.region || 'N/A', inline: true },
        { name: 'Coins', value: wallet?.coins != null ? String(wallet.coins) : 'N/A', inline: true },
        { name: 'Gems', value: wallet?.gems != null ? String(wallet.gems) : 'N/A', inline: true },
      )
      .setFooter({ text: `Registered: ${g.registered_at || 'N/A'} | Last login: ${g.last_login || 'N/A'}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
