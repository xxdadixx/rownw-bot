<p align="center"><img src="icon.svg" width="128" height="128" alt="RO:NW Bot icon"></p>
<h1 align="center">RO:NW Bot</h1>
<p align="center">Quest &amp; daily automation for Ragnarok: The New World on MuMuPlayer · Windows 10 / 11 · portable</p>

**Latest: 0.1.6** · 2026-12-05  
[Download ROW_Bot_v0.1.6.zip](https://github.com/xxdadixx/rownw-bot/releases/download/v0.1.6/ROW_Bot_v0.1.6.zip) (179 MB) · [Install guide and all versions](https://xxdadixx.github.io/rownw-bot/)

### What's new in 0.1.6
- Four new daily tasks, each with its own switch on Settings (on by default). They run once a day per character, right after Check-in &amp; Mail, and are skipped when the game shows they are already done.
- Guild Sign-In: taps Sign In under Guild Benefits.
- Free Shop Meals: takes the free Daily Hearty Meal in the Supply Shop and in the Guild Shop. It buys only when the price is 0 and the button says Free.
- Free Pet Wish: makes the free Wish x1 in the Common pool. It never uses tickets and never taps Wish x10.
- Retrieve Rewards: taps Retrieve All on Event &gt; Retrieve to collect the rewards of dailies you missed. It is free; if the game ever asks for currency, the bot cancels.
- The app starts again after a run on a frozen emulator. Before, a frozen MuMu instance could leave the bot's own ADB stuck after the app closed, and the next start showed "No usable ADB" until it was ended by hand. Closing the app and starting it now end a stuck ADB of the bot (never MuMu's own) and start it again.
- Launch instances (Settings &gt; Emulator): pick which MuMu instances to start, and the bot starts them and opens the game on each one. It first checks every instance's settings and says, in plain words, what doesn't match what the bot needs (1280×720 landscape, DPI 240, ADB reachable, the game installed) and how to fix it. Fix settings sets the resolution and DPI of a stopped instance for you; MuMu applies them when the instance starts. It doesn't start the bot: press Start when the games are open.
- Start now starts MuMu for you. Press Start on an instance, account or character (or let the scheduled start run) and, if its MuMu instance is stopped, the bot starts it, fixes its display settings first when they are wrong, opens the game, logs in and runs the tasks. A running instance whose game is closed gets the game opened. Several instances start together; each begins as soon as its own game is open. Accounts set to Auto still use instances that are already running.
- After the bot opens the game, it waits for the game to finish starting before it presses Back. Before, a Back press during the start-up screen sent the game behind Android's home screen and the run got stuck there. If the game ever ends up behind the home screen, the bot now brings it back to the front.
- Deep Scan All Logins (Accounts &gt; Discover) now opens a window where you tick the instances to scan. Press Scan and every ticked instance scans at the same time; stopped instances are started first (MuMu, then the game). When the last one finishes, one message lists each instance's result and any login that was skipped or failed. A login open on another instance is still skipped, never logged into: scan again to catch it. The one-instance Deep Scan on the instance page also starts a stopped instance.
- Saving accounts no longer crashes a run when another program (antivirus, Windows Search) holds the file for a moment: the bot tries again for up to 2 seconds.

Installed copies update themselves: the app checks [the update website](https://xxdadixx.github.io/rownw-bot/) every few hours. Every release file: [GitHub releases](https://github.com/xxdadixx/rownw-bot/releases).

This repository holds only the update website and the release files.

> Automating a game may break its Terms of Service. Use at your own risk. Not affiliated with the game's publishers.
