// Russian names for the audit's checks. The audit itself speaks English.
(function (root) {
  const RU = {
    "The game file is complete": "Файл игры целый",
    "Exactly one commitment is on chain": "В сети ровно одно обещание ведущего",
    "Every player got the same commitment": "Все игроки получили одно и то же обещание",
    "The game wallet wrote nothing but this game": "Кошелёк ведущего писал только об этой игре",
    "Six different players with valid keys": "Шесть разных игроков, ключи исправны",
    "The secret and the roster match the commitment": "Секрет и список игроков совпали с обещанием",
    "The commitment came before the seed block": "Обещание записано раньше решающего блока",
    "Every player got exactly one role memo, and only their own":
      "Каждый получил ровно одно письмо с ролью, и только своё",
    "Dealt roles follow from the seed": "Роли следуют из блока и секрета",
    "Roles came after the seed block and before the first night": "Роли пришли после блока и до первой ночи",
    "Ballots went to the game wallet, under the players' own keys": "Адреса для голосов и ключи игроков настоящие",
    "Everybody was in the game at the start": "В начале в игре были все",
    "The host finished the game": "Ведущий довёл игру до конца",
    "The announced winner is the real one": "Объявлен настоящий победитель",
    "opened in turn, for everybody": "фаза открыта по порядку и для всех",
    "night answers were honest, private and on time": "ночные ответы честные, тайные и вовремя",
    "the announced result matches the signed ballots": "объявленный итог совпал с подписанными голосами",
  };
  root.checkName = (name, lang) => {
    const m = name.match(/^([ND])(\d+): (.*)$/);
    if (lang !== "ru") return m ? `${m[1] === "N" ? "Night" : "Day"} ${m[2]}: ${m[3]}` : name;
    return m ? `${m[1] === "N" ? "Ночь" : "День"} ${m[2]}: ${RU[m[3]] || m[3]}` : RU[name] || name;
  };
  if (typeof module !== "undefined") module.exports = root.checkName;
})(globalThis);
