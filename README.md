# ⚠️ Beware, slop lieth ahead

# ithinkihave 🤔

> Hark! 📯 ’Tis a Discord bot 🤖 for the “i think i have” server. It keepeth watch o’er channels 🛡️, answereth the odd missive 💌, and summoneth memes at thy bidding 🖼️.

## Slash commands 🕹️

### `/emoji-war` ⚔️

Name at least two emoji in `emojis`, with a space betwixt each. The bot doth play out their skirmish upon an 8 × 8 board 🎲 and proclaim the victor 🏆.

### `/version` 📜

Ask what build holdeth court 🏰, and the bot doth give thee its Git commit count and a link to the short commit hash 🔗.

### `/eyescan` 👀

Offer an image, GIF, or video in `media` 🖼️ to try it before posting in the eyes channel. Should the scanner spy 👀, it returneth the matching frame with a box about the eyes and the match score 🎯.

### `/damnnnnn` 🐦

Give the damn bird its `caption` 📝. Bring an `image` if thou wilt cover the bird’s body 🖼️. The bot doth scale it to fit and keepeth its proportions. Should thy image be animated, it useth the first frame 🎞️.

```text
/damnnnnn caption: SATURATION!!! image: saturation.png
```

### `/gpa` 📊

Give the bot thy `text` and it doth set it upon the GPA template 🖼️, returning a single-frame GIF 🎞️.

```text
/gpa text: NaN
```

![The GPA template with a GPA of NaN](img/gpa-nan.gif)

### `/wordlehint` 🐴

Ask for a Wordle hint and the bot doth draw a horse GIF by lot 🎲, bearing the caption `wordle hint: horse` 📜. It sendeth the same kind of hint in reply to each new missive from the Wordle bot (`1211781489931452447`) 💌.

