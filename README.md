<p align="center"><img src="icon.svg" width="128" height="128" alt="RO:NW Bot icon"></p>
<h1 align="center">RO:NW Bot</h1>
<p align="center">Quest &amp; daily automation for Ragnarok: The New World on MuMuPlayer · Windows 10 / 11 · portable</p>

**Latest: 0.1.7** · 2026-12-07 · **Bug fix**  
[Download ROW_Bot_v0.1.7.zip](https://github.com/xxdadixx/rownw-bot/releases/download/v0.1.7/ROW_Bot_v0.1.7.zip) (183 MB) · [Install guide and all versions](https://xxdadixx.github.io/rownw-bot/)

### What's new in 0.1.7
- Characters with similar names are no longer merged into one. Before, names that differ only in their numbers (for example "SummerTimer12", "SummerTimer21" and "SummerTimer48" on different emulators) were read as the same character, so the second and third were filed under the first and shared its dailies. Names that differ in a number now always count as different characters, and a character the game shows with a different game ID is never matched by name alone. Look-alike letters the screen reader mixes up ("AutumnIce01" / "Autumnlce01") still count as one character. If characters were merged before, run Detect All and then Deep Scan on those emulators to register them separately.
- The guild-war results screen ("War Concluded") is now closed with Next. Before, the bot tapped a castle name on its map again and again and the login stopped with "the field HUD did not appear after Continue Adventure".
- MuMuPlayer ads (for example "10,000 draws … Download") drawn over the game are now closed by the bot. Before, the ad caught every tap and the bot kept tapping the news window behind it without getting anywhere.
- Account switching: when the game answered a login with "Account verification failed", the bot could take the next account's login for the account it was leaving and merge the two (all characters under one account, the other account gone from the queue). It no longer does, and accounts with different UIDs are never merged. If an account vanished and its characters show under another one, run Detect All and then Deep Scan on that emulator to register it again and move its characters back.
- Start no longer loses an emulator when MuMu itself was closed: the call that opened MuMu waited until it timed out and that emulator never started. An emulator still stopped 30 seconds after the launch also gets the launch again.
- Guild Dailies: when a guild quest opens the Supply Shop for an item (an arrow or bullet for 5-30 coins), the bot now buys it and the round goes on. Before, the round stopped there on every account. It buys only the item the quest selected, only when it costs the bronze coin, at most 1,000 in total and once per item; anything else is left for you, as before.
- "… registration has started! Go to the event page?" popups are answered with Cancel. Before, the bot could tap Confirm and leave the Quest Board for the event page, stalling the commission batch.
- When an emulator closes during a run (it drops off ADB), the bot starts it again in MuMu, up to twice per run, and carries on with the account it was playing and the rest of the queue. Before, that instance stopped and its remaining accounts were not run.
- Free Shop Meals waits longer for the Inventory to open when the game is slow to load it.
- Quest Board: when a commission batch is already running (the game then ignores Go), the bot finds it in the quest tracker more reliably and watches it instead of failing.
- MuMu started by the bot no longer keeps the bot's folder busy. Before, while those emulators ran, an update could not replace the app's files.
- Guild Dailies reads one-digit prices on the Buy button (a 1-coin Bullet, a 3-coin Steel Arrow). Before, it could not read them and left those items unbought.
- An emulator that closes after its accounts are all done (while the bot is only idling) no longer shows an ADB error: the bot notes it and that instance finishes normally.
- Create Accounts (Settings &gt; Account creation &gt; Create Accounts…): the bot registers new game accounts on the emulators you tick and makes their characters on the server you set (for example Skoll under Morroc). It stops when each character first appears in the game. At most 3 new accounts per emulator per day, with a few minutes between sign-ups. New accounts are marked Created and never run in Start Selected until you mark them ready.
- New accounts get a generated login name and password; the password is stored encrypted for your Windows user only. Show password on the account card reveals it; Export backup saves them in a password-protected file.
- If the game asks for a captcha, email or phone check, the bot pauses that emulator and tells you; complete it and press Resume.
- The game keeps at most 6 saved logins per emulator, and a new account pushes the oldest one off the list. Create Accounts therefore signs up on an emulator that already keeps 6 only when every saved login there has a stored password (see Password login); otherwise it shows that emulator as Full.
- Password login: right-click an account card &gt; Set password… to store its game password (encrypted for your Windows user). When that account's login is not saved on its emulator, the bot types the login and password on Login Options itself, so it no longer needs one of the 6 saved-login slots. Typing a login also adds it to the game's list of 6, so the bot only types (or signs up) on a full list when every saved login there has a stored password; otherwise it stops and says which login would drop off. Passwords are never logged or captured.

Installed copies update themselves: the app checks [the update website](https://xxdadixx.github.io/rownw-bot/) every few hours. Every release file: [GitHub releases](https://github.com/xxdadixx/rownw-bot/releases).

This repository holds only the update website and the release files.

> Automating a game may break its Terms of Service. Use at your own risk. Not affiliated with the game's publishers.
