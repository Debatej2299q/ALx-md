# ALx-MD

A modern, modular WhatsApp bot powered by **Baileys 7.2.1**. ALx-MD ships with
95 commands across general, tools, fun, group, downloader, owner, and utility
categories — plus a clean folder-based architecture that makes adding your own
commands trivial.

> **Node.js 22.22.2 or newer is required** (the YouTube downloader dependency
> requires it). Node 22 LTS or 24 LTS is recommended.

---

## Features

- 🤖 **Baileys 7.2.1** — the latest multi-device WhatsApp Web API.
- 🔐 **Dual login** — pairing code (`AUTH_MODE=pairing`) or terminal QR code (`AUTH_MODE=qr`).
- 🧩 **Modular commands** — drop a file in `commands/<category>/` and it loads automatically.
- ⚙️ **Layered configuration** — runtime settings → `.env` → `config.json` → defaults.
- 👑 **Owner controls** — private/public mode, broadcast, restart, shutdown, stats.
- 🛡️ **Group moderation** — antilink, warnings, welcome, goodbye, promote/demote, tag-all.
- 😴 **AFK mode** — persistent away status with mention/reply notices in groups and DMs.
- 📥 **Downloaders** — YouTube audio/video, TikTok, Instagram, and Pinterest (with native sticker packs).
- 🎨 **Media tools** — stickers, image conversion, TTS, QR codes, AI images.
- 📊 **Persistence** — JSON storage for group settings, warnings, and usage stats.
- ♻️ **Hot reload** — reload commands without restarting the process (`.reload`).

---

## Requirements

| Requirement | Version |
| ----------- | ------- |
| Node.js     | `>= 22.22.2` |
| npm         | `>= 10` |
| WhatsApp    | A phone with the app to link the bot |

`ffmpeg` is bundled via `ffmpeg-static`, so no system package is needed for
video stickers or audio conversion.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your local configuration
cp .env.example .env

# 3. Edit .env and set at least OWNER_NUMBER
#    OWNER_NUMBER=919876543210   (country code, digits only)

# 4. Start the bot
npm start
```

On first run the bot asks for a login:

- **Pairing mode** (default): a pairing code is printed in the terminal. Open
  WhatsApp → **Linked devices** → **Link with phone number** and enter the code.
- **QR mode**: a QR code is printed. Open WhatsApp → **Linked devices** →
  **Link a device** and scan it.

Your session is stored in `auth/`. Keep that folder private — it grants access
to the linked account. To re-pair, delete `auth/` and restart.

---

## Configuration

ALx-MD reads configuration from four layers, **highest priority first**:

1. `data/settings.json` — written by owner commands such as `.settings`, `.setprefix`, `.mode`.
2. `.env` — your local, git-ignored configuration.
3. `config.json` — committed defaults.
4. Built-in defaults in `src/config.js`.

That means a value changed at runtime (e.g. `.setprefix !`) persists in
`data/settings.json` and overrides `.env`. Delete `data/settings.json` to reset
back to `.env`.

### `.env` reference

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `BOT_NAME` | `ALx-MD` | Display name used in messages. |
| `BOT_VERSION` | `3.0.0` | Shown in `.info` / banner. |
| `BOT_PREFIX` | `.` | Command prefix. Multiple prefixes: separate with `\|`, e.g. `.\|!\|/`. (`ALX_PREFIX` and `PREFIX` are accepted aliases, but `PREFIX` is ignored when it looks like a system path.) |
| `AUTH_MODE` | `pairing` | `pairing` (code) or `qr` (terminal QR). |
| `PRIVATE_MODE` | `true` | `true` = owner only, `false` = everyone. |
| `BOT_TIMEZONE` | `Asia/Kolkata` | Timezone for `.time` and logs. |
| `MARK_ONLINE` | `true` | Mark the bot online on connect. |
| `OWNER_NUMBER` | — | Owner phone number(s), digits with country code. Comma-separate multiple. |
| `OWNER_NAME` | `DebaTej` | Owner display name. |
| `FEATURE_AUTOREAD` | `false` | Automatically read incoming messages. |
| `FEATURE_AUTOTYPING` | `false` | Show "typing…" before replies. |
| `FEATURE_REJECT_CALLS` | `false` | Reject incoming calls automatically. |
| `FEATURE_ANTILINK_DEFAULT` | `false` | Enable antilink in new groups by default. |
| `FEATURE_WELCOME_DEFAULT` | `false` | Enable welcome messages in new groups. |
| `FEATURE_GOODBYE_DEFAULT` | `false` | Enable goodbye messages in new groups. |
| `WARN_LIMIT` | `3` | Warnings before a member is removed. |
| `COMMAND_COOLDOWN` | `3000` | Per-user cooldown in ms. |
| `MESSAGE_DELAY` | `1000` | Delay between outgoing messages in ms. |
| `MAX_RETRIES` | `3` | Reconnect retry budget. |
| `MAX_MEDIA_MB` | `64` | Maximum media download size in MB. |
| `YT_COOKIE` | — | Optional YouTube cookie for restricted videos. |
| `IG_COOKIE` | — | Instagram session cookie (required for Instagram downloads). |
| `GITHUB_TOKEN` | — | Optional GitHub token to raise API limits. |
| `AI_MODEL` | `openai` | Pollinations text model for `.ai`. |
| `AI_IMAGE_MODEL` | `flux` | Pollinations image model for `.imagine`. |
| `SESSION_DIR` | `auth` | Session storage folder. |
| `DATA_DIR` | `data` | Runtime data folder. |
| `COMMANDS_DIR` | `commands` | Command source folder. |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error`. |
| `WA_VERSION` | — | Pin a WhatsApp Web version, e.g. `2,3000,1023223821`. |

