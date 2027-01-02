import { bmPlugin } from './haram.js';

// 💰 JUAL HARAM: jual semua barang haram di black market (buka 12 malam - 7 pagi sahaja).
export default {
    name: 'jualharam',
    alias: [],
    category: 'haram',
    execute: (ctx) => bmPlugin.execute({ ...ctx, args: ['jual'] }),
};
