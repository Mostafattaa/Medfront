import client from "./client";

const log = (label, res) => { console.log(`[API] ${label}`, res.data); return res; };
const logErr = (label, err) => { console.error(`[API] ${label} error`, err.response?.data); throw err; };

export const sendAiMessage = (data) =>
  client.post("/api/ai-chat/chat", data).then(r => log("sendAiMessage", r)).catch(e => logErr("sendAiMessage", e));

export const listAiSessions = () =>
  client.get("/api/ai-chat/sessions").then(r => log("listAiSessions", r)).catch(e => logErr("listAiSessions", e));

export const getAiSession = (id) =>
  client.get(`/api/ai-chat/sessions/${id}`).then(r => log("getAiSession", r)).catch(e => logErr("getAiSession", e));

export const archiveAiSession = (id) =>
  client.patch(`/api/ai-chat/sessions/${id}/archive`).then(r => log("archiveAiSession", r)).catch(e => logErr("archiveAiSession", e));
