import { fileURLToPath } from "node:url";
import { AttachmentBuilder, SlashCommandBuilder } from "discord.js";
import sharp from "sharp";
import type {
	CommandName,
	NamedChatInputCommandInteraction,
} from "./commandTypes.ts";
import { downloadMedia } from "./eyeCheck/download.ts";
import { escapeXml } from "./imageText.ts";

const SIZE = 1080;
const MARGIN = 48;
const TEXT_WIDTH = SIZE - 2 * MARGIN;
const FOOTER_TOP = 1010;
const ORANGE = "#ff6b16";
const WHITE = "#ffffff";
const ANTON = fileURLToPath(
	new URL("../img/fonts/Anton-Regular.ttf", import.meta.url),
);
const RASTER_FORMATS = new Set(["jpeg", "png", "webp", "gif", "tiff", "heif"]);

export const RAPTV_COMMAND_NAME = "raptv" satisfies CommandName;

export const raptvCommandData = new SlashCommandBuilder()
	.setName(RAPTV_COMMAND_NAME)
	.setDescription("Make a RapTV-style news card from an image and headline")
	.addAttachmentOption((option) =>
		option
			.setName("image")
			.setDescription("Photo or image for the background")
			.setRequired(true),
	)
	.addStringOption((option) =>
		option
			.setName("headline")
			.setDescription("The main headline")
			.setRequired(true)
			.setMaxLength(180),
	)
	.addStringOption((option) =>
		option
			.setName("subtitle")
			.setDescription("Optional caption")
			.setMaxLength(160),
	)
	.addStringOption((option) =>
		option
			.setName("orange")
			.setDescription(
				"Comma-separated headline words or phrases to highlight (random if omitted)",
			)
			.setMaxLength(180),
	)
	.toJSON();

class RaptvInputError extends Error {}

type Caption = {
	headline: string;
	subtitle?: string | null;
	orange?: string | null;
};

export async function handleRaptvCommand(
	interaction: NamedChatInputCommandInteraction<typeof RAPTV_COMMAND_NAME>,
) {
	const image = interaction.options.getAttachment("image", true);
	const caption = {
		headline: interaction.options.getString("headline", true),
		subtitle: interaction.options.getString("subtitle"),
		orange: interaction.options.getString("orange"),
	};
	await interaction.deferReply();

	let source: Buffer;
	try {
		source = await downloadMedia(image.url);
	} catch {
		await interaction.editReply(
			"Couldn't download that image. Try uploading it again.",
		);
		return;
	}

	let card: Buffer;
	try {
		card = await renderRaptvCard(source, caption);
	} catch (error) {
		if (!(error instanceof RaptvInputError)) throw error;
		await interaction.editReply(error.message);
		return;
	}

	await interaction.editReply({
		files: [new AttachmentBuilder(card, { name: "raptv.png" })],
	});
}

function wordKey(word: string) {
	return word
		.normalize("NFC")
		.toUpperCase()
		.replace(/^\p{P}+|\p{P}+$/gu, "");
}

function headlineMarkup(headline: string, orange: Caption["orange"]) {
	const words = headline.trim().toUpperCase().split(/\s+/u);
	const highlights = new Set<number>();

	if (orange?.trim()) {
		const headlineKeys = words.map(wordKey);
		const phrases = orange
			.split(",")
			.map((phrase) => phrase.trim())
			.filter(Boolean);
		if (phrases.length === 0) {
			throw new RaptvInputError(
				"Enter words from the headline in the orange option.",
			);
		}
		for (const phrase of phrases) {
			const keys = phrase.split(/\s+/u).map(wordKey);
			let matched = false;
			for (let start = 0; start <= words.length - keys.length; start++) {
				if (
					keys.every(
						(key, offset) =>
							key && key === headlineKeys[start + offset],
					)
				) {
					keys.forEach((_, offset) => highlights.add(start + offset));
					matched = true;
				}
			}
			if (!matched) {
				throw new RaptvInputError(
					"Each comma-separated entry in orange must appear in the headline.",
				);
			}
		}
	} else {
		words.forEach((_, index) => {
			if (Math.random() < 0.5) highlights.add(index);
		});
		if (highlights.size === 0) {
			highlights.add(Math.floor(Math.random() * words.length));
		} else if (words.length > 1 && highlights.size === words.length) {
			highlights.delete(Math.floor(Math.random() * words.length));
		}
	}

	return words
		.map((word, index) => {
			const color = highlights.has(index) ? ORANGE : WHITE;
			return `<span foreground="${color}">${escapeXml(word)}</span>`;
		})
		.join(" ");
}

