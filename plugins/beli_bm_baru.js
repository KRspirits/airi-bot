import { bmPlugin } from './haram.js';

// Arahan 'beli_bm_baru' (plugin berasingan, sebahagian black market).
export default {
    name: 'beli_bm_baru',
    alias: [],
    category: 'haram',
    execute: (ctx) => bmPlugin.execute({ ...ctx, cmd: 'beli_bm_baru' }),
};
