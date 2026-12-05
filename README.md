<p align="center"><img src="icon.svg" width="128" height="128" alt="RO:NW Bot icon"></p>
<h1 align="center">RO:NW Bot</h1>
<p align="center">Quest &amp; daily automation for Ragnarok: The New World on MuMuPlayer · Windows 10 / 11 · portable</p>

**Latest: 0.1.5** · 2026-12-05  
[Download ROW_Bot_v0.1.5.zip](https://github.com/xxdadixx/rownw-bot/releases/download/v0.1.5/ROW_Bot_v0.1.5.zip) (179 MB) · [Install guide and all versions](https://xxdadixx.github.io/rownw-bot/)

### What's new in 0.1.5
- Updates installed from inside the app work again. Before, Restart to finish closed the app and nothing was installed. If that happened to you, download this version once from the update website; later updates install from the app. The app now closes only once the installer has started; if it does not start, the app stays open and says so.
- Detect All registers every saved login, also logins numbered in sequence (such as …111, …114, …118). Before, most of them were taken for one account and never registered, so Deep Scan checked only 2 of 4 logins and Start never ran the others. Run Detect All once to add the missing accounts. Deep Scan now lists any saved login it skips, with the reason.
- Detect All no longer stops with "the game logged in …, not …" when the Welcome back banner is misread by a letter: it checks the login on the Account panel instead, as account switching already does.
- The game's "currently in an Offline Battle … Do you want to continue?" prompt is answered: a run confirms it (it plays that character), and Detect All and Deep Scan cancel it and leave that character's Offline Battle running (its class and level stay unread). Before, the bot tapped behind the prompt until the scan failed.
- Start now says what it started: which instances, which accounts in what order, their characters, and the Auto pool. Every account it skipped gets the reason (no enabled characters, login not saved on that emulator, emulator busy or not running). Starting an instance that is already running says so instead of doing nothing.
- Pause says what it paused or resumed, that the game stays open and logged in, and how to carry on. The toolbar button reads Resume while everything is paused. Pausing one instance or account lists what is still running.
- Stop asks first, lists what is running, and explains what stopping does: the current routine is cut off at its next safe step, routines already done today stay done, and the cut one runs again at the next Start. F8 still stops at once without asking. Pause and Stop are greyed out while nothing runs.
- Results show in the bar under the toolbar. Information hides after 12 seconds (not while the mouse is on it); warnings and errors stay until you close them. A scheduled start leaves its start report on screen.
- Buttons light up under the mouse and show a ring when you move with Tab. Start, Detect All, Deep Scan, Rescan and Export logs show a spinner while they work. Detect All, Deep Scan and Sync Login &amp; UID say where they started.

Installed copies update themselves: the app checks [the update website](https://xxdadixx.github.io/rownw-bot/) every few hours. Every release file: [GitHub releases](https://github.com/xxdadixx/rownw-bot/releases).

This repository holds only the update website and the release files.

> Automating a game may break its Terms of Service. Use at your own risk. Not affiliated with the game's publishers.