async function renderText(style: sharp.CreateText, maxHeight: number) {
	const options: sharp.CreateText = {
		...style,
		width: TEXT_WIDTH,
		wrap: "word-char",
		rgba: true,
	};
	const render = (input: sharp.CreateText) =>
		sharp({ text: input }).png().toBuffer({ resolveWithObject: true });
	const layer = await render(options);
	return layer.info.height > maxHeight
		? render({ ...options, height: maxHeight })
		: layer;
}

async function renderBackground(source: Buffer) {
	try {
		const image = sharp(source, { limitInputPixels: 50_000_000 });
		const { format } = await image.metadata();
		if (format && RASTER_FORMATS.has(format)) {
			return await image
				.autoOrient()
				.resize(SIZE, SIZE, { fit: "cover", position: "centre" })
				.flatten({ background: "#141414" })
				.toColourspace("srgb")
				.raw()
				.toBuffer({ resolveWithObject: true });
		}
	} catch {
		throw new RaptvInputError(
			"Couldn't read that image. Try a smaller JPG, PNG, or WebP.",
		);
	}
	throw new RaptvInputError(
		"Upload a supported image, such as a JPG, PNG, or WebP.",
	);
}

export async function renderRaptvCard(
	source: Buffer,
	{ headline, subtitle, orange }: Caption,
): Promise<Buffer> {
	if (!headline.trim()) throw new RaptvInputError("Enter a headline.");
	// A relative line height scales when Sharp shrinks text to fit.
	// Leave extra room for accents and fallback glyphs such as emoji.
	const lineHeight = /^[\x20-\x7e\s]+$/u.test(headline) ? 0.63 : 0.76;
	const markup = `<span line_height="${lineHeight}">${headlineMarkup(headline, orange)}</span>`;
	const subtitleText = subtitle?.trim().replace(/\s+/gu, " ");
	const subtitleLayer = subtitleText
		? await renderText(
				{
					text: `<span foreground="${WHITE}">${escapeXml(subtitleText)}</span>`,
					font: "Noto Sans Italic 30",
				},
				110,
			)
		: null;
	const subtitleTop = FOOTER_TOP - 23 - (subtitleLayer?.info.height ?? 0);
	const headlineBottom = subtitleTop - (subtitleLayer ? 22 : 9);
	const [background, headlineLayer] = await Promise.all([
		renderBackground(source),
		renderText(
			{ text: markup, font: "Anton 132", fontfile: ANTON },
			headlineBottom - 540,
		),
	]);
	const headlineTop = headlineBottom - headlineLayer.info.height;
	const frame = Buffer.from(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">
			<defs>
				<linearGradient id="shade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${headlineTop - 250}" y2="${FOOTER_TOP}">
					<stop stop-color="#000" stop-opacity="0"/>
					<stop offset=".5" stop-color="#000" stop-opacity=".6"/>
					<stop offset="1" stop-color="#000" stop-opacity=".99"/>
				</linearGradient>
			</defs>
			<rect width="${SIZE}" height="${SIZE}" fill="url(#shade)"/>
			<path d="M${MARGIN} ${FOOTER_TOP}H${SIZE - MARGIN}" stroke="${WHITE}" stroke-width="2"/>
			<path d="M${MARGIN} ${FOOTER_TOP}h62" stroke="${ORANGE}" stroke-width="4"/>
			<text x="${MARGIN}" y="1052" font-family="Noto Sans, sans-serif" font-weight="bold" font-size="19" letter-spacing="3" fill="${WHITE}">ITHINKIHAVE</text>
		</svg>`,
	);
	const layers: sharp.OverlayOptions[] = [
		{ input: frame },
		{ input: headlineLayer.data, top: headlineTop, left: MARGIN },
	];
	if (subtitleLayer) {
		layers.push({
			input: subtitleLayer.data,
			top: subtitleTop,
			left: MARGIN,
		});
	}

	return sharp(background.data, { raw: background.info })
		.composite(layers)
		.png()
		.toBuffer();
}