---

## Commands

Use the configured prefix (default `.`). `<prefix>` below stands for your
prefix. Aliases are shown in brackets.

### ⚡ General

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `alive` | `status` | Quick bot status card |
| `help` | `h` | Show details for one command |
| `info` | `botinfo`, `about` | Technical information about the bot |
| `menu` | `commands`, `cmds` | Show every command grouped by category |
| `owner` | `creator`, `contact` | Get the bot owner contact card |
| `ping` | `latency` | Measure the bot response time |
| `uptime` | `up` | How long the bot has been running |

### 🧰 Tools

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `base64` | `b64` | Encode or decode Base64 text |
| `calc` | `calculate`, `math` | Safely evaluate a math expression |
| `crypto` | `price`, `coin` | Show live cryptocurrency prices |
| `define` | `dictionary`, `meaning` | Look up a word in the dictionary |
| `github` | `gh` | Look up a GitHub user or repository |
| `hash` | `digest` | Create a cryptographic hash of text |
| `ip` | `ipinfo` | Look up IP address or domain information |
| `lyrics` | `lyric` | Find song lyrics |
| `password` | `passgen` | Generate a strong random password |
| `qr` | `qrcode` | Create a QR code image from text |
| `shorturl` | `tinyurl`, `short` | Shorten a long URL |
| `sticker` | `s`, `stiker` | Convert an image, GIF or short video into a WhatsApp sticker |
| `take` | `steal`, `wm` | Change a sticker pack name and author |
| `time` | `clock` | Show the current time in a timezone |
| `toimg` | `tophoto`, `unstick` | Convert a sticker into a PNG image |
| `translate` | `tr` | Translate text between languages |
| `tts` | `say` | Convert text into a voice message |
| `uuid` | `guid` | Generate one or more UUID v4 values |
| `vv` | `viewonce`, `rescue` | Open a view-once photo, video, audio or document |
| `weather` | `w`, `climate` | Get current weather for a city |
| `wiki` | `wikipedia` | Look up a topic on Wikipedia |

### 🎮 Fun

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `8ball` | `eightball`, `ask` | Ask the magic 8-ball a question |
| `advice` | `advise` | Get a piece of advice |
| `ai` | `gpt`, `chat` | Chat with a free AI model |
| `cat` | `catpic` | Get a random cat picture |
| `coinflip` | `flip`, `toss` | Flip a coin |
| `compliment` | `compli` | Send a genuine compliment |
| `dare` | `dares` | Get a random dare |
| `dice` | `roll` | Roll a dice |
| `dog` | `dogpic` | Get a random dog picture |
| `fact` | `facts` | Get a random fun fact |
| `imagine` | `imagegen`, `gen` | Generate an AI image from a prompt |
| `joke` | `funny` | Get a random joke |
| `meme` | `memes` | Get a random wholesome meme |
| `quote` | `quotes` | Get an inspirational quote |
| `rate` | `rating` | Rate anything out of 100 |
| `roast` | `burn` | Playfully roast a member |
| `ship` | `love`, `match` | Calculate compatibility between two members |
| `truth` | `truths` | Get a random truth question |
| `wouldyou` | `wyr`, `wouldyourather` | Get a would-you-rather question |

### 👥 Group

