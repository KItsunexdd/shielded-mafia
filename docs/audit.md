# What the audit proves

We attacked our own audit as a dishonest host, nine times. Twenty-one cheats got through in total. Each is now closed and is a permanent test (most are in `cheats()` in [`tests/test_game.py`](../tests/test_game.py), those against the player's page in [`tests/page.js`](../tests/page.js)).

| A dishonest host tries to | What stops it |
|---|---|
| Change the secret, a player, the seed block or the voting time after the deal | All of them are in the commitment |
| Promise different things to different players | Every player must have received the same memo |
| Tell a player a false role, or correct the lie later | Exactly one role memo per seat, sent before the first night, equal to the deal |
| Lie to the detective, then send the true answer at the end | Exactly one answer per seat and night, sent between that night and the next phase |
| Send the true memo from the game wallet and a false one from another wallet, or from wallet software rewritten to hide it from the viewing key | The viewing key can't show the false one, but the player holds the false memo with the host's signature on it. The player's page warns about two different promises, roles or answers and about a link with another host key, and the audit page (or `verify --memo`) checks a memo you hold against what the wallet sent before the game ended |
| Sign the lie with a second key, so that the opened game disowns it | The chat names the host's key (its first 128 bits) before the deal, and so does the player's page. If the promise, the role and the voting link don't name the same key, the page warns and offers no vote |
| Write something that is not text, or name a first block after an earlier promise | Memos that aren't text are read too and fail the check, and the audit refuses a late first block |
| Send the detective a signed "answer" for a night nobody played | The audit refuses answers for unplayed phases, and the player's page shows only memos the host signed, never for a later night than the newest link it has opened |
| Send somebody's answer to a friend, or a copy of it | Answers may only go to their own seat. All six seats get one each night, in one transaction, so size and timing tell nothing |
| Give a player a ballot address outside the game wallet, so votes vanish | A wallet made from the published key must recognise each address as its own |
| Swap a player's key for its own and vote in their place | The role memo carries the key, the player's page compares it, and so does the audit |
| Replay a vote the player has changed | Ballots are numbered and the highest number counts |
| Pick the voting time after reading the ballots | A phase ends a fixed number of blocks after it was announced |
| Announce a result the ballots don't give, or a wrong winner | The audit counts the signed ballots again |
| Prepare several games in one wallet and keep the best | The game wallet may hold only one commitment, as far back as the audit looks (see below). An older promise stays in the players' wallets. The player's page says so when the same key is dealt in again, but nobody can prove to others why a host started over |
| Publish a file that says it was rebuilt from the chain | Only the page itself may say so, after it has read the blocks |
| Tell the scripted seats how to vote | **Nothing stops this.** The host runs them. Play with people if it matters |
| Stay silent about a ballot it ignored | Reports list silent seats and every ballot that didn't count, with the reason |
| Stop the game before the reveal | The audit says the game is unfinished. Our Telegram host opens its books after a crash too, and the file can be checked up to that point |
| Post a voting link with swapped names, a missing player or the wrong round | The host signs every link, so nobody else can edit one. The page shows the round, refuses an unsigned link, and a false link that the host did sign is proof against it: compare the link with the signed phase memo. The audit doesn't read links by itself |
| Keep the voting link from one player, so that they miss the round | Every phase also starts with a signed memo to each player's wallet. Pasted into the player's page, it is enough to vote |
| Let a friend vote before the vote is announced, in a game with very short votes | A ballot mined before the announcement doesn't count. The promise fixes the length of every vote, and the bot and the page show it before the deal |

It also works the other way: players and strangers can't make an honest host look guilty. With the published viewing key anybody can write a memo that looks sent by the game wallet, so the audit ignores everything after the host's final message. Every memo has exactly one legal spelling and every signature one verdict, so the two audits can't read it differently.

## Three ways to run it

| | Reads | Trusts |
|---|---|---|
| The audit page, on a file | The game file | Whoever gave you the file |
| The audit page, "Rebuild it from the chain" | Blocks and raw transactions from a public testnet server. The page opens the memos with the published viewing key itself ([`web/orchard.js`](../web/orchard.js), no libraries) and checks each note against its commitment on chain. It computes every transaction's id from its bytes, and a second operator must name the same block hashes and list the same shielded transactions in every block. If the two differ, the page gives no verdict | The two operators not to lie together, and our page. It doesn't check block headers or proof of work, and it says how many transactions it skipped because they use a newer format |
| `python3 -m shielded_mafia audit` | Blocks, with zecd and a new watch-only wallet | A light wallet server, or your own node with `ZCASH_SERVER` |

Only the key, the first block and the host's opened secret are taken from the file in the last two. They look for an earlier game in the same wallet 100 blocks (page) and 1000 blocks (command) before the first block that the host names. The page stops 3000 blocks after it, about 20 hours on testnet; a longer game needs the command.

## What it can't prove

- That the host kept quiet about the roles during the game.
- That the host prepared only this one game. Other games would be in other wallets, with other promises.
- That this is the game you played. Compare its promise and the host's key with what your wallet and the chat show.
- That the host sent nothing else. A rewritten wallet can hide a memo from the viewing key. Whoever received it can still check it on the audit page.
- Why a ballot is missing. The report names the silent seats; a player who did vote can show the transaction.
