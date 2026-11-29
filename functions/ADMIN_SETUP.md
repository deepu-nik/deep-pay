# DeepPay Official administrator setup

The app never contains an administrator UID or secret. After confirming your existing personal account in Firebase Authentication:

1. Copy its exact Firebase Authentication UID (not email) into the private operator environment as `FIREBASE_ADMIN_UID`.
2. Run the bootstrap script from a trusted machine with Application Default Credentials for the existing Firebase project and `GCLOUD_PROJECT` set. The script resolves the UID to an existing user before granting the `admin: true` custom claim. Never commit service account keys or place this UID in Expo public configuration.
3. The account must sign out and back in to refresh its Firebase ID token.
4. Deploy Firestore rules only after reviewing and explicitly approving them. Deploy Cloud Functions separately after enabling billing and reviewing Firebase/Google Cloud costs.
5. Configure Expo push credentials for the EAS project. Users can opt in from the announcement center; tokens are stored under their own UID and are only read by trusted Functions.

Announcements support drafts, immediate publishing, pinning, and scheduled publication to all users. The scheduler runs every five minutes and requires the Cloud Scheduler/Functions billing plan. Push delivery goes through the Expo Push Service from a trusted Firebase Function; configure the EAS Android/iOS push credentials before expecting devices to receive pushes. The client obtains Expo push tokens only after the user grants permission. APK releases and Expo OTA updates are separate release channels; announcements can label a message as `apk` or `ota`, but do not build, submit, or apply either release.
