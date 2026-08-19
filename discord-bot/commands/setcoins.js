'use strict';

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setcoins')
    .setDescription('Set a player\'s coins')
    .addIntegerOption(opt => opt.setName('uid').setDescription('Player UID').setRequired(true))
    .addIntegerOption(opt => opt.setName('amount').setDescription('Coin amount').setRequired(true)),

  async execute(interaction, { pool, findByUid, findPlayerAccount, getGameAccount, webhookLog }) {
    const uid = interaction.options.getInteger('uid');
    const amount = interaction.options.getInteger('amount');
    await interaction.deferReply();

    const player = await findByUid(uid);
    if (!player) return interaction.editReply(`❌ Player with UID ${uid} not found.`);

    const gameAcc = await getGameAccount(player.open_id);
    if (!gameAcc) return interaction.editReply(`❌ Player ${uid} has no game account.`);

    await pool.query(
      `INSERT INTO public.wallets (account_id, coins, gems) VALUES ($1, $2, 0)
       ON CONFLICT (account_id) DO UPDATE SET coins = $2`,
      [gameAcc.account_id, amount]
    );

    const acc = await findPlayerAccount(player.open_id);

    const embed = new EmbedBuilder()
      .setTitle('💰 Coins Updated')
      .setColor(0x00f8b9)
      .addFields(
        { name: 'UID', value: String(uid), inline: true },
        { name: 'Player', value: acc?.nickname || player.dc_handle || player.open_id, inline: true },
        { name: 'New Coins', value: String(amount), inline: true },
        { name: 'Set by', value: interaction.user.tag, inline: true },
      )
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });

    await webhookLog(
      new EmbedBuilder()
        .setTitle('💰 Coins Updated via Bot')
        .setColor(0x00f8b9)
        .setDescription(`**${interaction.user.tag}** set UID **${uid}** coins to **${amount}**`)
        .setTimestamp()
    );
  },
};
