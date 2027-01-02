import { bmPlugin } from './haram.js';

// Arahan 'bm_baru' (plugin berasingan, sebahagian black market).
export default {
    name: 'bm_baru',
    alias: [],
    category: 'haram',
    execute: (ctx) => bmPlugin.execute({ ...ctx, cmd: 'bm_baru' }),
};
