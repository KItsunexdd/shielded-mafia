# Shielded Mafia

**Mafia where the host is a suspect too.** Roles and votes travel in shielded Zcash memos. After the game the host opens its books, and anyone can replay every move from the chain. A wrong deal, a false count or a lie to the detective shows. A host that whispers to a friend does not, and we say so.

[![tests](https://github.com/KItsunexdd/shielded-mafia/actions/workflows/check.yml/badge.svg)](https://github.com/KItsunexdd/shielded-mafia/actions/workflows/check.yml) ![Zcash testnet only](https://img.shields.io/badge/Zcash-testnet_only-f4b41a) [![MIT](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

### [▶ Play now](https://kitsunexdd.github.io/shielded-mafia/) · [Judge a real game from testnet](https://kitsunexdd.github.io/shielded-mafia/catch.html) · [An honest game](https://kitsunexdd.github.io/shielded-mafia/audit.html#latest-chain)

No install, no wallet, no account. In English or Russian.

![The host announces that Clara is out with three votes. The players say four of them voted for Emir and nobody for Clara. The player accuses the host, the books open, and the check of day 1 fails](docs/media/caught.gif)

*The practice table: the host counts three votes against Clara, the players say none, and the signed ballots settle it. Here the network is simulated and the page plays every seat; the signatures and the audit are the real ones.*

## For judges: five minutes

1. **[Judge a real game](https://kitsunexdd.github.io/shielded-mafia/catch.html).** Your browser reads a finished game from Zcash testnet in about ten seconds, without a wallet. You hear only what the table heard, look at four signed ballots, and say whether the host lied. Then the books open. Some of our hosts did lie, because we told them to.
   Or go straight to [a host that lied](https://kitsunexdd.github.io/shielded-mafia/audit.html#lied-chain) and see which checks it failed.
2. **[Do the same with an honest game](https://kitsunexdd.github.io/shielded-mafia/audit.html#latest-chain)** and step through it, vote by vote.
3. **[Play against a crooked host yourself](https://kitsunexdd.github.io/shielded-mafia/?host=vote)**, on a simulated network. Compare the two columns after each vote and accuse it when two votes or more are wrong.
4. **[Be the crooked host](https://kitsunexdd.github.io/shielded-mafia/?be=host).** The mafia has paid you. You see every card and every signed vote, and you choose what to announce. Fool the table if you can. Then the books open and the audit lists each of your lies.

## The idea in one minute

Every Mafia game trusts one person completely: the host. It deals the roles, counts the votes and answers the detective. Online, nobody can check it. We keep the host and make it accountable:

1. **A promise.** Before any role exists, the host sends all players a hash in a shielded memo. A *future* block then deals the roles, so nobody can choose them.
2. **Sealed play.** Roles, votes and night answers are encrypted memos. Outsiders see only that something happened.
3. **Signed votes.** Each player signs ballots in their own browser. The host can't invent one.
4. **Open books.** Afterwards the host publishes the viewing key of a wallet made for this one game, and anyone replays it.

This is Zcash's own idea turned into a game: **private while it matters, provable afterwards.**

### What works today

| Part | State |
|---|---|
| Full game on Zcash testnet: every role, ballot and answer in shielded memos | Played eight times, twice with a host that lied on purpose |
| Audit from the chain, in the browser or with zecd | Passes the six honest games and fails both crooked ones |
| Judge a real game: hear a finished testnet game as the table did and decide whether its host lied | Works, read from the chain by the browser. If the public servers fail, the page says so and uses the copy saved with the site |
| Browser game with scripted players: against a host that may cheat, or as the crooked host | Works, on a **simulated network**. The 3D table is our own WebGL code, without a library |
| Telegram table: [@shielded_mafia_bot](https://t.me/shielded_mafia_bot) | Rehearsed on testnet with real wallets and a stand-in chat. It runs on our own computer, one table at a time; `/status` answers when it is up. No group of people has played in it yet |
| AI players sold for TAZ, running on Overpay inference | One whole game, five real Overpay orders. The buyer was our own test wallet |
| Ballots from a player's own wallet | Work from separate desktop wallets (zecd). Phone wallets are not yet tried |

## 1. Team

- Name: KItsunexdd
- Role: solo participant

## 2. Project description

**Who it is for.** Groups who play Mafia (Werewolf) in a chat and don't all trust the same host. And anyone who wants to feel, in two minutes, what a viewing key is for.

**The problem.** A host can favour friends, change a role or miscount a vote, and nobody can prove it. Ordinary apps ask you to trust their server.

**The solution.** The four steps above. Two details make them hold: the promise also fixes the six players, their keys and how long each vote lasts; and every living player sends one shielded transaction per phase, even with nothing to do, so activity doesn't give the mafia away.

**Expected result.** A finished game ends with a file and a key. Anyone can check every claim the host made, long after the game, without asking the host for anything else.

Six seats: 1 mafia, 1 detective, 4 citizens. Scripted players fill empty seats, so one person can play alone. In the practice game catching the host is the second half: you compare what it counted with what the players say, accuse it or not, and say what it did. Then the same audit that checks real games answers.

**Or take the host's chair.** You may lie to the detective, name another victim and move votes. One missing vote looks like a lie of the mafia; after a second one the table opens your books. In 350 simulated games per strategy an honest host sees the mafia win about 37% of the time, and a careful liar about 85%. The table can be fooled. The audit found the lies in every game we checked, because the memos, the ballots and the promise are signed and already in blocks.

### Why this way, and what others did

| | Who deals | Who knows the roles during play | What you can check afterwards |
|---|---|---|---|
| **This project** | A future block | The host | The whole game, from one viewing key: deal, every vote, every count, every night answer |
| [Ghost Town](https://github.com/neromtoobad/ghosttown) (Zcash, October 2026) | The host's browser, with its own random seed | The host | That the deal wasn't changed, and any role a player chooses to prove. Votes go through a relay and only totals are published |
| [Fair Mafia](https://github.com/Natalidae/fair-mafia-zcash) (Zcash, this weekend too) | A future block | The host | That the deal was fair, and any role a player chooses to prove. Nights and votes happen at the table, off the chain |
| zk.poker, mental poker | The players together | Nobody | Nothing needs checking, but all players must be online for every card |
| zkMafia, LeoMafia | A zero-knowledge circuit | Each player their own | That each move was legal |

Ghost Town put Mafia roles into shielded memos before us and plays on mainnet. What we add is a deal nobody can pick and, after the deal, nights, votes and counts that can be audited too. We chose a host over mental poker because Mafia is played in group chats by people who answer when they can: there one absent player would stop everybody, here that player only misses a vote.

## 3. Zcash integration

| Zcash feature | What it does here |
|---|---|
| Encrypted memos | Carry the role to each player, ballots to the host, and night answers back |
| Diversified addresses | Each seat gets its own ballot address in the host's wallet, so a payment with no visible sender still reaches the right seat |
| Block hash | Adds randomness that the host can't know when it locks in its secret |
| Unified Full Viewing Key | Opens one finished game to everyone, without giving spending power |
| ZIP 321 payment requests | Turn a signed ballot into a link or QR code that a wallet can open |
| Full privacy policy | Every send from our software uses `FullPrivacy` and its game memos carry 0 TAZ. A ballot from a player's own wallet carries 0.00001 TAZ, because some wallets refuse zero, and follows that wallet's policy |

**Why not encrypted messages on a cheaper chain?** A commitment and sealed roles would work there. Two things would not come for free:

- **Ballots without a visible sender.** On a transparent chain somebody pays for each ballot, and that account points to the player or to a relay we would have to trust. In Zcash the sender, the receiver and the amount are hidden by the payment itself.
- **One key that opens everything the host wrote.** With encrypted chat we could publish the messages we like and keep quiet about the rest. The viewing key shows what this wallet sent, also what the host would rather forget. A lie sent from another wallet, or from a rewritten wallet that hides it, carries the host's signature, so the player who got it holds the proof.

The price is time: a phase waits for blocks. On a private server the game would be faster, but the order of events, the clock and the completeness of the log would be the host's own word.

### Who can see what

| | During the game | After the game |
|---|---|---|
| Player | Own role, own ballots, own night answers | Everything in this game |
| Host | All roles and all ballots | Everything in this game |
| Other people on chain | That shielded transactions happened, with their time, size and fee. No sender, receiver, amount or memo | Everything, once they have the published key |
| Telegram | Who joined, the address and public key they joined with, whether a person's ballot has been mined, public announcements. Never a role or a vote | The roles and the game file posted in the group |
| Overpay and its model provider (AI tables only) | The role and night answers of AI seats (an AI detective's answer can name a person), and what living players write in the group by day. Never a person's own role memo or ballot | Same |
| lightwalletd server | Our IP address and which transactions our wallets fetch | The same, and that of anyone who rebuilds a game in the browser |

### What guarantees what

- **Zcash:** memos are encrypted, records can't be edited later, order and block times are public.
- **This app:** fair dealing, honest counting and the audit. Players sign ballots with an Ed25519 key that stays in their browser, so the host can't vote for them. Scripted and AI seats are run by the host, so their votes are only as honest as it is. The host signs every memo with one key. The promise fixes it and the bot's first message names it, so a player who was told a lie holds proof of it.
- **Third parties:** we rely on `testnet.zec.rocks` for chain data. Set `ZCASH_SERVER` (for example to `zebra://127.0.0.1:18232`) to use your own node instead. The audit page and the judging page read blocks from `zcash-testnet.chainsafe.dev`, compute each transaction's id from its bytes, and check that ZecBlock (formerly CipherScan), a second operator, lists the same shielded transactions in the same blocks. They talk to nobody else.

### What the audit proves

We attacked our own audit as a dishonest host, nine times. Twenty-one cheats got through in total: miscounted votes, false roles, two promises, a lie sent from a second wallet, a voting link withheld from one player. Each is now closed and tested.

**[All twenty-one, what it can't prove, and how the three audits differ](docs/audit.md).** Why we built it this way is in the [decision log](docs/decisions.md).

## 4. Installation

For the browser game and the browser audit: nothing. For the rest: Python 3.12 or newer, **no packages**. The browser tests also want Node.js 22 or newer.

```
git clone https://github.com/KItsunexdd/shielded-mafia && cd shielded-mafia
```

Only to host games on testnet, or to audit without trusting our page, you also need [zecd](https://zecd.org), on macOS or Linux. It is built with Rust, which can take a while:

```
cargo install zecd --version 0.11.0-rc1 --locked
```

## 5. Running the project

**A scripted game in the terminal, in one second,** on a simulated network. Add `--crooked` for a host that lies about the first vote, or `--crooked D2` for the second:

```
python3 -m shielded_mafia demo
```

**The site, locally.** Open http://localhost:8791 after:

```
python3 -m http.server 8791 --bind 127.0.0.1 --directory web
```

**Audit a testnet game with zecd.** This makes a new watch-only wallet from the published key and takes about 20 seconds. No coins needed:

```
python3 -m shielded_mafia audit examples/latest-table.json
```

**Play on testnet.** The first command prints an address; fund it from a [faucet](https://fauzec.com), then play. Allow about 15 minutes, because each phase waits for blocks:

```
python3 -m shielded_mafia wallets up
python3 -m shielded_mafia demo --network testnet --out games/mine.json
```

**Host a Telegram table.** Copy `.env.example` to `.env`, put in a token from [@BotFather](https://t.me/BotFather), and run:

```
python3 -m shielded_mafia telegram --page https://kitsunexdd.github.io/shielded-mafia
```

Add the bot to a group as an admin and send `/new`, or send `/new` to the bot in private to play alone against scripts. Players open the [player page](https://kitsunexdd.github.io/shielded-mafia/play.html), create a key and send the bot `/join` in private; `/begin` starts. Before the deal the bot shows the promise and everybody's key. Four blocks before a vote closes it tells each person in private whether their ballot has been mined.

**AI players (optional).** With `OVERPAY_TOKEN` in `.env`, `/ai` sells AI players for the empty seats: 0.005 TAZ a game, to an address that belongs to the group. Once the payment is mined, every move of those seats is bought as an [Overpay](https://overpay.com) inference order, capped at 5 cents a move, $1 a game and $5 a day. By day they read what people write before they speak and vote. The game ends with a receipt, its file lists the order ids, and `python3 -m shielded_mafia sales` shows the books. An undelivered payment stays valid for the group's next table. There are no refunds, because a shielded payment doesn't show who sent it. Testnet coins have no value, so this is a test payment, not income.

## 6. Testing

```
python3 -m unittest discover -s tests -t .
```

**Expected results:** 131 tests pass in about half a minute, without a network. They play dozens of honest games, then cheat in more than thirty ways. Both audits, in Python and in JavaScript, must catch every one and agree on every check, and nothing a player sends may make an honest host look guilty. The browser's own Orchard code must read real testnet transactions exactly as zecd does, open nothing after a single changed byte, and notice a server that hides, moves or swaps a transaction. Without Node.js 22+ the browser tests are skipped.

### Evidence on testnet

Eight complete games are on chain. On the [explorer](https://testnet.zecblock.com) a stranger sees only that something shielded happened.

| Game | Who played | Blocks | Audit from the chain |
|---|---|---|---|
| **`564d388e`** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#lied-chain)) | Six scripts and **a host told to lie** about the first day's vote | 4764935 to 4765009 | **Fails** 5 of 26 checks. On day 1 the ballots put out seat 6, and the host announced seat 3. Every later lie in the report follows from that one |
| **`2133c445`** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#lied2-chain)) | Six scripts and another host told to lie | 4765968 to 4766045 | **Fails** 4 of 24 checks. On day 1 the ballots were a tie, so nobody leaves, and the host announced that seat 5 is out |
| **`3fe4aae9`** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#latest-chain)) | Live table: two seats on the player page, four scripts | 4763956 to 4764042 | 23 of 23 |
| `592aea5a` ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#ai-chain)) | Five bought AI players, one script on the player page | 4763454 to 4763494 | 18 of 18 |
| `8b4cec4d` ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#live-chain)) | Live table, the rehearsal shown in the video | 4763366 to 4763439 | 23 of 23 |
| `6f14e1f7` ([file](examples/long-game.json)) | Six scripts, four nights | 4763804 to 4763892 | 31 of 31 |
| `fdcfa695` ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#short-chain)) | Six scripts, the mafia caught on day 1 | 4765920 to 4765959 | 18 of 18 |
| `4ceda676` ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#real-chain)) | Six scripts, the first game | 4762736 to 4762770 | 18 of 18 |

**The live tables were rehearsals.** Two of the six seats used the real player page, each in its own browser, and paid the page's link from its own wallet. A script pressed the buttons, and the bot's messages went to a log instead of Telegram.

**The AI game.** Our own test wallet paid the 0.005 TAZ (`169406f110aebdc893f9331a9a001a143d409d5e9e20a23c74e73c056ff7abb7`), and the bot saw it 85 seconds later. Five real Overpay orders cost 0.133 cents together, all answered with legal moves. It was played before receipts and before AI players learned to read the chat; tests cover those.

<details><summary>Transactions of the honest game <code>3fe4aae9</code></summary>

| Step | Block | Transaction |
|---|---|---|
| The host's promise | 4763956 | `997d1ca5a7de06105f37570c906ca293d903ca078cc9c57d34039fa3f9e982cb` |
| Six roles in one transaction | 4763964 | `78739cd3f4b3475525340992dd6bf9000ed99d9aaeaabb2cadf7576469dda545` |
| A ballot paid from a player's own wallet | 4763994 | `4ddbf9be44a03499740630ef1ea849f21e10178c834eebad35d6a18e6431f443` |
| Result | 4764042 | `a7debf830af6219b89022a32832156c3dd6fc270cf03164dca409c93b4b51a2b` |

</details>

## 7. Limitations

**Incomplete:** no group of people has played a live table yet, and phone wallets are not tried.

**Limits of the idea:**

- **The host knows the roles during the game** and could whisper them to a friend. The audit proves the game was run correctly, not that the host kept quiet. Removing this needs mental poker or multi-party computation.
- **One person with several accounts can take several seats,** and friends can share what they know in private, as in any online game. The bot marks equal names. Play with people you know.
- **The host plays the scripted and AI seats.** The audit proves that their ballots were counted, not that nobody told them how to vote. In our simulation with two people and four scripts, a host that steers the scripts always makes its friend win. Scripts are for practice and for filling a seat or two; with six people the host has nothing to steer.
- **The host can stop a game** before the reveal, or prepare several in different wallets and go on with the one it likes. Players hold the promise of an abandoned game, so they notice, but nothing prevents it. A miner who finds the seed block could also discard it.
- **The audit proves that a game was run correctly, not that it is the game you played.** Compare the promise it shows with the one in your wallet or chat.
- **A player can prove a role.** The host signs every role memo, so that a lie sent from another wallet can be proven. The same signature lets a citizen show the memo and end all doubt. If all six do it, the mafia has no chance. The bot asks the table not to, as any online Mafia bans screenshots, but nothing enforces it.
- **A phase waits for blocks.** On testnet the bot's 20-block vote takes about 8 minutes, and the 12-block vote of a table for one about 5. On mainnet, with 75-second blocks, it would take 25, so a real table there suits a game played over an evening or a few days. A ballot that is mined late doesn't count.

**Privacy:**

- **Telegram links a person to an address,** and the reveal makes addresses public. Use a new address for each game.
- **The signing key is kept in the browser's storage for this site,** and another page on `kitsunexdd.github.io` could read it. It can sign ballots of one game and can't spend anything. Create a new one for every game; the page and the bot refuse a key they have seen in the last one.
- **Phone wallets stand out.** They pay a different fee from scripted players, so an outsider may tell people from scripts, though not the mafia from a citizen. Pay ballots from shielded funds only.
- **The provider of AI seats sees their roles,** and people in the chat may try to talk an AI player into saying its role. By day the mafia's AI is told that it is a citizen, so it has nothing to confess; a detective still can. An AI seat never sees anybody else's card.
- **Our first three published games reuse the addresses of scripted players.** Later games don't.

Not audited by professionals. Testnet only.

## Origin, reuse and license

- The idea and the research date from 16 December 2026. All code here was written during Zcash Build Weekend, from 19 December. No earlier code was used.
- Reused software: zecd (separate program, installed by you). No code was copied from other projects.
- The characters and the heading typeface were made for this game. [`tools/font.py`](tools/font.py) draws the letters, and a test checks that the site uses exactly that file.
- The voices in the video are synthetic; its music and sounds are generated by a script.
- License: [MIT](LICENSE).
