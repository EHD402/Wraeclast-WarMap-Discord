import { Client, Events, GatewayIntentBits, EmbedBuilder } from "discord.js";

import { getData } from "./getData.js";

const client = new Client({ intents: [GatewayIntentBits.Guilds ]});

client.once(Events.ClientReady, (c) => {
    console.log(`Logged in as ${c.user.tag}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    // Display current castles each faction has.
    if (interaction.commandName === "standings") {
        try {
            const json = await getData();

            const counts = {};

            for (const castle of json.data) {
                counts[castle.faction] = (counts[castle.faction] ?? 0) + 1;
            }

            const lines = Object.entries(counts)
                .sort((a, b) => b[1] - a[1])
                .map(([faction, count]) => `**${faction}**: ${count} castles`)
                .join("\n");

            const embed = new EmbedBuilder()
                .setTitle("Conquerors of Wraeclast: Standings")
                .setDescription(lines)
                .setTimestamp(new Date(json.meta.last_update));
            
            await interaction.reply({ embeds: [embed] });

        } catch (err) {
            console.log(err);

            await interaction.reply("Data could not load, try again later.")
        }
    }
});

client.login(process.env.DISCORD_TOKEN);