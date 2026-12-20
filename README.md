# Shielded Mafia

**Mafia where the host is a suspect too.** Roles and votes travel in shielded Zcash memos. After the game the host opens its books, and anyone can replay every move from the chain and catch a lie.

[![tests](https://github.com/KItsunexdd/shielded-mafia/actions/workflows/check.yml/badge.svg)](https://github.com/KItsunexdd/shielded-mafia/actions/workflows/check.yml) ![Zcash testnet only](https://img.shields.io/badge/Zcash-testnet_only-f2bb45) [![MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

### [▶ Play now](https://kitsunexdd.github.io/shielded-mafia/) · [Face a crooked host](https://kitsunexdd.github.io/shielded-mafia/?host=vote) · [Open a real testnet game](https://kitsunexdd.github.io/shielded-mafia/audit.html#live)

Two minutes in a browser, in English or Russian. No install, no wallet, no account.

![The host announces that Clara is out with three votes. The players say four of them voted for Emir and nobody for Clara. The player accuses the host, the books open, and the check of day 1 fails](docs/media/caught.gif)

*The host counts three votes against Clara. The players say: none. You accuse it, its books open, and the signed ballots prove the lie. (Practice table: the network is simulated, the signatures and the audit are real.)*

## The idea in one minute

Every Mafia game trusts one person completely: the host. It deals the roles, counts the votes and answers the detective. In an online game nobody can check it.

Most projects remove the host with heavy cryptography. We keep the host and make it accountable:

1. **A promise.** Before any role exists, the host sends all players a hash in a shielded memo. A *future* block then deals the roles, so nobody can choose them.
2. **Sealed play.** Roles, votes and night answers are encrypted memos. Outsiders see only that something happened.
3. **Signed votes.** Each player signs ballots in their own browser. The host can't invent one.
4. **Open books.** Afterwards the host publishes the viewing key of a wallet made for this one game. Anyone replays it, and a lie about a role, a vote or an answer shows.

This is Zcash's own idea turned into a game: **private while it matters, provable afterwards.** You don't read about a viewing key here, you use one to catch a liar.

**Why not a game without a host?** Mental poker (zk.poker does it well) hides roles from everybody, but it needs all players online for the deal and again for every card that is opened. Mafia is played in group chats, by people who answer when they can. There one absent player stops everybody; here that player only misses a vote. A host that can be caught fits that table; the price is that it still knows the roles while you play, and we say so in section 7.

## For judges

**Three minutes:** [face a crooked host](https://kitsunexdd.github.io/shielded-mafia/?host=vote) and compare the two columns after the first vote. Then open a [real game](https://kitsunexdd.github.io/shielded-mafia/audit.html#live) and step through it. **With zecd installed:** one command rebuilds that game from the chain in about 20 seconds (section 5).

What each Zcash feature does is in section 3, what the audit can't prove is in section 7, and why we built it this way is in the [decision log](docs/decisions.md).

### What works today

| Part | State |
|---|---|
| Full game on Zcash testnet: every role, ballot and answer in shielded memos | Played five times, section 6 |
| Audit from the chain, with a new watch-only wallet that gets only the published key | Passed for all five |
| Browser game against scripted players and a host that may cheat | Works. The host always cheats in your first game and in about half of the later ones. The **network is simulated**; hashes, signatures and the audit are real |
| Telegram table for live players | A whole game rehearsed on testnet with real wallets and a stand-in chat. The real bot runs, but no group of people has played in it yet |
| AI players sold for TAZ, running on Overpay inference | One whole game, with five real Overpay orders. The buyer was our own test wallet |
| Ballots from a player's own wallet | Work from separate desktop wallets (zecd). Phone wallets are not yet tried |

## 1. Team

- Name: KItsunexdd
- Role: solo participant

## 2. Project description

**Who it is for.** Groups who play Mafia (Werewolf) in a chat and don't all trust the same host. And anyone who wants to feel, in two minutes, why a private chain that can be opened later is useful.

**The problem.** A host can favour friends, change a role or miscount a vote, and nobody can prove it. Ordinary apps ask you to trust their server.

**The solution.** The four steps above. Two details make them hold: the promise also fixes the six players, their keys and how long each vote lasts; and every living player sends one shielded transaction per phase, even with nothing to do, so activity doesn't give the mafia away.

**Expected result.** A finished game ends with a file and a key. Anyone can check every claim the host made, long after the game, without asking the host for anything else.

```mermaid
sequenceDiagram
    participant H as Host wallet (new for each game)
    participant C as Zcash testnet
    participant P as Six players
    H->>C: Promise: hash of the secret, players, seed block, voting time
    C-->>P: The same promise in every wallet
    Note over C: The seed block is mined. Now the roles are fixed
    H->>C: One transaction with six sealed roles
    C-->>P: Each player can open only their own
    loop Every night and day
        H->>C: Phase is open until block N
        P->>C: One signed ballot each, sealed in a memo
        H->>C: Result, and an answer to all six after a night
    end
    H->>P: Secret and viewing key of this game
    Note over C,P: Anyone replays the game and checks the host
```

In the practice game the host itself may cheat, and catching it is the second half of the game:

- After each vote you see two columns, what the host counted and what the players say. One vote that moved from row to row means the mafia lied about its vote. Two or more mean the host lied.
- As the mafia you can lie about your own vote, and you will be compared too. As the detective you may learn that the host lied to you. As a citizen you seal a hunch each night and see at the end whether you were right.
- At the end you get the evidence and say what the host did: nothing, swapped the deal, faked a vote or lied to the detective. Then the same audit that checks real games answers.

![Two columns after a vote: the host counted three votes against Clara, the players say none](docs/media/play.jpg)

Six seats: 1 mafia, 1 detective, 4 citizens. Scripted players fill empty seats, so one person can play alone.

## 3. Zcash integration

| Zcash feature | What it does here |
|---|---|
| Encrypted memos | Carry the role to each player, ballots to the host, and night answers back |
| Diversified addresses | Each seat gets its own ballot address in the host's wallet, so a payment with no visible sender still reaches the right seat |
| Block hash | Adds randomness that the host can't know when it locks in its secret |
| Unified Full Viewing Key | Opens one finished game to everyone, without giving spending power |
| ZIP 321 payment requests | Turn a signed ballot into a link or QR code that a wallet can open |
| Full privacy policy | Every send from our software uses `FullPrivacy` and carries 0 TAZ. A player's own wallet sets its own policy |

**Why not encrypted messages on a cheaper chain?** A commitment and sealed roles would work there. Two things would not come for free:

- **Ballots without a visible sender.** On a transparent chain somebody pays for each ballot, and that account points to the player or to a relay we would have to trust. In Zcash the sender, the receiver and the amount are hidden by the payment itself.
- **One key that opens everything the host wrote.** With encrypted chat we could publish the messages we like and keep quiet about the rest. The viewing key shows every memo this wallet sent, including one a cheating host would rather hide.

The price is time: a phase waits for blocks. On a private server the game would be faster, and nobody could check the host.

### Who can see what

| | During the game | After the game |
|---|---|---|
| Player | Own role, own ballots, own night answers | Everything in this game |
| Host | All roles and all ballots | Everything in this game |
| Other people on chain | That shielded transactions happened, with their time, size and fee. No sender, receiver, amount or memo | Everything, once they have the published key |
| Telegram | Who joined, the address and public key they joined with, whether a person's ballot has been mined, public announcements. Never a role or a vote | The roles and the game file posted in the group |
| Overpay and its model provider (AI tables only) | The role and night answers of AI seats (an AI detective's answer can name a person), and what living players write in the group by day. Never a person's own role memo or ballot | Same |
| lightwalletd server | Our IP address and which transactions our wallets fetch | Same |

### What guarantees what

- **Zcash:** memos are encrypted, records can't be edited later, order and block times are public.
- **This app:** fair dealing, honest counting and the audit. Players sign ballots with an Ed25519 key that stays in their browser, so the host can't vote for them. The host signs every memo with one key. The promise fixes it and the bot's first message names it, so a player who was told a lie holds proof of it.
- **Third parties:** we rely on `testnet.zec.rocks` for chain data. Set `ZCASH_SERVER` (for example to `zebra://127.0.0.1:18232`) to use your own node instead.

### What the audit proves

We attacked our own audit as a dishonest host, five times. Sixteen cheats got through in total. Each is now closed and is a permanent test (most are in `cheats()` in [`tests/test_game.py`](tests/test_game.py)).

| A dishonest host tries to | What stops it |
|---|---|
| Change the secret, a player, the seed block or the voting time after the deal | All of them are in the commitment |
| Promise different things to different players | Every player must have received the same memo |
| Tell a player a false role, or correct the lie later | Exactly one role memo per seat, sent before the first night, equal to the deal |
| Lie to the detective, then send the true answer at the end | Exactly one answer per seat and night, sent between that night and the next phase |
| Send the true memo from the game wallet and a false one from another wallet | The viewing key can't show the other wallet, but the player holds the false memo with the host's signature on it. The player's page warns about two different memos and about a link with another host key, and the audit page (or `verify --memo`) checks a memo you hold against what the wallet sent before the game ended |
| Sign the lie with a second key, so that the opened game disowns it | The chat shows the first characters of the host's key before the deal, and so does the player's page. If the promise, the role and the voting link don't name the same key, the page warns and offers no vote. A second key in the chat is itself the evidence |
| Write something that is not text, or name a first block after an earlier promise | Memos that aren't text are read too and fail the check, and the audit refuses a late first block |
| Send the detective a signed "answer" for a night nobody played | The audit refuses answers for unplayed phases, and the player's page shows only memos the host signed, never for a later night than the newest link it has opened |
| Send somebody's answer to a friend, or a copy of it | Answers may only go to their own seat. All six seats get one each night, in one transaction, so size and timing tell nothing |
| Give a player a ballot address outside the game wallet, so votes vanish | A wallet made from the published key must recognise each address as its own |
| Swap a player's key for its own and vote in their place | The role memo carries the key, the player's page compares it, and so does the audit |
| Replay a vote the player has changed | Ballots are numbered and the highest number counts |
| Pick the voting time after reading the ballots | A phase ends a fixed number of blocks after it was announced |
| Announce a result the ballots don't give, or a wrong winner | The audit counts the signed ballots again |
| Prepare several games in one wallet and keep the best | The game wallet may hold only one commitment |
| Stay silent about a ballot it ignored | Reports list silent seats and every ballot that didn't count, with the reason |
| Stop the game before the reveal | The audit says the game is unfinished. Our Telegram host also opens its books after a crash |

It also works the other way: players and strangers can't make an honest host look guilty. Every memo has exactly one legal spelling and every signature one verdict, so the two audits can't read it differently.

## 4. Installation

**Prerequisites.** For the browser game: nothing. For the rest: Python 3.12 or newer. **Dependencies:** none, only the standard library.

```
git clone https://github.com/KItsunexdd/shielded-mafia && cd shielded-mafia
```

For testnet and the audit from the chain you also need [zecd](https://zecd.org) (and Rust to build it):

```
cargo install zecd --version 0.11.0-rc1 --locked
```

## 5. Running the project

**Configuration.** Nothing is needed for the browser game, the scripted game, the tests or the audits. A Telegram table needs `TELEGRAM_BOT_TOKEN` in a `.env` file, and AI players need `OVERPAY_TOKEN` there too. The file is ignored by git.

**The browser game, locally.** Open http://localhost:8791 after:

```
python3 -m http.server 8791 --bind 127.0.0.1 --directory web
```

**A scripted game in the terminal, in one second.** It uses a simulated network and says so:

```
python3 -m shielded_mafia demo
```

**Audit a testnet game from the chain itself.** No coins needed, but zecd must be installed. This makes a new watch-only wallet from the published key and ignores our own records. `live-table.json` and `ai-table.json` work the same way, even side by side. Each took us about 20 seconds:

```
python3 -m shielded_mafia audit examples/testnet-game.json
```

**Play your own game on testnet.** The first command prints an address; fund it from a [faucet](https://fauzec.com), then play. Allow about 15 minutes, because each phase waits for blocks:

```
python3 -m shielded_mafia wallets up
python3 -m shielded_mafia demo --network testnet --out games/mine.json
```

**Live players in Telegram.** Put `TELEGRAM_BOT_TOKEN=...` in `.env` and run:

```
python3 -m shielded_mafia telegram --page https://kitsunexdd.github.io/shielded-mafia
```

Add the bot to a group as an admin and send `/new`. Players open the [player page](https://kitsunexdd.github.io/shielded-mafia/play.html), create a key and send the bot `/join` in private. Before any role is dealt, the bot shows the promise and everybody's key, so each player can check their own. `/begin` starts the game and `/link` repeats the voting link. Four blocks before a phase closes, the bot tells each person in private whether their ballot has been mined, so a failed payment doesn't cost a vote. After the audit it tells the group who was who. The group is also the place to watch: it gets every public announcement.

**AI players (optional, paid).** Add `OVERPAY_TOKEN=...` to `.env`. In a group, `/ai` shows a Zcash payment request for 0.005 TAZ, with an address made for that sale. The bot sends a link, and the player page draws the QR code. When the payment is mined, AI players take the empty seats for one game. By day they first let people write for about two minutes, read it, then each says one line in turn and votes. If the AI fails or is slow, the seat plays a scripted move. Each thought is one [Overpay](https://overpay.com) inference order. It is capped at 5 cents, a game at $1 and a day at $5; after that the seats play scripted moves. The bot sells only when the prepaid credit covers a whole game. A sale belongs to the group: if the table is cancelled, the game fails or no AI answers, the payment counts for the next table. The game ends with a receipt in the chat, and the game file lists the Overpay order ids. The host's prepaid credits pay for it; testnet coins have no value, so this is a test payment, not income.

## 6. Testing

```
python3 -m unittest discover -s tests -t .
```

**Expected results:** 92 tests pass in about half a minute (without Node.js, the twelve that run the browser code are skipped). They play dozens of honest games, then cheat in more than thirty ways (the table in section 3). Both audits, in Python and in JavaScript, must catch every one and agree on every check. Odd memos, replayed ballots and broken files must not make an honest host look guilty. Ed25519 is checked against the RFC 8032 vectors. Tests need no network; Node.js 22+ is optional and enables the JavaScript ones.

Three more bugs appeared only on the real network; the [decision log](docs/decisions.md#three-bugs-only-a-real-run-could-show) tells how.

### Evidence on testnet

Five complete games are on chain. Open any of them in the browser audit, or look up the transactions at [testnet.zecblock.com](https://testnet.zecblock.com): a stranger sees only that something shielded happened. To rebuild a game from the chain without trusting our files, give its file to the `audit` command (section 5).

**The first game** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#real)). Game `4ceda676`, 19 December 2026, six scripted players, 17 shielded transactions, blocks 4762736 to 4762770.

<details><summary>Transactions to look up</summary>

| Step | Block | Transaction |
|---|---|---|
| The host's promise | 4762736 | `b4c1f8291f0dc5d2a6a7316e933562c11b537bf91ce7e33c8263ef955244d08a` |
| Six roles in one transaction | 4762747 | `3165b0e6c4b22e52c70c0a46bba44d7db5a6af1d34f0e0eb91b7980bb4c44bbf` |
| Phase opened (N1) | 4762749 | `3295f016a3a2039d8d5cedbf4bf0f591fceda86fe7c5bf2fe85737dcdb62c43a` |
| Night answers (N1) | 4762758 | `c4f70a33591d1481e0c19f55c0010a31e6b3a4dd6d8fe500253a1db0659afa0e` |
| Phase opened (D1) | 4762760 | `d820964148eaa80d0c754e83f9200e579642ec0709728dfa67b2177c29ca70c3` |
| Result | 4762770 | `c6bd45bf750398eb235c20631db5df4d4f5878482b35550e40b4d5140bf94c4f` |

</details>

**A rehearsal of the live table** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#live)). Game `8b4cec4d`, 20 December 2026, 30 transactions, blocks 4763366 to 4763439: two nights, two days, 23 of 23 checks passed. Two of the six seats used the real player page, each in its own browser, and paid the page's link from its own wallet. A script pressed the buttons and picked at random, and the bot's messages went to a log instead of Telegram. One player changed a vote on day 1, and only the newer ballot counted.

<details><summary>Transactions to look up</summary>

| Step | Block | Transaction |
|---|---|---|
| The host's promise | 4763366 | `f8a37c3b6ac27c1bc548ee702b516d308e4e06f71b38728050e0e7551d2b38c6` |
| Six roles in one transaction | 4763375 | `6a88b8c88a5075df3db235bc8d2799906a8f24d904c7e9cc42c43a882c2f87b4` |
| A ballot paid from a player's own wallet (D1) | 4763401 | `e12e633bdedc240e398ff138b1b8d9acf8e6d511356482406607a908a8b6ec2d` |
| Result | 4763439 | `3eb11f9b6365f70438789d9739d768e9aca99481f6f05b4db106db63882295c8` |

</details>

**A game with bought AI players** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#ai)). Game `592aea5a`, 20 December 2026, blocks 4763454 to 4763494, 18 of 18 checks passed. Our own test wallet paid the 0.005 TAZ that `/ai` asked for; the payment was seen 85 seconds later and AI players took five seats. The sixth seat was played by a script through the player page, as in the rehearsal above, and drew the mafia. The AI seats placed five real Overpay orders, all answered with legal moves, for 0.133 cents together. By day four of them spoke, three voted for the mafia, and the town won. They had no evidence, mostly followed each other, and said so.

<details><summary>Transactions to look up</summary>

| Step | Block | Transaction |
|---|---|---|
| The sale | 4763449 | `169406f110aebdc893f9331a9a001a143d409d5e9e20a23c74e73c056ff7abb7` |
| The host's promise | 4763454 | `9ff45d1903f20f31b8d6eaf4191fab397971d29a3a72b5fd85b07c08735ab242` |
| Result | 4763494 | `926eb0aaf8acfdf916bd5633e79240523d94032973d1caed09ccae72e4ebc14a` |

</details>

**The newest rehearsal** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#latest)). Game `3fe4aae9`, 20 December 2026, 30 transactions, blocks 4763956 to 4764042: two nights, two days, 23 of 23 checks passed. Played like the rehearsal above, after the last protocol fix, with new addresses for every seat. Each memo the two players held was also compared with the opened wallet.

<details><summary>Transactions to look up</summary>

| Step | Block | Transaction |
|---|---|---|
| The host's promise | 4763956 | `997d1ca5a7de06105f37570c906ca293d903ca078cc9c57d34039fa3f9e982cb` |
| Six roles in one transaction | 4763964 | `78739cd3f4b3475525340992dd6bf9000ed99d9aaeaabb2cadf7576469dda545` |
| A ballot paid from a player's own wallet | 4763994 | `4ddbf9be44a03499740630ef1ea849f21e10178c834eebad35d6a18e6431f443` |
| Result | 4764042 | `a7debf830af6219b89022a32832156c3dd6fc270cf03164dca409c93b4b51a2b` |

</details>

**The longest game.** Game `6f14e1f7`, six scripted players, four nights and three days, 44 transactions, blocks 4763804 to 4763892, 31 of 31 checks passed. Its file is [`examples/long-game.json`](examples/long-game.json).

## 7. Limitations

**Incomplete:** no group of people has played a live table yet, and phone wallets are not tried. AI players learned to read the chat after the recorded AI game; that part is covered by tests only.

**Known issues and limits of the idea:**

- **The host knows the roles during the game** and could whisper them to a friend. The audit proves the game was run correctly, not that the host kept quiet. Removing this needs mental poker or multi-party computation.
- **The host could prepare many games in different wallets** and go on with only the one it likes. The promise reaches every player before the seed block, so players notice an abandoned game, but nothing prevents it. A miner who finds the seed block could also discard it.
- **The host can stop a game** before the reveal, and nothing forces it to publish the key. The audit can prove a lie, not a silence.
- **The audit proves that a game was run correctly, not that it is the game you played.** Compare the commitment it prints with the one in your wallet or chat.
- **A key changed at the very start shows only if the player looks.** The player's page warns when the host holds another key for the seat.
- **Phone wallets stand out.** They pay a different fee from our scripted players, so an outsider may tell people from scripts, though not the mafia from a citizen.
- **A player's wallet decides which coins it spends.** Pay ballots from shielded funds only. A wallet that spends transparent coins shows on chain who paid.
- **The first three published games reuse the addresses of scripted players.** They were played before scripts got new addresses in every game, so an outsider can see that the same bank ran all three.
- **Anyone can screenshot a role.** No cryptography stops that.
- **Telegram links a person to an address.** Use a new address for each game, because the reveal makes it public.
- **The audit scans from 1000 blocks before the game.** A host could hide an older promise in the same wallet, which gains it nothing that a second wallet wouldn't.
- **The viewing key opens the whole wallet,** so every game gets a new one. Never reuse it.
- **AI seats weaken secrecy.** Their provider sees their roles and could narrow down the rest. AI ballots leave at the middle of every night, whatever the cards are, but an unusually slow answer could still arrive later and hint at a role.
- **Create a new key for every game.** A ballot names its game by 32 bits. A host with a fast computer could search for a second game with the same number and replay an old ballot of a reused key. Our page and bot refuse a key they have seen in a game.
- **Timing.** A phase lasts a fixed number of blocks, about 25 seconds each on testnet. A ballot that is mined late doesn't count. The host waits two more blocks before it trusts a block, counts a vote or opens a phase after sending roles and answers, so a reorganisation of one or two blocks does no harm. On mainnet, with 75-second blocks, the same 20-block phase would take 25 minutes, so a real table there suits a game played over an evening or a few days. This is what breaks first on a slow network.
- **The browser can't check the chain itself.** It audits the file, and says so. The `audit` command rebuilds the file from blocks.
- **The Ed25519 signer in Python is not constant time.** It runs only on the computer of the host, for its memos and for scripted players. People sign in their own browser.
- Not audited by professionals. Testnet only.

## Origin, reuse and license

- The idea and the research date from 16 December 2026. All code here was written during Zcash Build Weekend, from 19 December. No earlier code was used.
- Reused software: zecd (separate program, installed by you). No code was copied from other projects.
- Related work we learned from: zkMafia and LeoMafia prove moves with zero-knowledge circuits; zk.poker removes the dealer with mental poker. We keep a human-style host and make it checkable instead.
- The voices in the video are synthetic; its music and sounds are generated by a script.
- The video labels what it shows: a round at the practice table (simulated network), the scripted testnet game, and the rehearsal of the live table.
- License: [MIT](LICENSE).
