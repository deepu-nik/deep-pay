import { collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, where, type Timestamp } from "firebase/firestore";
import { Platform } from "react-native";
import { getFunctions, httpsCallable } from "firebase/functions";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { firestore } from "@/src/lib/firebase";
import { firebaseAuth } from "@/src/lib/firebase";

const functions = getFunctions(undefined, "asia-south1");
const publishCall = httpsCallable<{ announcementId: string }, { published: boolean }>(functions, "publishAnnouncement");
const pinCall = httpsCallable<{ announcementId: string; pinned: boolean }, { pinned: boolean }>(functions, "setAnnouncementPinned");

export type AnnouncementStatus = "draft" | "scheduled" | "published";
export type AnnouncementAudience = "all";
export type Announcement = {
  id: string; title: string; body: string; status: AnnouncementStatus;
  pinned: boolean; audience: AnnouncementAudience; kind: "announcement" | "ota" | "apk";
  scheduledAt?: string; publishedAt?: string; updatedAt?: string;
};
type AnnouncementDocument = Omit<Announcement, "id" | "scheduledAt" | "publishedAt" | "updatedAt"> & {
  scheduledAt?: Timestamp; publishedAt?: Timestamp; updatedAt?: Timestamp;
};
const announcements = collection(firestore, "announcements");
const iso = (value?: Timestamp) => value?.toDate().toISOString();
function mapAnnouncement(id: string, data: AnnouncementDocument): Announcement {
  return { ...data, id, scheduledAt: iso(data.scheduledAt), publishedAt: iso(data.publishedAt), updatedAt: iso(data.updatedAt) };
}
export const announcementService = {
  async listPublished(): Promise<Announcement[]> {
    const snapshot = await getDocs(query(announcements, where("status", "==", "published"), orderBy("publishedAt", "desc")));
    return snapshot.docs.map((item) => mapAnnouncement(item.id, item.data() as AnnouncementDocument))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  },
  async listForAdmin(): Promise<Announcement[]> {
    const snapshot = await getDocs(query(announcements, orderBy("updatedAt", "desc")));
    return snapshot.docs.map((item) => mapAnnouncement(item.id, item.data() as AnnouncementDocument));
  },
  async unreadCount(): Promise<number> {
    const user = firebaseAuth.currentUser;
    if (!user) return 0;
    const items = await this.listPublished();
    const reads = await Promise.all(items.map((item) => getDoc(doc(firestore, "announcements", item.id, "readBy", user.uid))));
    return reads.filter((read) => !read.exists()).length;
  },
  async markRead(id: string): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error("Sign in to read announcements.");
    await setDoc(doc(firestore, "announcements", id, "readBy", user.uid), { readAt: serverTimestamp() });
  },
  async registerForPush(): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error("Sign in to enable notifications.");
    if (Platform.OS === "android") await Notifications.setNotificationChannelAsync("announcements", { name: "DeepPay updates", importance: Notifications.AndroidImportance.DEFAULT });
    const permissions = await Notifications.getPermissionsAsync();
    const permission = permissions.granted ? permissions : await Notifications.requestPermissionsAsync();
    if (!permission.granted) throw new Error("Notification permission was not granted.");
    const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) throw new Error("Expo project ID is missing from app configuration.");
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    const tokenId = token.replace(/[^a-zA-Z0-9_-]/g, "_");
    await setDoc(doc(firestore, "pushTokens", user.uid, "tokens", tokenId), { token, platform: "expo", updatedAt: serverTimestamp() });
  },
  async saveDraft(input: { id?: string; title: string; body: string; pinned: boolean; kind: Announcement["kind"]; scheduledAt?: Date }): Promise<string> {
    const id = input.id ?? doc(announcements).id;
    const save = async () => setDoc(doc(announcements, id), {
      title: input.title.trim(), body: input.body.trim(), pinned: input.pinned, kind: input.kind,
      audience: "all", status: input.scheduledAt ? "scheduled" : "draft",
      ...(input.scheduledAt ? { scheduledAt: input.scheduledAt } : {}), updatedAt: serverTimestamp(),
      createdByUid: firebaseAuth.currentUser?.uid ?? "",
    }, { merge: true });
    await save();
    return id;
  },
  async publish(id: string): Promise<void> {
    await publishCall({ announcementId: id });
  },
  async setPinned(id: string, pinned: boolean): Promise<void> {
    await pinCall({ announcementId: id, pinned });
  },
};
