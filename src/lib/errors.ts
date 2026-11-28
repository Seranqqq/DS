export const describeFirebaseError = (error: any, fallback: string): string => {
  const message = String(error?.message || "");
  if (error?.code === "permission-denied" || /missing or insufficient permissions/i.test(message)) {
    return "Firestore denied access. Confirm you are signed in, then deploy the project's firestore.rules to Firebase Console (or run firebase deploy --only firestore:rules).";
  }
  return message || fallback;
};
