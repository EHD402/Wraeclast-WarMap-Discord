const FACTION_ICONS = {
    Ezomyte: "🔵",
    Karui: "🔴",
    Maraketh: "🟡",
};

export const standings = (castles) => {
    const counts = {};

    for (const castle of castles) {
        counts[castle.faction] = (counts[castle.faction] ?? 0) + 1;
    }

    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([faction, count]) => `${FACTION_ICONS[faction] ?? "⚪"} **${faction}**: ${count}`)
        .join("\n");
};