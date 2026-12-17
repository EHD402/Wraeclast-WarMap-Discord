import { REST, Routes, SlashCommandBuilder } from "discord.js";

const commands = [    
    new SlashCommandBuilder()
        .setName("standings")
        .setDescription("Get the current standings of all factions."),

    new SlashCommandBuilder()
        .setName("castles")
        .setDescription("Display all castles and their statuses on a map.")
].map((commands) => commands.toJSON());

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

rest
    .put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands })
    .then(() => console.log("Commands registered."))
    .catch(console.error);