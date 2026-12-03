// 🍀 LUCK pemain (peratus). Dikira dari joran (buff luck) + akuarium (luck legend & secret).
// pd = rekod pancing pemain (dari ensureP). Joran & akuarium disimpan di situ.
export function luckDariP(pd) {
    const joran = Number(pd?.rod?.buff_luck ?? 0);
    const akuarium = Number(pd?.akuarium?.luck_legend ?? 0) + Number(pd?.akuarium?.luck_secret ?? 0);
    return Math.round((joran + akuarium) * 100 * 100) / 100;
}
