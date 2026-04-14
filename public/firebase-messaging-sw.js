importScripts("https://www.gstatic.com/firebasejs/10.11.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.11.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBp92eDNt1zPv8UP4yaDQTJOHI-SvrcZnY",
  authDomain: "medbridgee.firebaseapp.com",
  projectId: "medbridgee",
  storageBucket: "medbridgee.firebasestorage.app",
  messagingSenderId: "883338286515",
  appId: "1:883338286515:web:944a5ad0c4389ba15ee7c6",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification;
  self.registration.showNotification(title, { body, icon: "/favicon.svg" });
});
