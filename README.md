<p align="center"><img src="icon.svg" width="128" height="128" alt="RO:NW Bot icon"></p>
<h1 align="center">RO:NW Bot</h1>
<p align="center">Quest &amp; daily automation for Ragnarok: The New World on MuMuPlayer · Windows 10 / 11 · portable</p>

**Latest: 0.1.1** · 2026-12-04  
[Download ROW_Bot_v0.1.1.zip](https://github.com/xxdadixx/rownw-bot/releases/download/v0.1.1/ROW_Bot_v0.1.1.zip) (179 MB) · [Install guide and all versions](https://xxdadixx.github.io/rownw-bot/)

### What's new in 0.1.1
- Account switching: when the game answers a login with "Account verification failed", the bot now logs that account in again (up to twice) instead of tapping the title screen until the switch timed out after 3 minutes. A misread "Welcome back" banner no longer cancels a switch; the Account panel still checks the login and UID.
- Guild Dailies: when the guild quest is listed below other quests in the quest tracker and the character stands still, the bot finds it within about 20 seconds and taps it, instead of idling for up to 5 minutes. The round is reported complete only after a full tracker search on the field.
- Characters are no longer duplicated under the instance's name ("Android Device-3", then "(2)", "(3)") when Character Info does not open. The run now counts for the character of the account logged in there, or for nobody when the bot cannot tell. Duplicates left by earlier versions are removed automatically.
- Death is recognised even though the map and menus stay visible around the Death screen: the bot revives (Return to save point by default) instead of carrying on and failing Guild Dailies, Cat Cargo and Quest Board with "Cannot auto-navigate while dead."
- One window: the app now always opens the new window, with the instance list on the left and pages for the Dashboard, Accounts, Insights, Activity log, Settings and every instance, account and character. The old window and its "Classic view" are gone, and its settings are removed from config.yaml automatically.
- Where things moved: task switches, Time Corridor and After dailies are on Settings; the emulator list, Rescan and MuMu folder are in the instance list (right-click) and on Settings; Start / Pause / Stop are in the toolbar and on each instance's page; Character Details is the character's page (Overview, Stats, Wealth, Trade). Deep Scan All Logins is on each instance's page and in its right-click menu.
- Errors, warnings and "update ready" now show on every page, under the toolbar.
- Each character's portrait from Select Character (kept when the bot scans or switches characters) shows in the instance list, on the character and account pages and on the dashboard; the status is a coloured ring around it. Portraits stay on your PC and are never part of an update or an export.

Installed copies update themselves: the app checks [the update website](https://xxdadixx.github.io/rownw-bot/) every few hours. Every release file: [GitHub releases](https://github.com/xxdadixx/rownw-bot/releases).

This repository holds only the update website and the release files.

> Automating a game may break its Terms of Service. Use at your own risk. Not affiliated with the game's publishers.
