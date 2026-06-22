import client from "./client";

const log = (label, res) => { console.log(`[API] ${label}`, res.data); return res; }
const logErr = (label, err) => { console.error(`[API] ${label} error`, err.response?.data); throw err; }

export const analyzeScan = (formData) =>
  client
    .post("/api/chatbot/scan", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then((r) => log("analyzeScan", r))
    .catch((e) => logErr("analyzeScan", e));
