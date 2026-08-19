'use strict';

require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
for (const file of fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'))) {
  const command = require(path.join(commandsPath, file));
  if (command.data) {
    commands.push(command.data.toJSON());
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);

(async () => {
  try {
    console.log(`[DEPLOY] Registering ${commands.length} slash commands to guild ${process.env.ADMIN_DISCORD_GUILD_ID}...`);

    const data = await rest.put(
      Routes.applicationGuildCommands(process.env.DISCORD_CLIENT_ID, process.env.ADMIN_DISCORD_GUILD_ID),
      { body: commands },
    );

    console.log(`[DEPLOY] Successfully registered ${data.length} commands:`);
    for (const cmd of data) {
      console.log(`  /${cmd.name} — ${cmd.description}`);
    }
  } catch (error) {
    console.error('[DEPLOY] Error:', error);
  }
})();
