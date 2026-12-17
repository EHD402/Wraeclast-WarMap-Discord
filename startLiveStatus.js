import { getData } from "./getData.js";
import { EmbedBuilder } from "discord.js";

const FACTION_ICONS = {
    Ezomyte: "🔵",
    Karui: "🔴",
    Maraketh: "🟡",
};

const INTERVAL = 5 * 60 * 1000;

export const startLiveStatus = (client) => {
    let previous = null;

    const check = async () => {
        try {
            console.log("Checking for any new status changes...");

            const json = await getData();
            const current = new Map(json.data.map((castle) => [castle.index, castle]));

            if (previous === null) {
                previous = current;
                return;
            }

            const captures = [];

            for (const castle of current.values()) {
                const old = previous.get(castle.index);

                if (old && castle.captured !== old.captured) {
                    captures.push({ castle, old });
                }
            }

            previous = current;

            if (captures.length === 0) return;

            const channel = await client.channels.fetch(process.env.FEED_CHANNEL_ID);

            const lines = captures.map(({ castle, old }) => {
                const unix = Math.floor(new Date(castle.captured).getTime() / 1000);
                return `${FACTION_ICONS[castle.faction] ?? "⚪"} **${castle.faction}** (${castle.account}) captured castle ${castle.index} from ${FACTION_ICONS[old.faction] ?? "⚪"} **${old.faction}** <t:${unix}:R>`;
            });

            const shown = lines.slice(0, 20);

            if (lines.length > 20) {
                shown.push(`…and ${lines.length - 20} more`);
            }

            const embed = new EmbedBuilder()
                .setTitle("Castle captures")
                .setDescription(shown.join("\n"))
                .setTimestamp(new Date(json.meta.last_update));

            await channel.send({ embeds: [embed] });

        } catch (err) {
            console.error("Could not check live status: ", err);
        }
    }

    check();
    setInterval(check, INTERVAL);
}