import { malha } from './malha.js';
onmessage = ({ data }) => { const r = malha(data), t = []; for (const k of ['malha', 'agua']) if (r[k]) t.push(r[k].p.buffer, r[k].d.buffer, r[k].l.buffer, r[k].i.buffer); postMessage({ k: data.k, ver: data.ver, r }, t); };
