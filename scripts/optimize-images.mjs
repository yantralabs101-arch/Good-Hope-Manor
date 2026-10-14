import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const sourceDirectory = resolve("assets");
const outputDirectory = resolve(sourceDirectory, "optimized");
const images = [
  { source: "bedroom_ivoryblue.jpg", output: "bedroom-ivoryblue.webp", width: 1200 },
  { source: "dining_room_blue.jpg", output: "dining-room-blue.webp", width: 1400 },
  { source: "dining_room_red.png", output: "dining-room-red.webp", width: 1400 },
  { source: "living_room2.jpg", output: "living-room-2.webp", width: 1400 },
  { source: "living_room3.jpg", output: "living-room-3.webp", width: 1200, quality: 70 },
  { source: "washing_closet.jpg", output: "washing-closet.webp", width: 1400 },
];

await mkdir(outputDirectory, { recursive: true });

for (const image of images) {
  const inputPath = resolve(sourceDirectory, image.source);
  const outputPath = resolve(outputDirectory, image.output);
  const { size } = await sharp(inputPath)
    .rotate()
    .resize({ width: image.width, height: image.width, fit: "inside", withoutEnlargement: true })
    .webp({ quality: image.quality ?? 78, effort: 6 })
    .toFile(outputPath);
  const maxSize = image.output === "living-room-3.webp" ? 150_000 : 200_000;

  if (size > maxSize) {
    throw new Error(
      `${image.output} is ${size} bytes; the image budget is ${maxSize} bytes.`,
    );
  }

  console.info(`${image.source} -> ${image.output} (${size} bytes)`);
}