Admin or owner permissions are enforced where required.

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `add` | `addmember` | Add a phone number to the group |
| `admins` | `adminlist` | List the group admins |
| `antilink` | `nolink` | Automatically remove links from non-admins |
| `demote` | `unadmin` | Remove a member from group admins |
| `goodbye` | `setgoodbye` | Configure goodbye messages |
| `groupinfo` | `ginfo`, `group` | Show details about the current group |
| `hidetag` | `ht` | Send a message and silently mention everyone |
| `kick` | `remove` | Remove a member from the group |
| `link` | `gclink`, `invite` | Get the group invite link |
| `members` | `memberlist` | List group members |
| `mute` | `close` | Only admins can send messages |
| `poll` | `vote` | Create a WhatsApp poll |
| `promote` | `admin` | Promote a member to group admin |
| `revoke` | `resetlink` | Revoke the current invite link and create a new one |
| `setdesc` | `gdesc` | Change the group description |
| `setname` | `gname` | Change the group name |
| `tagall` | `everyone`, `mentionall` | Mention every member of the group |
| `unmute` | `open` | Allow everyone to send messages again |
| `warn` | `warns` | Warn, list or reset group warnings |
| `welcome` | `setwelcome` | Configure welcome messages |

### 📥 Downloaders

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `insta` | `ig`, `instagram`, `reel` | Download Instagram posts, reels or photos |
| `pinterest` | `pint`, `pin` | Search Pinterest and send photos or stickers |
| `pint-pack` | `pinpack`, `pintpack`, `pinterest-pack` | Send a real WhatsApp sticker pack built from a Pinterest search |
| `play` | `song`, `music` | Download audio from YouTube |
| `tiktok` | `tt`, `ttdl` | Download a TikTok video or photo slideshow |
| `video` | `ytvideo`, `mp4` | Download a YouTube video as MP4 |
| `ytsearch` | `yts` | Search YouTube and show the top results |

> Instagram downloads need a valid `IG_COOKIE`. YouTube may require `YT_COOKIE`
> for age-restricted or bot-checked videos.

**Pinterest examples**

```text
.pint cat aesthetic img 3     # send 3 photos
.pint cat aesthetic s 5       # send 5 stickers
.pint s 5 cat aesthetic       # same, mode/quantity can be anywhere
.pint-pack cat aesthetic 10   # send a 10-sticker pack named "Cat Aesthetic"
```

`pint-pack` sends a real WhatsApp sticker pack: the bot builds the pack ZIP,
uploads it, and relays a native `stickerPackMessage`, so the whole set can be
added with one tap. Quantity is 3–30 (default 10). If the pack message cannot
be sent, the bot falls back to individual stickers.

### 👑 Owner

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `block` | `ban` | Block a contact |
| `broadcast` | `bcast` | Send a message to every group the bot is in |
| `join` | `joinlink` | Join a group from an invite link |
| `leave` | `leavegroup` | Leave the current group or a group by JID |
| `mode` | `pm` | Switch between private and public mode |
| `reload` | `reloadcmds` | Reload command files without restarting |
| `restart` | `reboot` | Restart the bot process |
| `setbio` | `botbio` | Change the bot profile status |
| `setbotname` | `botname` | Change the bot profile name |
| `setprefix` | `prefix` | Change the command prefix |
| `settings` | `config`, `set` | View or update runtime settings |
| `shutdown` | `stopbot` | Stop the bot process |
| `stats` | `statistics` | Show command and usage statistics |
| `unblock` | `unban` | Unblock a contact |

### 🔧 Utility

| Command | Aliases | Description |
| ------- | ------- | ----------- |
| `afk` | `away`, `brb` | Set an AFK status and auto-notify people who mention or reply to you |
| `gcjid` | `gjid`, `groupjid` | Get a group JID from a link or the current chat |
| `getpp` | `pp`, `avatar` | Fetch a user profile picture |
| `jid` | `myjid`, `id` | Show JID details for debugging |
| `nowa` | `wanumber`, `checkwa` | Check which numbers are registered on WhatsApp |
| `profile` | `me`, `userinfo`, `whois` | Show a user profile picture and bio |
| `save` | `keep`, `download` | Save a replied media message into the chat |

### 😴 AFK

```text
.afk                     # mark yourself AFK with the default reason
.afk eating dinner       # set a custom reason
.afk off                 # clear AFK manually (aliases: back, stop, clear)
```

While you are AFK, mentioning or replying to you in **any group or DM** makes
the bot reply with your reason and how long you have been away. The notice is
rate-limited to once per chat per minute. Sending any normal message clears your
AFK automatically and welcomes you back; the bot ignores its own outbound
messages so returns are not triggered by replies it sends.

