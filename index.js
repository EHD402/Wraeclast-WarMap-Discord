import { Client, Events, GatewayIntentBits, EmbedBuilder, AttachmentBuilder } from "discord.js";

import { getData } from "./getData.js";
import { drawMap } from "./drawMap.js";
import { standings } from "./standings.js";
import { startLiveStatus } from "./startLiveStatus.js";

const client = new Client({ intents: [GatewayIntentBits.Guilds ]});

client.once(Events.ClientReady, (c) => {
    console.log(`Logged in as ${c.user.tag}`);

    startLiveStatus(client);
});

client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;

    // Display current castles each faction has.
    if (interaction.commandName === "standings") {
        try {
            const json = await getData();

            const lines = standings(json.data);

            const embed = new EmbedBuilder()
                .setTitle("Conquerors of Wraeclast: Standings")
                .setDescription(lines)
                .setTimestamp(new Date(json.meta.last_update));
            
            await interaction.reply({ embeds: [embed] });

        } catch (err) {
            console.error(err);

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

            const embed = new EmbedBuilder()
                .setTitle("Conquerors of Wraeclast: War Map")
                .setDescription(standings(json.data))
                .setImage("attachment://map.png")
                .setTimestamp(new Date(json.meta.last_update));

            await interaction.editReply({ embeds: [embed], files: [file] });
        } catch (err) {
            console.error(err);

            await interaction.editReply("Could not draw the map, try again later.");
        }
    }
});

client.login(process.env.DISCORD_TOKEN);