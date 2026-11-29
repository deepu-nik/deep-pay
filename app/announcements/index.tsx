import { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AppText } from "@/src/components/common/AppText";
import { PrimaryButton } from "@/src/components/common/PrimaryButton";
import { useAuth } from "@/src/context/AuthContext";
import { useTheme } from "@/src/theme";
import { spacing, radius } from "@/src/theme/tokens";
import { announcementService, type Announcement } from "@/src/services/firebase/announcementService";

export default function AnnouncementsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { colors } = useTheme();
  const [items, setItems] = useState<Announcement[]>([]);
  const [admin, setAdmin] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [kind, setKind] = useState<Announcement["kind"]>("announcement");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await user?.getIdTokenResult();
      const isAdmin = token?.claims.admin === true;
      setAdmin(isAdmin);
      setItems(isAdmin ? await announcementService.listForAdmin() : await announcementService.listPublished());
    } catch (error) { Alert.alert("Updates unavailable", error instanceof Error ? error.message : "Please try again."); }
    finally { setLoading(false); }
  }, [user]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, content: { padding: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md }, header: { flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.md }, card: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: spacing.sm }, input: { minHeight: 48, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, color: colors.text, padding: spacing.md, backgroundColor: colors.background }, bodyInput: { minHeight: 110, textAlignVertical: "top" }, row: { flexDirection: "row", alignItems: "center", gap: spacing.sm }, pill: { borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surfaceMuted } });
  const save = async (publish: boolean) => {
    if (!title.trim() || !body.trim() || busy) return;
    setBusy(true);
    try {
      const id = await announcementService.saveDraft({ title, body, pinned, kind });
      if (publish) await announcementService.publish(id);
      setTitle(""); setBody(""); await load();
      Alert.alert(publish ? "Published" : "Draft saved", publish ? "Your update was sent to DeepPay users." : "You can publish this draft later.");
    } catch (error) { Alert.alert("Couldn't save update", error instanceof Error ? error.message : "Please try again."); }
    finally { setBusy(false); }
  };
  const markRead = async (item: Announcement) => { try { await announcementService.markRead(item.id); } catch {} };
  return <SafeAreaView style={styles.safe} edges={["top"]}><ScrollView contentContainerStyle={styles.content}>
    <View style={styles.header}><Pressable onPress={() => router.back()} accessibilityRole="button"><Ionicons name="arrow-back" size={23} color={colors.text}/></Pressable><AppText variant="h2" style={{ flex: 1 }}>Updates & announcements</AppText></View>
    {admin ? <View style={styles.card}><AppText variant="title">DeepPay Official</AppText><AppText variant="caption" style={{ color: colors.textMuted }}>Compose an update. Publishing and push delivery require the configured trusted backend.</AppText><TextInput value={title} onChangeText={setTitle} placeholder="Title" placeholderTextColor={colors.textMuted} style={styles.input}/><TextInput value={body} onChangeText={setBody} placeholder="Write an update for users…" placeholderTextColor={colors.textMuted} multiline style={[styles.input, styles.bodyInput]}/><View style={styles.row}>{(["announcement", "ota", "apk"] as const).map((value) => <Pressable key={value} onPress={() => setKind(value)} style={[styles.pill, kind === value && { backgroundColor: colors.iconBackground }]}><AppText variant="caption">{value === "apk" ? "APK release" : value === "ota" ? "OTA update" : "Announcement"}</AppText></Pressable>)}</View><Pressable onPress={() => setPinned(!pinned)} style={styles.row}><Ionicons name={pinned ? "pin" : "pin-outline"} size={18} color={colors.primary}/><AppText variant="body">{pinned ? "Pinned for users" : "Pin this update"}</AppText></Pressable><PrimaryButton title={busy ? "Saving…" : "Publish update"} onPress={() => void save(true)} disabled={busy || !title.trim() || !body.trim()}/><Pressable onPress={() => void save(false)}><AppText variant="bodyMedium" style={{ textAlign: "center", color: colors.primary }}>Save draft</AppText></Pressable></View> : null}
    {loading ? <AppText variant="body">Loading updates…</AppText> : items.length ? items.map((item) => <Pressable key={item.id} onPress={() => void markRead(item)} style={styles.card}><View style={styles.row}><AppText variant="bodyMedium" style={{ flex: 1 }}>{item.title}</AppText>{item.pinned ? <Ionicons name="pin" size={17} color={colors.primary}/> : null}</View><AppText variant="caption" style={{ color: colors.textMuted }}>DeepPay Official · {item.kind === "apk" ? "APK release" : item.kind === "ota" ? "OTA update" : item.status}</AppText><AppText variant="body">{item.body}</AppText></Pressable>) : <View style={styles.card}><AppText variant="bodyMedium">You're all caught up</AppText><AppText variant="caption" style={{ color: colors.textMuted }}>Official updates will appear here.</AppText></View>}
  </ScrollView></SafeAreaView>;
}