Run `npm run commands` at any time to print the current list from the source.

---

## Project Structure

```
ALx-md/
├── index.js                 # Entry point: load commands, start bot, graceful shutdown
├── config.json              # Committed default configuration
├── .env.example             # Documented environment template
├── ecosystem.config.cjs     # PM2 deployment config
├── commands/
│   ├── general/             # alive, help, info, menu, owner, ping, uptime
│   ├── tools/               # calculators, converters, lookups, stickers…
│   ├── fun/                 # games, AI, quotes, images
│   ├── group/               # moderation and group management
│   ├── downloader/          # YouTube, TikTok, Instagram
│   ├── owner/               # bot administration
│   └── utility/             # JID/profile helpers
├── src/
│   ├── config.js            # Layered settings loader (runtime > .env > config.json)
│   ├── logger.js            # pino-based logger
│   ├── database.js          # JSON persistence (groups, warnings, stats)
│   ├── registry.js          # In-memory command registry
│   ├── loader.js            # Recursive command loader and alias registry
│   ├── handler.js           # Message dispatch, permissions, moderation, events
│   ├── bot.js               # Baileys socket, auth, reconnect logic
│   └── utils/               # message, media, permissions, http, math, help…
├── scripts/
│   ├── check.js             # Syntax + loader + utility validation
│   └── list-commands.js     # Print every command grouped by category
├── data/                    # Runtime JSON (ignored by git)
└── auth/                    # WhatsApp session (ignored by git)
```

### Adding a command

Create a file under any `commands/<category>/` folder:

```js
export default {
  info: {
    name: 'hello',
    alias: ['hi'],
    desc: 'Say hello',
    usage: '{prefix}hello',
    cooldown: 2000
  },

  async execute(ctx) {
    return ctx.reply('👋 Hello!')
  }
}
```

The loader picks it up on the next start (or after `.reload`). Use `ctx.reply`,
`ctx.send`, `ctx.sock`, `ctx.m`, `ctx.isGroup`, `ctx.isOwner`, and the helpers
in `src/utils/`.

---

## Scripts

| Script | Description |
| ------ | ----------- |
| `npm start` | Start the bot. |
| `npm run dev` | Start with Node's `--watch` for development. |
| `npm run check` | Syntax check, utility tests, and command loader validation. |
| `npm run commands` | Print the current command list grouped by category. |

---

## Deployment

### PM2 (recommended for VPS)

```bash
npm install -g pm2
npm install
cp .env.example .env   # then edit it
pm2 start ecosystem.config.cjs
pm2 logs alx-md
pm2 save
pm2 startup
```

### Plain server

```bash
npm install --omit=dev
node index.js
```

Use a process manager or `systemd`/`tmux` to keep the bot alive. On first login,
watch the logs for the pairing code or QR and link your WhatsApp device.

---

## Runtime Settings

Owner commands write to `data/settings.json`, which overrides `.env`:

```text
.mode public            # allow everyone to use the bot
.mode private           # owner only
.setprefix !            # change prefix (separate multiple with |)
.settings               # show current runtime settings
.settings bot.name MyBot# update a setting by dotted key
.stats                  # command usage statistics
```

Delete `data/settings.json` to discard runtime overrides and fall back to `.env`.

---

## Troubleshooting

| Problem | Fix |
| ------- | --- |
| `EBADENGINE` / install fails | Upgrade to Node `22.22.2+` (or `24.15+`). Use `nvm use 22`. |
| Pairing code never appears | Ensure `OWNER_NUMBER` is set and `AUTH_MODE=pairing`. Reopen WhatsApp → Linked devices. |
| Session logged out / bad session | Delete the `auth/` folder and restart to pair again. |
| Commands do nothing | Check `PRIVATE_MODE`; in private mode only the owner may run commands. Try `.mode public`. |
| Instagram downloads fail | Set a valid `IG_COOKIE` from a logged-in browser session. |
| YouTube download fails | Set `YT_COOKIE` for restricted videos; ensure Node is new enough. |
| Wrong prefix | Check `.env` `BOT_PREFIX`, or a runtime override in `data/settings.json`. |
| Bot ignores group messages | Make sure the bot is a group member and the prefix is correct. |

---

## Credits

- **[Baileys](https://github.com/WhiskeySockets/Baileys)** — WhatsApp Web API library.
- **Founder**: [@debatej2299q](https://github.com/debatej2299q)
- **Co-Founder**: [@manjisama1](https://github.com/manjisama1)

## License

MIT — see [LICENSE](LICENSE).
