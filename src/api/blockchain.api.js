import client from "./client";

const log = (label, res) => { console.log(`[API] ${label}`, res.data); return res; }
const logErr = (label, err) => { console.error(`[API] ${label} error`, err.response?.data); throw err; }

export const getChain = () => client.get("/api/blockchain/chain").then(r => log('getChain', r)).catch(e => logErr('getChain', e));
export const verifyChain = () => client.get("/api/blockchain/verify").then(r => log('verifyChain', r)).catch(e => logErr('verifyChain', e));
export const getBlockByHash = (hash) => client.get(`/api/blockchain/block/${hash}`).then(r => log('getBlockByHash', r)).catch(e => logErr('getBlockByHash', e));
