import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue, Timestamp } from "firebase-admin/firestore";
import { onCall, HttpsError } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";

initializeApp();
const db = getFirestore();
const isAdmin = (request: { auth?: { token: Record<string, unknown> } | null }) => request.auth?.token.admin === true;

export const publishAnnouncement = onCall({ region: "asia-south1" }, async (request) => {
  if (!isAdmin(request)) throw new HttpsError("permission-denied", "Administrator access is required.");
  const id = request.data?.announcementId;
  if (typeof id !== "string" || !id) throw new HttpsError("invalid-argument", "An announcement ID is required.");
  const ref = db.collection("announcements").doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new HttpsError("not-found", "Announcement not found.");
  const item = snapshot.data()!;
  if (typeof item.title !== "string" || typeof item.body !== "string" || !item.title.trim() || !item.body.trim()) {
    throw new HttpsError("failed-precondition", "Add a title and message before publishing.");
  }
  await ref.set({ status: "published", publishedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), authorLabel: "DeepPay Official" }, { merge: true });
  await sendAnnouncementPush(id, item.title, item.body);
  return { published: true };
});

export const setAnnouncementPinned = onCall({ region: "asia-south1" }, async (request) => {
  if (!isAdmin(request)) throw new HttpsError("permission-denied", "Administrator access is required.");
  const id = request.data?.announcementId;
  const pinned = request.data?.pinned;
  if (typeof id !== "string" || typeof pinned !== "boolean") throw new HttpsError("invalid-argument", "An announcement ID and pinned state are required.");
  const announcement = db.collection("announcements").doc(id);
  if (!(await announcement.get()).exists) throw new HttpsError("not-found", "Announcement not found.");
  await announcement.set({ pinned, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  return { pinned };
});

export const publishScheduledAnnouncements = onSchedule({ schedule: "every 5 minutes", region: "asia-south1" }, async () => {
  const due = await db.collection("announcements").where("status", "==", "scheduled").where("scheduledAt", "<=", Timestamp.now()).get();
  for (const doc of due.docs) {
    const item = doc.data();
    await doc.ref.set({ status: "published", publishedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp(), authorLabel: "DeepPay Official" }, { merge: true });
    await sendAnnouncementPush(doc.id, String(item.title ?? "DeepPay update"), String(item.body ?? ""));
  }
});

async function sendAnnouncementPush(id: string, title: string, body: string) {
  const tokens = await db.collectionGroup("tokens").get();
  const messages = tokens.docs.map((item) => item.data().token)
    .filter((token): token is string => typeof token === "string" && (token.startsWith("ExponentPushToken[") || token.startsWith("ExpoPushToken[")))
    .map((token) => ({ to: token, title, body: (body || "A new update is available.").slice(0, 180), sound: "default", data: { announcementId: id, author: "DeepPay Official" } }));
  for (let offset = 0; offset < messages.length; offset += 100) {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(messages.slice(offset, offset + 100)),
    });
    if (!response.ok) console.error("Expo push delivery failed:", response.status, await response.text());
  }
}
