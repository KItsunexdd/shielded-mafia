# Decision log

| Decision | Why |
|---|---|
| Keep a host and make it accountable | Hostless play needs mental poker; a checkable host is achievable and easy to explain |
| Roles from secret + future block hash | Neither side can steer the deal alone |
| One wallet per game | Publishing a viewing key opens the whole wallet, including any later game |
| Ed25519 signatures on ballots | An earlier version used tokens made by the host, so the host could have forged votes |
| One mafia seat out of six | With two, the first scripted games ended in a mafia win about 87% of the time |
| Everybody sends a transaction each phase | Silence would reveal citizens |
| Promises go to all players, not to the host's own address | The first testnet game showed that a viewing key hides the sending side of payments to oneself, so an auditor could not tell who wrote the promise |
| The browser host cheats in the first game and in about half of the later ones | Judges and players can see why the audit matters, instead of reading about it |
| Browser game uses a simulated network, and says so | Blocks take 25 seconds; a first try must fit in two minutes. The real game is one click away |
| Two audit implementations | A slip in one rarely repeats in the other, and tests compare them. Shared blind spots are possible, see below |
| Scripted players by default | Judges can play alone without accounts or API keys |
| zecd instead of zcash-devtool | It reports which diversified address received a note, which ballots depend on |
| Attack our own audit, then rewrite the protocol | A review as a dishonest host found seven cheats that both audits passed: a lie corrected later, a misdelivered answer, a trap ballot address, a swapped key, a replayed vote, a voting window chosen late, hidden extra games. Protocol 2 closes them and each is a test |
| A night answer must belong to a played night | A second review found that a host could sign an "answer" for a phase that never was: both audits passed and the detective was fooled. Now the memo grammar, both audits and the player's page refuse it |
| A memo the player holds can be checked against the opened wallet | A third review found the gap: a viewing key shows one wallet, and a host has others. It could tell the truth from the game wallet and lie to the same player from another. The lie carries the host's signature, so now the page and the audit use it as proof |
| A voting link is not trusted by itself | Anybody can post a link in a group. One with a stranger's key made the page call the honest host a forger. Now the key counts only if it signed the role |
| AI seats answer in the middle of every night | An AI citizen has nothing to think about, so a quick answer told the group that nobody at the AI seats was special |
| Only the table's own people can start or close it | Anybody in the group could close somebody else's table |
| A sale is written to disk and survives a failed game | A shielded payment shows no sender, so we can't send it back. Instead it stays valid until AI players have really played |
| The host's key is shown in the chat and pinned by the player's page | A fourth review signed a lie with a second key. The page trusted whichever key the voting link named, and the opened game could disown the memo. Now a second key has to appear in public, and the page stops offering votes when the keys differ |
| A promise is judged by its own key, never by a link | That fix opened another hole: a stranger's link made the page call the honest promise a forgery. A fifth review found it. Now the link is blamed, a newer promise can replace a wrong one, and conflicting memos are kept as evidence |
| Scripted mafia sometimes claims "I checked" too | Only the true detective used to say it, so one line in the chat proved two cards |
| Signatures that libraries disagree about are refused | Our Python accepted one and Node.js didn't. A player could have made one audit accuse an honest host |
| AI players speak after the people | They used to talk the moment a day opened, so nobody could convince them of anything |
| Memos that are not text count too | Our wallet adapter skipped them, so a host could have written something that the audit never saw. Now any such memo fails the check |
| One key, one game | The game id is short, so a patient host could search for a second game with the same one and replay an old ballot of a reused key. The bot refuses a used key before the deal, the player's page after it |
| Scripted players get new addresses in every game | Fixed ones linked all our published games to one wallet |
| The game id is part of the commitment | A host can't keep several promises for one game |
| Every memo is signed and has one legal spelling | Python and JavaScript read `2.0`, `NaN` or a repeated key differently, so a player could have framed an honest host |
| A phase ends a fixed number of blocks after its announcement is mined | Earlier the host named the window, and could have picked it after reading the ballots |
| All six seats get a night answer, dead ones too | The size of the transaction stays the same and says nothing |
| The host saves its secret before the promise, and opens unfinished games | Otherwise a crash would look like cheating, or cheating like a crash |
| In the browser, the host swaps its secret instead of silently swapping two cards | Players could never have noticed the old trick. Now the two hashes differ on screen, which is the same check the audit makes |
| The host announces vote counts in the browser game | Players can reason: one spoken vote too many means the mafia lied, more than one means the host did. In simulations a citizen who compares them wins about 80% of games, one who votes at random 69% |
| The practice table never says "the host cheated" by itself | A bot used to shout it, which solved the puzzle for the player. Now two columns show the votes, the mafia may lie about its own, and a faked count is always off by at least two |
| The player says *what* the host did, not only whether it cheated | A yes or no is a coin flip. Four answers with the evidence beside them are a question one can reason about |
| A last call before each phase closes | On a live table a payment can fail without a word. Four blocks before the end the bot tells the group how many ballots are in blocks, and tells each person in private whether theirs is. It never says what a ballot holds |
| The bot names the roles after the reveal | The viewing key is public by then, and players want to know who the mafia was without opening a file |
| The host signs the voting link, and an early ballot doesn't count | A seventh review edited the bot's link: swapped names made a player vote for the wrong person, and a wrong round let a vote wait for a later day. Both audits passed, because the ballot itself was genuine |
| The audit page reads the chain itself | It used to check only a file, so a judge had to install zecd to see anything real. Now it fetches blocks and opens the memos with the published key, in plain JavaScript without libraries |
| A host that lies on testnet | Tests had caught a liar thousands of times, a real chain never. Now one published game must fail |
| Sales count what a group paid, not invoices | One payment per invoice lost the money of a second payer and of anybody who opened an old link. Now the group has one address, and owes nothing only when games delivered match coins received |
| Only the page itself may say that it read the chain | An eighth review uploaded a game file that claimed to be rebuilt from testnet, and the page believed it. Now such a claim in a file is dropped, and both servers must call a transaction too new before the page skips it |
| A role memo stays provable, and the bot asks people not to show it | Without the signature a host could lie from another wallet and deny it. A card that the player alone could open in any way (a trapdoor commitment to the player's own key) would give both, but it needs a new protocol |
| An accusation names one lie | "The host cheated" won every time against a host that always cheats, and cost nothing on a lost last day. Now it is about the count, where the player has two columns to compare. Other lies are asked about at the end |
| By day the mafia's AI believes it is a citizen | People talk AI players into confessing. What the model was never told can't be talked out of it |
| A line for the table, and one person needed to begin | A group could hold the only table by closing and reopening it, or by starting games of six scripts. Now whoever was told "busy" first is called first |
| A stranger's card is refused before it is compared | A player could paste a genuine card from somebody else, and the page said that the honest host had signed two stories. Now the card must name the player's own key |
| Scripted seats are admitted to be the host's | A host that steers four scripts always wins for its friend, and every audit passes. Scripts whose choices follow from the committed secret could be replayed by anybody, but the talk they react to is not on the chain |
| One place in the line per person, a quarter of an hour once somebody waits | The first version of the line had its own hole: a person with twenty groups could fill it |
| The one who opened the table begins it | A guest could take a seat and begin before the others had sat down. After ten minutes, or at a full table, any seat may |
| The dead keep silent, and signed memos are removed from the chat | A dead detective could still tell everything, with the host's signature as proof. As an admin the bot deletes both. It can't see a screenshot or a private message |
| Bots forgive a bluff more easily | In simulations a mafia player who claimed "I checked" every day won 0 to 4% of the games, so the best play was to say nothing |
| Broken games are also made at random | Thousands of damaged transcripts go through both audits, and players who send rubbish sit at honest tables. The two audits have to agree on each, and the honest host has to pass |
| You can be the crooked host | Reviews agreed that one practice game was enough and nobody came back for a second. Now you play the other side: lying to the table is a puzzle with a score, and losing to the audit is the point of the project. A simulation set the rule: the table forgives one odd vote, never two, so greed gets caught in about a quarter of games |
| You can judge a real game | The practice table is simulated, and the audit page gives the answer at once. Between them was a hole: nobody could play with a real game. Now you hear a testnet game as its table did, open four of the signed ballots, and commit to an answer before the books open. The words of scripted players are not on the chain, so the page shows only what is: announcements and signed ballots |
| A table for one votes in 12 blocks, not 20 | Nobody else needs the time, and a first visitor waits five minutes instead of eight |
| No betting | Out of scope and against the event rules |
| A paper theatre in plain WebGL (`web/stage.js`, no library) | Depth makes the table feel like a room, and sealed ballots visibly go into one block. Without WebGL 2, or on a phone during the game, the flat drawings stay |

## Three bugs only a real run could show

Our first testnet game passed every test and the host's own audit. A separate watch-only wallet then failed it: a viewing key does not show the sending side of a payment that a wallet makes to itself, and the host had written its promises to its own address. Now every promise goes to all six players, and the audit checks that each got the same one. The second bug appeared in protocol 2: a fresh watch-only wallet refuses to derive an address again once it has found a payment there, so the audit stopped with an error on an honest game. It now asks the wallet whether the address is its own. The third waited at the live table: in a rehearsal with real wallets the player page showed no buttons at night, because the tests covered its library and not the page. A test now opens the whole page for every role, phase and language.
