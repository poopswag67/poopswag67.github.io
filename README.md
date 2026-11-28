# Quest Log v2

An offline life-RPG app: quests, story arcs, time played, achievements and loot. It runs in your browser, installs to your home screen, and keeps all progress on your own device.

## What's new in v2

- **Today view:** opens on what's still due today and this week.
- **Story arcs:** link quests to a main quest. Every 200 XP clears a chapter, and each arc shows the hours you've invested.
- **Time played:** each quest has a duration that's logged when you tick it. Tap the clock on a quest to time a real session instead. Shows a "Day X" count, a weekly chart and hours per stat.
- **Achievements:** 33 badges with progress bars and a completion percentage. Some unlock titles you can display under your name.
- **Tap a quest's name** to edit it (name, type, stat, XP, minutes, linked arc).
- **Imports v1 saves.**
- **Themes:** Eorzea (FF14-style, default), Azeroth (WoW-style) and Classic pixel, picked in the settings. Each theme has its own look and wording.
- **Hero looks:** race (Lalafell, Miqo'te, Highlander) and job (Dark Knight, White Mage, Black Mage), plus eight collectible minions unlocked by achievements.
- **Motivation:** Duty Finder picks a quest for you (+20% EXP), Rested EXP builds up on days off and doubles your next quests, and a little cheer pops up when you finish something.
- **Summary:** today, this week, this month or all time: totals, highlights, play time by stat, and a compact list of every quest done.
- **Foldable sections**, remembered per device.
- **Hero scene:** a tiny tank jogging into the distance. Five zones (Greenwood meadow, Whispering forest, Amber dunes, Frostpeak pass, The citadel road) follow your level, or pick one yourself. Mounts: fluffy runner bird, capybara, war boar, giant snail and shiba inu, and any of them can fly. "Hide scene" collapses it and pauses the animation on that device.
- **Encrypted sync between devices** through a secret GitHub gist (see below).

## Put it online (free, about 10 minutes, works from a phone)

1. Sign up at github.com (free).
2. Tap **+ → New repository**. Name it `questlog`, set it to **Public**, and tick "Add a README". Tap **Create**.
3. In the repo, tap **Add file → Upload files** and upload every file from this folder (index.html, scene.js, sw.js, manifest.webmanifest and the four .png icons). Tap **Commit changes**.
4. Go to **Settings → Pages**. Under "Branch" choose **main** and **/ (root)**, then **Save**.
5. After a minute or two, your app is live at `https://YOUR-USERNAME.github.io/questlog/`.

The public repo contains only the app's code and generic starter quests. Your progress never leaves your phone. Never upload backup files to the repo.

## Install it

- **iPhone:** open the link in Safari → Share → **Add to Home Screen**.
- **Android:** open it in Chrome → menu → **Install app** (or "Add to Home screen").

Open it once while online. After that it works offline.

## Move your progress over

In the Claude version (v1 or v2): Settings → **Copy save data**. In this app: Settings → **Import save** → paste → **Load this save**.

## Sync between phone and PC

1. Open the app on your first device → Settings → **Sync between devices**.
2. Tap **Create a GitHub token**. Leave only the **gist** box ticked, choose an expiry (no expiration is fine), and copy the token.
3. Paste the token, choose a passphrase, and tap **Connect**.
4. On your other device, enter the **same token and passphrase**. It finds your save automatically.

After that it syncs on its own: a few seconds after each change, when you open the app, and when you're back online. If two devices both changed things while offline, the most recent save wins.

- Your save is encrypted (AES-256) with your passphrase before it leaves the device. GitHub only ever stores scrambled data.
- If you forget the passphrase, the synced copy can't be opened. Each device still has its own copy, so disconnect, delete the `questlog-save.json` gist on GitHub, and connect again with a new passphrase.
- The token is stored on each device and can only touch gists. If you lose a device, delete the token at github.com/settings/tokens and make a new one.

## Keep your progress safe

Progress is stored in this browser on this device. Use Settings → **Download backup** now and then. Deleting the app or clearing website data wipes progress that hasn't been backed up.

## Updating the app

Replace the changed files in the repo, and bump `VERSION` in `sw.js` (e.g. `questlog2-v4`). Your phone picks up the update the next time you open the app online, and your progress is untouched. You can also connect this repo to Claude and ask for changes to be pushed directly.
