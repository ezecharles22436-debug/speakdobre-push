/* SpeakDobre Firebase Cloud Messaging service worker.
 *
 * REQUIRED PUBLIC URL:
 * https://speakdobre.com/firebase-messaging-sw.js
 *
 * Firebase's public web config and VAPID public key are safe to expose.
 * Never add Firebase service-account keys or CometChat REST API keys here.
 */

importScripts("https://www.gstatic.com/firebasejs/12.15.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.15.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyA_9cQQpOiK6lL-7m-d0RJsO0O-Bocx-V0",
  authDomain: "speakdobre.firebaseapp.com",
  projectId: "speakdobre",
  storageBucket: "speakdobre.firebasestorage.app",
  messagingSenderId: "628396776245",
  appId: "1:628396776245:web:f33a04a1391b7945950a7c",
  measurementId: "G-PJ38CXYMCQ"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const data = payload.data || {};

  // Firebase automatically displays ordinary notification payloads in the
  // background. Only render data-only payloads here to avoid duplicates.
  if (notification.title || notification.body) {
    return;
  }

  const title =
    notification.title ||
    data.title ||
    data.senderName ||
    "Нове повідомлення у SpeakDobre";

  const options = {
    body:
      data.body ||
      data.message ||
      "Відкрий Practice Chat, щоб переглянути.",
    tag: data.tag || data.conversationId || data.sessionId || "speakdobre-chat",
    renotify: true,
    data: {
      url: safeRelativeUrl(
        data.click_action ||
        data.clickAction ||
        data.url ||
        notification.click_action ||
        "/practice-chat"
      ),
      payload: data
    }
  };
  if (data.icon) options.icon = data.icon;
  if (data.badge) options.badge = data.badge;

  return self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const relativeUrl = safeRelativeUrl(event.notification?.data?.url || "/practice-chat");
  const destination = new URL(relativeUrl, self.location.origin).href;

  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const client of windows) {
        if (new URL(client.url).origin === self.location.origin) {
          client.navigate(destination);
          return client.focus();
        }
      }
      return clients.openWindow(destination);
    })
  );
});

self.addEventListener("pushsubscriptionchange", () => {
  // The page obtains and re-registers the latest FCM token on the next visit.
  // No CometChat credentials are stored in this service worker.
});

function safeRelativeUrl(value) {
  try {
    const url = new URL(value, self.location.origin);
    if (url.origin !== self.location.origin) return "/practice-chat";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/practice-chat";
  }
}
