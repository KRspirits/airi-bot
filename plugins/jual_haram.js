import { bmPlugin } from './haram.js';

// Arahan 'jual_haram' (plugin berasingan, sebahagian black market).
export default {
    name: 'jual_haram',
    alias: [],
    category: 'haram',
    execute: (ctx) => bmPlugin.execute({ ...ctx, cmd: 'jual_haram' }),
};
