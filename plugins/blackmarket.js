import { bmPlugin } from './haram.js';

// 🌙 BLACK MARKET: buka 12 malam - 7 pagi sahaja. Senarai, beli (nombor), jual (jual).
export default {
    name: 'blackmarket',
    alias: [],
    category: 'haram',
    execute: (ctx) => bmPlugin.execute(ctx),
};
