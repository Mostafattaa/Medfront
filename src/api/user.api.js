import client from "./client";

const log = (label, res) => {
  console.log(`[API] ${label}`, res.data);
  return res;
};
const logErr = (label, err) => {
  console.error(`[API] ${label} error`, err.response?.data);
  throw err;
};

export const getProfile = () =>
  client
    .get("/api/user/me")
    .then((r) => log("getProfile", r))
    .catch((e) => logErr("getProfile", e));
export const updateProfile = (data) =>
  client
    .put("/api/user/profile", data)
    .then((r) => log("updateProfile", r))
    .catch((e) => logErr("updateProfile", e));
export const changePassword = (data) =>
  client
    .patch("/api/user/change-password", data)
    .then((r) => log("changePassword", r))
    .catch((e) => logErr("changePassword", e));
export const uploadAvatar = (formData) =>
  client
    .post("/api/user/upload-avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => log("uploadAvatar", r))
    .catch((e) => logErr("uploadAvatar", e));
export const updateFcmToken = (data) =>
  client
    .patch("/api/user/update-fcm-token", data)
    .then((r) => log("updateFcmToken", r))
    .catch((e) => logErr("updateFcmToken", e));
export const getDashboard = () =>
  client
    .get("/api/user/dashboard")
    .then((r) => log("getDashboard", r))
    .catch((e) => logErr("getDashboard", e));

export const makeRequest = (data) =>
  client
    .post("/api/user/make-request", data)
    .then((r) => log("makeRequest", r))
    .catch((e) => logErr("makeRequest", e));
export const makeReceiveRequest = (data) =>
  client
    .post("/api/user/receive-request", data)
    .then((r) => log("makeReceiveRequest", r))
    .catch((e) => logErr("makeReceiveRequest", e));
export const updateReceiveRequest = (id, data) =>
  client
    .put(`/api/user/receive-request/${id}`, data)
    .then((r) => log("updateReceiveRequest", r))
    .catch((e) => logErr("updateReceiveRequest", e));
export const updateDonateRequest = (id, data) =>
  client
    .put(`/api/user/donation-request/${id}`, data)
    .then((r) => log("updateDonateRequest", r))
    .catch((e) => logErr("updateDonateRequest", e));
export const getMyRequests = (type) =>
  client
    .get(`/api/user/my-requests${type ? `?type=${type}` : ""}`)
    .then((r) => log("getMyRequests", r))
    .catch((e) => logErr("getMyRequests", e));
export const cancelRequest = (type, id) =>
  client
    .patch(`/api/user/requests/${type}/${id}/cancel`)
    .then((r) => log("cancelRequest", r))
    .catch((e) => logErr("cancelRequest", e));
export const respondToDonation = (id, data) =>
  client
    .patch(`/api/user/requests/donation/${id}/respond`, data)
    .then((r) => log("respondToDonation", r))
    .catch((e) => logErr("respondToDonation", e));
export const getDonationHistory = () =>
  client
    .get("/api/user/donation-history")
    .then((r) => log("getDonationHistory", r))
    .catch((e) => logErr("getDonationHistory", e));

export const bookAppointment = (data) =>
  client
    .post("/api/user/book-appointment", data)
    .then((r) => log("bookAppointment", r))
    .catch((e) => logErr("bookAppointment", e));
export const getAppointments = () =>
  client
    .get("/api/user/appointments")
    .then((r) => log("getAppointments", r))
    .catch((e) => logErr("getAppointments", e));
export const cancelAppointment = (id) =>
  client
    .patch(`/api/user/appointments/${id}/cancel`)
    .then((r) => log("cancelAppointment", r))
    .catch((e) => logErr("cancelAppointment", e));

export const getMedicalRecord = () =>
  client
    .get("/api/user/medical-record")
    .then((r) => {
      // Backend now returns 200 with data: null if not found
      return r.data;
    })
    .catch((e) => logErr("getMedicalRecord", e));

export const saveMedicalRecord = (data) =>
  client
    .post("/api/user/medical-record", data)
    .then((r) => log("saveMedicalRecord", r))
    .catch((e) => logErr("saveMedicalRecord", e));

export const updateMedicalRecord = (data) =>
  client
    .put("/api/user/medical-record", data)
    .then((r) => log("updateMedicalRecord", r))
    .catch((e) => logErr("updateMedicalRecord", e));

export const getEligibility = () =>
  client
    .get("/api/user/eligibility")
    .then((r) => {
      // If eligibility info is based on a missing record, the backend
      // now returns 200 with appropriate "missing record" reason strings.
      return r.data;
    })
    .catch((e) => logErr("getEligibility", e));

export const getCompatibility = () =>
  client
    .get("/api/user/compatibility")
    .then((r) => log("getCompatibility", r))
    .catch((e) => logErr("getCompatibility", e));

export const getNotifications = () =>
  client
    .get("/api/user/notifications")
    .then((r) => log("getNotifications", r))
    .catch((e) => logErr("getNotifications", e));
export const markNotifRead = (id) =>
  client
    .patch(`/api/user/notifications/${id}/read`)
    .then((r) => log("markNotifRead", r))
    .catch((e) => logErr("markNotifRead", e));
export const markAllNotifsRead = () =>
  client
    .patch("/api/user/notifications/read-all")
    .then((r) => log("markAllNotifsRead", r))
    .catch((e) => logErr("markAllNotifsRead", e));

export const uploadReport = (formData) =>
  client
    .post("/api/user/upload-report", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => log("uploadReport", r))
    .catch((e) => logErr("uploadReport", e));
export const getReports = () =>
  client
    .get("/api/user/reports")
    .then((r) => log("getReports", r))
    .catch((e) => logErr("getReports", e));
export const deleteReport = (id) =>
  client
    .delete(`/api/user/reports/${id}`)
    .then((r) => log("deleteReport", r))
    .catch((e) => logErr("deleteReport", e));

export const getRequestById = (type, id) =>
  client
    .get(`/api/user/requests/${type}/${id}`)
    .then((r) => log("getRequestById", r))
    .catch((e) => logErr("getRequestById", e));

export const getBloodBoard = (params = {}) =>
  client
    .get("/api/user/blood-board", { params })
    .then((r) => log("getBloodBoard", r))
    .catch((e) => logErr("getBloodBoard", e));
export const acceptBloodBoardRequest = (id) =>
  client
    .post(`/api/user/blood-board/${id}/accept`)
    .then((r) => log("acceptBloodBoardRequest", r))
    .catch((e) => logErr("acceptBloodBoardRequest", e));
