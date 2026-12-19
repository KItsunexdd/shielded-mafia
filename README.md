# Shielded Mafia

**Mafia where the host is a suspect too.** Roles and votes travel in shielded Zcash memos. After the game the host opens its books, and anyone can replay every move from the chain and catch a lie.

**[Play now](https://kitsunexdd.github.io/shielded-mafia/)** in a browser, about two minutes, nothing to install · **[Inspect a real testnet game](https://kitsunexdd.github.io/shielded-mafia/audit.html#real)**

![The host announces that Clara is out, although three voices say they voted for Emir. The player accuses the host, the books open, and two checks fail](docs/media/caught.gif)

*Three players say they voted for Emir, the host says Clara is out. You accuse it, its books open, and the signed ballots prove the lie. (Practice table, simulated network.)*

Category: Games & Entertainment. Network: **Zcash testnet only**. No real money, no betting.

## For judges

| Criterion | What to look at |
|---|---|
| Functionality | The browser game, three complete testnet games in [`examples/`](examples), and the tests (section 6) |
| Use of Zcash | Section 3: memos, diversified addresses, a future block hash and a one-game viewing key each do a job the game needs |
| Usefulness & creativity | The cheating host is part of the game: you play, then guess whether it lied, then the audit tells you. The host cheats in about half of the games; add [`?host=vote`](https://kitsunexdd.github.io/shielded-mafia/?host=vote) to be sure to meet a liar |
| Privacy & security | "What the audit proves" in section 3: thirteen things a dishonest host could try and what stops each. What it can't prove is in section 7 |
| Code & docs | Two implementations of the audit, in [`verify.py`](shielded_mafia/verify.py) and [`verify.js`](web/verify.js), tested against each other, and the [decision log](docs/decisions.md) |

### What works today, and how we know

| Part | State |
|---|---|
| Full game on Zcash testnet: six players, every role, ballot and answer in shielded memos | Played, see the evidence below |
| Audit of that game from the chain, with a new watch-only wallet that gets only the published key | Passed |
| Browser game against scripted players, with a host that may cheat | Works. Its **network is simulated**; hashes, signatures and the audit are real |
| Telegram table for live players | A full game rehearsed on testnet, see the evidence below. The chat was a stand-in for Telegram. The real bot starts, but no people have played a game in it yet |
| AI players paid in TAZ, with Overpay inference | A whole game sold and played with real Overpay orders, see the evidence below |
| Ballots paid from a player's own wallet | Work with separate desktop wallets (zecd). Phone wallets are not yet tried |

### Evidence on testnet

Three complete games are on chain. Open any of them in the browser audit, or look up the transactions at [testnet.zecblock.com](https://testnet.zecblock.com): a stranger sees only that something shielded happened. To rebuild a game from the chain without trusting our files, give its file to the `audit` command (section 5).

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

**A game with bought AI players** ([open](https://kitsunexdd.github.io/shielded-mafia/audit.html#ai)). Game `592aea5a`, 20 December 2026, blocks 4763454 to 4763494, 18 of 18 checks passed. A wallet paid the 0.005 TAZ that `/ai` asked for; the payment was seen 85 seconds later and AI players took five seats. The sixth seat was played by a script through the player page, as in the rehearsal above, and drew the mafia. The AI seats placed five real Overpay orders, all answered with legal moves, for 0.133 cents together. By day four of them spoke, three voted for the mafia, and the town won. They had no evidence, mostly followed each other, and said so.

<details><summary>Transactions to look up</summary>

| Step | Block | Transaction |
|---|---|---|
| The sale | 4763449 | `169406f110aebdc893f9331a9a001a143d409d5e9e20a23c74e73c056ff7abb7` |
| The host's promise | 4763454 | `9ff45d1903f20f31b8d6eaf4191fab397971d29a3a72b5fd85b07c08735ab242` |
| Result | 4763494 | `926eb0aaf8acfdf916bd5633e79240523d94032973d1caed09ccae72e4ebc14a` |

</details>

## 1. Team

- Name: KItsunexdd
- Role: solo participant

## 2. Project description

**Who it is for.** Groups who play Mafia (Werewolf) in a chat and don't all trust the same host. And anyone who wants to feel, in two minutes, why a private chain that can be opened later is useful.

**The problem.** Mafia needs a host who knows every role. Online, that host can favour friends, change a role or miscount a vote, and nobody can prove it. Ordinary apps ask you to trust their server.

**The solution.** Shielded Mafia keeps the host but makes it accountable:

1. **Lock in.** Before roles exist, the host sends every player a hash on chain. It fixes the host's secret, the six players and their keys, the block that will deal the roles, and how long each vote lasts.
2. **Deal.** Roles come from that secret plus the hash of a *future* block. Neither the host nor the players can predict them.
3. **Play.** Every living player sends one shielded transaction per phase, even with nothing to do. So activity doesn't give the mafia away.
4. **Reveal.** The host publishes its secret and the viewing key of a wallet made for this one game. Anyone can replay the game.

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

In the browser version the host itself may cheat, and catching it is the second half of the game: compare the votes people say aloud with the host's count, remember what it promised, and accuse it when something doesn't add up.

Six seats: 1 mafia, 1 detective, 4 citizens. Scripted players fill empty seats, so one person can play alone.

## 3. Zcash integration

| Zcash feature | What it does here |
|---|---|
| Encrypted memos | Carry the role to each player, ballots to the host, and night answers back |
| Diversified addresses | Each seat gets its own ballot address in the host's wallet, so a payment with no visible sender still reaches the right seat |
| Block hash | Adds randomness that the host can't know when it locks in its secret |
| Unified Full Viewing Key | Opens one finished game to everyone, without giving spending power |
| ZIP 321 payment requests | Turn a signed ballot into a link or QR code that a wallet can open |
| Full privacy policy | Every send uses `FullPrivacy`. Host and scripted memos carry 0 TAZ |

Without Zcash the idea fails: on a transparent chain everybody would read the roles, and on a private server nobody could check the host.

### Who can see what

| | During the game | After the game |
|---|---|---|
| Player | Own role, own ballots, own night answers | Everything in this game |
| Host | All roles and all ballots | Everything in this game |
| Other people on chain | That shielded transactions happened, with their time, size and fee. No sender, receiver, amount or memo | Everything, once they have the published key |
| Telegram | Who joined, the address and public key they joined with, whether a person's ballot has been mined, public announcements. Never a role or a vote | The roles and the game file posted in the group |
| Overpay and its model provider (AI tables only) | The role and night answers of AI seats, never those of people | Same |
| lightwalletd server | Our IP address and which transactions our wallets fetch | Same |

### What guarantees what

- **Zcash:** memos are encrypted, records can't be edited later, order and block times are public.
- **This app:** fair dealing, honest counting and the audit. Players sign ballots with an Ed25519 key that stays in their browser, so the host can't vote for them. The host signs every memo with a key fixed in its promise, so a player who was told a lie holds proof of it.
- **Third parties:** we rely on `testnet.zec.rocks` for chain data. The same wallets can use your own node instead.

### What the audit proves

After the first version worked, we attacked our own audit as a dishonest host. Several cheats got through. Each is now closed and is a permanent test (`cheats()` in [`tests/test_game.py`](tests/test_game.py)).

| A dishonest host tries to | What stops it |
|---|---|
| Change the secret, a player, the seed block or the voting time after the deal | All of them are in the commitment |
| Promise different things to different players | Every player must have received the same memo |
| Tell a player a false role, or correct the lie later | Exactly one role memo per seat, sent before the first night, equal to the deal |
| Lie to the detective, then send the true answer at the end | Exactly one answer per seat and night, sent between that night and the next phase |
| Send somebody's answer to a friend, or a copy of it | Answers may only go to their own seat. All six seats get one each night, so size and timing tell nothing |
| Give a player a ballot address outside the game wallet, so votes vanish | A wallet made from the published key must recognise each address as its own |
| Swap a player's key for its own and vote in their place | The role memo carries the key, the player's page compares it, and so does the audit |
| Replay a vote the player has changed | Ballots are numbered and the highest number counts |
| Pick the voting time after reading the ballots | A phase ends a fixed number of blocks after it was announced |
| Announce a result the ballots don't give, or a wrong winner | The audit counts the signed ballots again |
| Prepare several games in one wallet and keep the best | The game wallet may hold only one commitment |
| Stay silent about a ballot it ignored | Reports list silent seats and every ballot that didn't count, with the reason |
| Stop the game before the reveal | The audit says the game is unfinished. Our own host also opens its books after a crash |

It also works the other way: players and strangers can't make an honest host look guilty. Every memo has exactly one legal spelling, so the two audits can't read it differently.

## 4. Installation

The browser game needs nothing. The rest needs Python 3.12+ and only its standard library:

```
git clone https://github.com/KItsunexdd/shielded-mafia && cd shielded-mafia
```

For testnet you also need [zecd](https://zecd.org) (and Rust to build it):

```
cargo install zecd --version 0.11.0-rc1 --locked
```

## 5. Running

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

Add the bot to a group as an admin and send `/new`. Players open the page, create a key and send the bot `/join` in private. Before any role is dealt, the bot shows the promise and everybody's key, so each player can check their own. `/begin` starts the game and `/link` repeats the voting link. Four blocks before a phase closes, the bot tells each person in private whether their ballot has been mined, so a failed payment doesn't cost a vote. After the audit it tells the group who was who. The group is also the place to watch: it gets every public announcement.

**AI players (optional, paid).** Add `OVERPAY_TOKEN=...` to `.env`. In a group, `/ai` shows a Zcash payment request for 0.005 TAZ with an address made for that sale. When the payment is mined, AI players take the empty seats for one game: they argue by day, vote, and fall back to scripted moves if the AI fails. Each thought is one [Overpay](https://overpay.com) inference order capped at 5 cents, and a whole game at $1; after that the seats play scripted moves. The host's prepaid credits pay for it; testnet coins have no value, so this is a test payment, not income.

## 6. Testing

```
python3 -m unittest discover -s tests -t .
```

The tests play dozens of honest games, then cheat in more than thirty ways (the table in section 3). Both audits, in Python and in JavaScript, must catch every one and agree on every check. Odd memos, replayed ballots and broken files must not make an honest host look guilty. Ed25519 is checked against the RFC 8032 vectors. Tests need no network; Node.js 22+ is optional and enables the JavaScript ones.

**Three bugs only a real run could show.** Our first testnet game passed every test and the host's own audit. A separate watch-only wallet then failed it: a viewing key does not show the sending side of a payment that a wallet makes to itself, and the host had written its promises to its own address. Now every promise goes to all six players, and the audit checks that each got the same one. The second bug appeared in protocol 2: a fresh watch-only wallet refuses to derive an address again once it has found a payment there, so the audit stopped with an error on an honest game. It now asks the wallet whether the address is its own. The third waited at the live table: in a rehearsal with real wallets the player page showed no buttons at night, because the tests covered its library and not the page. A test now opens the whole page for every role, phase and language.

## 7. Limitations

- **The host knows the roles during the game** and could whisper them to a friend. The audit proves the game was run correctly, not that the host kept quiet. Removing this needs mental poker or multi-party computation, with every player online for the whole deal.
- **The host could prepare many games in different wallets** and go on with only the one it likes. The promise reaches every player before the seed block, so players notice an abandoned game, but nothing prevents it. A miner who finds the seed block could also discard it.
- **The host can stop a game** before the reveal, and nothing forces it to publish the key. The audit can prove a lie, not a silence.
- **The audit proves that a game was run correctly, not that it is the game you played.** Compare the commitment it prints with the one in your wallet or chat.
- **A key changed at the very start shows only if the player looks.** The player's page warns when the host holds another key for the seat.
- **Phone wallets stand out.** They pay a different fee from our scripted players, so an outsider may tell people from scripts, though not the mafia from a citizen.
- **Anyone can screenshot a role.** No cryptography stops that.
- **Telegram links a person to an address.** Use a new address for each game, because the reveal makes it public.
- **The viewing key opens the whole wallet,** so every game gets a new one. Never reuse it.
- **AI seats weaken secrecy.** Their provider sees their roles and could narrow down the rest.
- **Timing.** A phase lasts a fixed number of blocks, about 25 seconds each on testnet. A ballot that is mined late doesn't count. The host waits two more blocks before it trusts a block, so a small chain reorganisation does no harm. This is what breaks first on a slow network.
- **The browser can't check the chain itself.** It audits the file, and says so. The `audit` command rebuilds the file from blocks.
- **The Ed25519 signer in Python is not constant time.** It signs only for scripted players.
- Not audited by professionals. Testnet only.

## Origin, reuse and license

- The idea and the research date from 16 December 2026. All code here was written during Zcash Build Weekend, from 19 December. No earlier code was used.
- Reused software: zecd (separate program, installed by you). No code was copied from other projects.
- Related work we learned from: zkMafia and LeoMafia prove moves with zero-knowledge circuits; zk.poker removes the dealer with mental poker. We keep a human-style host and make it checkable instead.
- The voices in the video are synthetic; its music and sounds are generated by a script.
- The video labels what it shows: a round at the practice table (simulated network), the scripted testnet game, and the rehearsal of the live table.
- License: [MIT](LICENSE).
