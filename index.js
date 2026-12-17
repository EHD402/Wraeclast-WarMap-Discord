import { Client, Events, GatewayIntentBits, EmbedBuilder, AttachmentBuilder } from "discord.js";

import { getData } from "./getData.js";
import { drawMap } from "./drawMap.js";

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

    // Display all the castles on a canvas
    if (interaction.commandName === "castles") {
        await interaction.deferReply();

        try {
            const json = await getData();
            const image = drawMap(json);
            const file = new AttachmentBuilder(image, { name: "map.png" });
            await interaction.editReply({ files: [file] });
        } catch (err) {
            console.error(err);

            await interaction.reply("Could not draw the map, try again later.");
        }
    }
});

client.login(process.env.DISCORD_TOKEN);