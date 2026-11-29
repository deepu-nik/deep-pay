import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const uid = process.env.FIREBASE_ADMIN_UID?.trim();
const projectId = process.env.GCLOUD_PROJECT ?? process.env.FIREBASE_PROJECT_ID;
if (!uid) throw new Error("Set FIREBASE_ADMIN_UID to the UID shown for your existing personal account in Firebase Authentication.");
if (!projectId) throw new Error("Set GCLOUD_PROJECT or FIREBASE_PROJECT_ID to the existing DeepPay Firebase project.");
initializeApp({ credential: applicationDefault(), projectId });
async function main() {
  const user = await getAuth().getUser(uid);
  await getAuth().setCustomUserClaims(uid, { ...user.customClaims, admin: true });
  console.log("Admin claim enabled for UID " + uid + ". Sign out and back in to refresh the ID token.");
}
void main();
