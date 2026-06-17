import client from "./client";

const log = (label, res) => { console.log(`[API] ${label}`, res.data); return res; }
const logErr = (label, err) => { console.error(`[API] ${label} error`, err.response?.data); throw err; }

export const getAllUsers = () => client.get("/api/admin/users?limit=100").then(r => log('getAllUsers', r)).catch(e => logErr('getAllUsers', e));
export const deleteUser = (id) => client.delete(`/api/admin/users/${id}`).then(r => log('deleteUser', r)).catch(e => logErr('deleteUser', e));
export const toggleUserBan = (id, data) => client.patch(`/api/admin/users/${id}/ban`, data).then(r => log('toggleUserBan', r)).catch(e => logErr('toggleUserBan', e));

export const getAllHospitals = () => client.get("/api/admin/hospitals?limit=100").then(r => log('getAllHospitals', r)).catch(e => logErr('getAllHospitals', e));
export const deleteHospital = (id) => client.delete(`/api/admin/hospitals/${id}`).then(r => log('deleteHospital', r)).catch(e => logErr('deleteHospital', e));
export const verifyHospital = (id) => client.patch(`/api/admin/hospitals/${id}/verify`).then(r => log('verifyHospital', r)).catch(e => logErr('verifyHospital', e));
export const rejectHospital = (id, reason) => client.patch(`/api/admin/hospitals/${id}/reject`, { reason }).then(r => log('rejectHospital', r)).catch(e => logErr('rejectHospital', e));

export const getAllDonationRequests = () => client.get("/api/admin/donation-requests?limit=100").then(r => log('getAllDonationRequests', r)).catch(e => logErr('getAllDonationRequests', e));
export const updateDonationRequest = (id, data) => client.patch(`/api/admin/donation-requests/${id}`, data).then(r => log('updateDonationRequest', r)).catch(e => logErr('updateDonationRequest', e));
export const getAllReceiveRequests = () => client.get("/api/admin/receive-requests?limit=100").then(r => log('getAllReceiveRequests', r)).catch(e => logErr('getAllReceiveRequests', e));

export const getAllAlerts = () => client.get("/api/admin/alerts").then(r => log('getAllAlerts', r)).catch(e => logErr('getAllAlerts', e));
export const getAllAppointments = () => client.get("/api/admin/appointments?limit=100").then(r => log('getAllAppointments', r)).catch(e => logErr('getAllAppointments', e));
export const getDashboardStats = () => client.get("/api/admin/stats").then(r => log('getDashboardStats', r)).catch(e => logErr('getDashboardStats', e));
