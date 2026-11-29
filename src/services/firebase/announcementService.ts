import { collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, where, type Timestamp } from "firebase/firestore";
import { firestore } from "@/src/lib/firebase";
import { firebaseAuth } from "@/src/lib/firebase";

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
    return snapshot.docs.map((item) => mapAnnouncement(item.id, item.data() as AnnouncementDocument));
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
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error("Sign in to publish.");
    const token = await user.getIdToken();
    const response = await fetch(process.env.EXPO_PUBLIC_ANNOUNCEMENT_FUNCTION_URL ?? "", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ data: { announcementId: id } }),
    });
    if (!response.ok) throw new Error("Publishing requires the trusted Firebase Functions backend to be deployed.");
  },
  async setPinned(id: string, pinned: boolean): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error("Sign in to manage announcements.");
    const token = await user.getIdToken();
    const response = await fetch(process.env.EXPO_PUBLIC_ANNOUNCEMENT_FUNCTION_URL ?? "", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ data: { announcementId: id, pinned } }),
    });
    if (!response.ok) throw new Error("This action requires the trusted Firebase Functions backend.");
  },
};
