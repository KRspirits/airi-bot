// 🍀 LUCK pemain (peratus). Satu sumber untuk IC dan kad tangkapan.
// Sumber: joran (buff Luck & buff Rare), akuarium (Luck Legend & Secret), umpan (bonus tarik ikan).
// pd = rekod pancing pemain (dari ensureP).
export function luckBreakdown(pd) {
    const joran = Number(pd?.rod?.buff_luck ?? 0) + Number(pd?.rod?.buff_rare ?? 0);
    const akuarium = Number(pd?.akuarium?.luck_legend ?? 0) + Number(pd?.akuarium?.luck_secret ?? 0);
    const umpan = Number(pd?.umpan?.bonus_all ?? 0);
    const total = (joran + akuarium + umpan) * 100;
    return {
        total: Math.round(total * 100) / 100,
        joran: Math.round(joran * 10000) / 100,
        akuarium: Math.round(akuarium * 10000) / 100,
        umpan: Math.round(umpan * 10000) / 100,
    };
}
export function luckDariP(pd) { return luckBreakdown(pd).total; }

// Nilai Luck sebagai pecahan (0.10 = 10%), dihadkan kepada 30% supaya tak tak seimbang.
export function luckFrac(pd) {
    return Math.min(0.30, luckBreakdown(pd).total / 100);
}
