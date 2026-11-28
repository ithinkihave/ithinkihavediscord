import assert from "node:assert/strict";
import { test } from "node:test";
import sharp from "sharp";
import { raptvCommandData, renderRaptvCard } from "../lib/raptv.ts";

const background = sharp({
	create: { width: 600, height: 400, channels: 3, background: "#343434" },
})
	.png()
	.toBuffer();

async function countHeadlineColors(card: Buffer) {
	const { data, info } = await sharp(card)
		.extract({ left: 48, top: 500, width: 984, height: 500 })
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	let orange = 0;
	let white = 0;
	for (let offset = 0; offset < data.length; offset += info.channels) {
		const red = data[offset];
		const green = data[offset + 1];
		const blue = data[offset + 2];
		if (red === 255 && green === 107 && blue === 22) orange++;
		if (red === 255 && green === 255 && blue === 255) white++;
	}
	return { orange, white };
}

test("/raptv requires an image and headline and exposes both optional fields", () => {
	assert.deepEqual(
		raptvCommandData.options?.map(({ name, required }) => [
			name,
			!!required,
		]),
		[
			["image", true],
			["headline", true],
			["subtitle", false],
			["orange", false],
		],
	);
});

test("an explicit phrase highlights its headline words regardless of case and punctuation", async () => {
	const card = await renderRaptvCard(await background, {
		headline: "Hello, WORLD!",
		orange: "hello world",
	});
	const { format, width, height } = await sharp(card).metadata();
	assert.deepEqual(
		{ format, width, height },
		{ format: "png", width: 1080, height: 1080 },
	);
	const colors = await countHeadlineColors(card);
	assert.ok(colors.orange > 100);
	assert.equal(colors.white, 0);
});

test("automatic highlights include orange and white in a multiword headline", async () => {
	const card = await renderRaptvCard(await background, {
		headline: "A < B & C",
	});
	const colors = await countHeadlineColors(card);
	assert.ok(colors.orange > 100);
	assert.ok(colors.white > 100);
});

test("a long headline and subtitle fit together, including an unbroken word", async () => {
	const card = await renderRaptvCard(await background, {
		headline: `BREAKING ${"W".repeat(171)}`,
		subtitle: "A & B < C > D ".repeat(11),
		orange: "breaking",
	});
	const { orange, white } = await countHeadlineColors(card);
	assert.ok(orange > 100);
	assert.ok(white > 100);
});

test("a long unbroken headline keeps visible gaps between its wrapped lines", async () => {
	const card = await renderRaptvCard(await background, {
		headline: "h".repeat(68),
	});
	const { data, info } = await sharp(card)
		.extract({ left: 48, top: 500, width: 984, height: 500 })
		.removeAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });
	const rowSize = info.width * info.channels;
	let bands = 0;
	let previousRowHasOrange = false;
	for (let y = 0; y < info.height; y++) {
		const row = data.subarray(y * rowSize, (y + 1) * rowSize);
		const rowHasOrange = row.some(
			(red, x) =>
				x % info.channels === 0 &&
				red === 255 &&
				row[x + 1] === 107 &&
				row[x + 2] === 22,
		);
		if (rowHasOrange && !previousRowHasOrange) bands++;
		previousRowHasOrange = rowHasOrange;
	}
	assert.ok(
		bands >= 3,
		`Expected separate lines, found ${bands} orange bands`,
	);
});

test("rejects missing highlight phrases and unreadable uploads", async () => {
	await assert.rejects(
		renderRaptvCard(await background, {
			headline: "Hello world",
			orange: "world, goodbye",
		}),
		/must appear in the headline/,
	);
	await assert.rejects(
		renderRaptvCard(Buffer.from("not an image"), {
			headline: "Hello world",
		}),
		/Couldn't read that image/,
	);
});