The stable holdeth 102 GIFs 🎞️ from [Tenor](https://tenor.com/search/horse-gifs). Should a GIF fail to load or take its caption, the bot draweth from three bundled clips instead 🐎. Those clips bear the hint as attachment text. Their sources are [gallop](https://commons.wikimedia.org/wiki/File:Muybridge_horse_gallop_animated.gif), [racehorse](https://commons.wikimedia.org/wiki/File:Muybridge_race_horse_animated_184px.gif), and [Yodalr’s rotoscope](https://commons.wikimedia.org/wiki/File:Horse_gif.gif) 📚.

### `/glup` 💬

Set down thy `text` 📝 and the bot doth wrap it within the glup speech bubble 💬. Bring thine own template as `image` if thou wilt 🖼️.

```text
/glup text: (λx.+x1)4→+ 4 1
```

![The glup template with a lambda expression as text](img/glup-lambda.gif)

## Automated message behaviours 💌

### 🏷️ A new name for the realm

Should a missive begin with `i think i have`, `我想我有`, or `我觉得我有` 📝, the bot giveth the configured server the whole missive as its name, in lowercase. It doth the same for a missive beginning with `i think`, `我想`, or `我觉得` if the word `austin` appeareth therein 🏰.

### 🎭 Nicknames bestowed

When a guild missive matcheth a rule in `config.nicknameChanges`, the bot doth give the chosen member the trimmed text as their nickname 🪪. The first matching rule hath precedence, so `0xse` followeth the `0x` rule. Names longer than 32 characters are passed over 📏. The bot marketh success with ✅ and failure with ❌.

### ✅ Questions of truth

Ask `is this true?`, `is it real`, `这是真的吗`, or `真的假的` ❓ and the bot doth cast lots for a true or false reply 🎲. In the restricted guild, such replies are reserved for `is-this-true` and its threads 📍.

### 🇨🇳 The Chinese channel

The bot doth cast out attachments 📎 and missives with characters beyond Han script, permitted punctuation, spaces, and Discord user or role mentions 📋. Text must meet the Han-character ratio and pass checks for ASCII-art patterns and repeated characters 🗑️. Sticker-only posts may pass 🏷️.

### 😊 The happy channel

Here `natural` doth score each missive for English sentiment 🌿. A score below `0.2` consigneth the missive to the bin 🗑️. A score of `0.2` or higher earneth the configured happy reaction 🎉.

### 👀 The eyes channel

The bot keepeth watch in the channel named by `config.channels.eyesChannelId`, or in channels named `eyes` or `👀` when that setting is empty 🏰. It doth seek 👀 by matching templates at several scales in supported images, GIFs, videos, stickers, and media embeds 🔍.

- 👀 A missive whose media passeth muster earneth an 👀 reaction.
- 🔥 Should its media lack the eyes, the bot rendereth a likeness of the missive with avatar, name, and role colour. It posteth the likeness meeting its end, deleteth the original, and anon deleteth the animation.
- 🎭 Fortune chooseth the effect, never the same twice running. **Burn** 🔥 consumeth it in flame, **dust** 🌬️ scattereth it to the wind, **melt** 🫠 giveth it a 1993-style screen wipe, **crt** 📺 snuffeth it out like an old telly, and **black hole** 🕳️ draweth it past the event horizon.
- 💬 Text-only missives must bear 👀, an eye-themed custom emoji, or an eye-themed sticker. Pins, joins, and other system notices are spared 🔔. Set `config.eyes.filterTextMessages` to `false` to scan media alone.
- 🎞️ The scanner sampleth up to five frames of animated media, including animated WebP and APNG. It spareth the missive if busy or if the media cannot be fetched or decoded. Downloads come from Discord or another approved media host and are capped at 50 MiB 📦.
- ⚙️ The effects ship as animated WebP. Set `config.eyes.effectFormat` to `gif` should thy client have need of it 🎞️.

Grant the bot **Manage Messages**, **Attach Files**, and **Read Message History** in this channel 📜. Set `ffmpeg` upon the host for scanning and effects 🛠️. The CapRover image provideth it and the Noto fonts used to render missives.

### 🎲 Keywords, slang, and chance

- 🔑 A missive containing `guh` summoneth a GIF.
- 📚 Ask what a known abbreviation meaneth and the bot doth answer. Use its full phrase and it may reply with the shorter form.
- ♟️ For a missive that reacheth the random-event handler, the bot casteth separate lots for a configured reaction and a marketplace-style reply. Each hath a one-in-a-hundred chance 🎲.

## The tools of the trade 🛠️

| Tool          | Its charge                                                      |
| ------------- | --------------------------------------------------------------- |
| Node.js 22 🟢 | Runneth the bot.                                                |
| discord.js 💬 | Speaketh with Discord.                                          |
| sharp 🖼️      | Rendereth images and GIFs.                                      |
| natural 🌿    | Scoreth the sentiment of missives.                              |
| ffmpeg 🎞️     | Decodeth animated media and rendereth the eyes-channel effects. |

## Bring the bot to life ⚙️

### 1. Gather thy dependencies 📦

With Node.js 22 to hand, run the following in the repository 🛠️.

```bash
npm install
```

### 2. Provision thy token 🔐

Put thy Discord bot token in `.env` and keep it close 🔑. Enable the **Message Content** and **Server Members** intents for thy bot in the Discord Developer Portal 📜.

```env
TOKEN=your_discord_bot_token
```

### 3. Bring it forth 🚀

```bash
npm start
```

When the bot cometh online, it registereth its slash commands globally with Discord 🕹️.

## Put it to the proof 🧪

Run the tests to try the message rules, emoji battles, image rendering, and eyes scanner 🔍.

```bash
npm test
```

For tests, formatting, type checking, and lint in one charge 🛠️, run `npm run checkall`. To include the full set of eyes media fixtures 🎞️, run `npm run test:full`.

## Fit it to thy realm ⚙️

The bot hath guild, channel, role, and custom emoji IDs in its source 🆔. For a new server, review [`config.ts`](config.ts), [`index.ts`](index.ts), and the modules in [`lib/`](lib/) 🔍. Shared settings dwell in [`config.ts`](config.ts), larger datasets in [`config/`](config/), and image templates in [`img/`](img/) 🗂️.

## From branch to release 🌿

- 🔀 For a feature, branch from `dev` and open thy pull request back into `dev`.
- 🚀 For a release, branch from `dev` with a name ending in `-rc` and open thy pull request into `main`. A push to `main` doth trigger the CapRover deployment 📦.
