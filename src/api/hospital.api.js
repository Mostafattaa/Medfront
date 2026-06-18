import client from "./client";

const log = (label, res) => { console.log(`[API] ${label}`, res.data); return res; }
const logErr = (label, err) => { console.error(`[API] ${label} error`, err.response?.data); throw err; }

export const getHospitalProfile = () => client.get("/api/hospital/me").then(r => log('getHospitalProfile', r)).catch(e => logErr('getHospitalProfile', e));
export const updateHospitalProfile = (data) => client.put("/api/hospital/profile", data).then(r => log('updateHospitalProfile', r)).catch(e => logErr('updateHospitalProfile', e));
export const changePasswordHospital = (data) => client.patch("/api/hospital/change-password", data).then(r => log('changePasswordHospital', r)).catch(e => logErr('changePasswordHospital', e));
export const getHospitalDashboard = () => client.get("/api/hospital/dashboard-stats").then(r => log('getHospitalDashboard', r)).catch(e => logErr('getHospitalDashboard', e));

export const getRequests = (type) => client.get(`/api/hospital/requests${type ? `?type=${type}` : ""}`).then(r => log('getRequests', r)).catch(e => logErr('getRequests', e));
export const getRequestById = (type, id) => client.get(`/api/hospital/requests/${type}/${id}`).then(r => log('getRequestById', r)).catch(e => logErr('getRequestById', e));
export const getFulfillmentOptions = (id) => client.get(`/api/hospital/requests/receive/${id}/fulfillment-options`).then(r => log('getFulfillmentOptions', r)).catch(e => logErr('getFulfillmentOptions', e));
export const reviewRequest = (type, id, data) => client.patch(`/api/hospital/review-request/${type}/${id}`, data).then(r => log('reviewRequest', r)).catch(e => logErr('reviewRequest', e));
export const getEligiblePatientsForDonation = (id) => client.get(`/api/hospital/donation/${id}/eligible-patients`).then(r => log('getEligiblePatientsForDonation', r)).catch(e => logErr('getEligiblePatientsForDonation', e));

export const getMatchedDonors = (params) => client.get("/api/hospital/matched-donors", { params }).then(r => log('getMatchedDonors', r)).catch(e => logErr('getMatchedDonors', e));
export const getEligibleRequestsForDonor = (donorId) => client.get(`/api/hospital/donor/${donorId}/eligible-requests`).then(r => log('getEligibleRequestsForDonor', r)).catch(e => logErr('getEligibleRequestsForDonor', e));
export const assignDonorToRequest = (data) => client.post("/api/hospital/assign-donor-to-request", data).then(r => log('assignDonorToRequest', r)).catch(e => logErr('assignDonorToRequest', e));
export const assignDonor = (type, id, data) => client.patch(`/api/hospital/requests/${type}/${id}/assign-donor`, data).then(r => log('assignDonor', r)).catch(e => logErr('assignDonor', e));
export const setUserAvailability = (userId, data) => client.patch(`/api/hospital/users/${userId}/availability`, data).then(r => log('setUserAvailability', r)).catch(e => logErr('setUserAvailability', e));

export const scheduleAppointment = (data) => client.post("/api/hospital/schedule", data).then(r => log('scheduleAppointment', r)).catch(e => logErr('scheduleAppointment', e));
export const getHospitalAppointments = () => client.get("/api/hospital/appointments").then(r => log('getHospitalAppointments', r)).catch(e => logErr('getHospitalAppointments', e));
export const completeAppointment = (id, data) => client.patch(`/api/hospital/appointments/${id}/complete`, data).then(r => log('completeAppointment', r)).catch(e => logErr('completeAppointment', e));
export const rescheduleAppointment = (id, data) => client.patch(`/api/hospital/appointments/${id}/reschedule`, data).then(r => log('rescheduleAppointment', r)).catch(e => logErr('rescheduleAppointment', e));
export const cancelAppointment = (id) => client.patch(`/api/hospital/appointments/${id}/cancel`).then(r => log('cancelAppointment', r)).catch(e => logErr('cancelAppointment', e));
export const getDonationHistory = () => client.get("/api/hospital/donations/history").then(r => log('getDonationHistory', r)).catch(e => logErr('getDonationHistory', e));

export const addInventory = (data) => client.post("/api/hospital/inventory", data).then(r => log('addInventory', r)).catch(e => logErr('addInventory', e));
export const getInventory = () => client.get("/api/hospital/inventory").then(r => log('getInventory', r)).catch(e => logErr('getInventory', e));
export const updateInventory = (id, data) => client.patch(`/api/hospital/inventory/${id}`, data).then(r => log('updateInventory', r)).catch(e => logErr('updateInventory', e));
export const generateInventoryReport = () => client.get("/api/hospital/inventory-report").then(r => log('generateInventoryReport', r)).catch(e => logErr('generateInventoryReport', e));

export const sendAlert = (data) => client.post("/api/hospital/send-alert", data).then(r => log('sendAlert', r)).catch(e => logErr('sendAlert', e));
export const getHospitalNotifications = () => client.get("/api/hospital/notifications").then(r => log('getHospitalNotifications', r)).catch(e => logErr('getHospitalNotifications', e));
export const markHospitalNotifRead = (id) => client.patch(`/api/hospital/notifications/${id}/read`).then(r => log('markHospitalNotifRead', r)).catch(e => logErr('markHospitalNotifRead', e));

export const submitReceiveRequest = (data) => client.post("/api/hospital/receive-request", data).then(r => log('submitReceiveRequest', r)).catch(e => logErr('submitReceiveRequest', e));

export const triggerLowStockAlert = (inventoryId) => client.post(`/api/hospital/inventory/${inventoryId}/alert`).then(r => log('triggerLowStockAlert', r)).catch(e => logErr('triggerLowStockAlert', e));

export const getDonorMedicalRecord = (userId) => client.get(`/api/hospital/medical-record/${userId}`).then(r => log('getDonorMedicalRecord', r)).catch(e => logErr('getDonorMedicalRecord', e));
export const updateDeferralStatus = (userId, data) => client.patch(`/api/hospital/medical-record/${userId}/deferral`, data).then(r => log('updateDeferralStatus', r)).catch(e => logErr('updateDeferralStatus', e));
export const markAllHospitalNotifsRead = () => client.patch("/api/hospital/notifications/read-all").then(r => log('markAllHospitalNotifsRead', r)).catch(e => logErr('markAllHospitalNotifsRead', e));

// Reschedule review
export const getPendingReschedules = () => client.get("/api/hospital/reschedule-requests").then(r => log('getPendingReschedules', r)).catch(e => logErr('getPendingReschedules', e));
export const acceptRescheduleRequest = (appointmentId) => client.post(`/api/hospital/reschedule-requests/${appointmentId}/accept`).then(r => log('acceptRescheduleRequest', r)).catch(e => logErr('acceptRescheduleRequest', e));
export const proposeRescheduleDate = (appointmentId, proposedDate) => client.post(`/api/hospital/reschedule-requests/${appointmentId}/propose`, { proposedDate }).then(r => log('proposeRescheduleDate', r)).catch(e => logErr('proposeRescheduleDate', e));
