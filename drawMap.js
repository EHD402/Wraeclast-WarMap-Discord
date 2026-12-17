import { createCanvas } from "@napi-rs/canvas";

const FACTION_COLORS = {
    Ezomyte: "#4f9dde",
    Karui: "#e0603a",
    Maraketh: "#e8c15a",
};

export const drawMap = (json) => {

    const xs = json.data.map((castle) => castle.block_x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);

    const ys = json.data.map((castle) => castle.block_y);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const cell = 40;
    const padding = 40; 

    const toPixelX = (x) => padding + (x - minX) * cell;
    const toPixelY = (y) => padding + (y - minY) * cell;

    const width = (maxX - minX) * cell + padding * 2;
    const height = (maxY - minY) * cell + padding * 2;

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d")

    ctx.fillStyle = "#1e1f22";
    ctx.fillRect(0, 0, width, height);

    for (const castle of json.data) {
        const px = toPixelX(castle.block_x);
        const py = toPixelY(castle.block_y);

        ctx.fillStyle = FACTION_COLORS[castle.faction] ?? "#888888";

        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.fill();
    }

    return canvas.toBuffer("image/png");
}