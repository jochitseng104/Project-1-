import { firebaseConfig } from "./firebase-config.js";

const sdkVersion = "13.5.1";
let authApi, dbApi, auth, db, currentUser;
const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId);
const sdk = (name) => import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-${name}.js`);

export async function startCloudSync({ onStatus, onState }) {
  if (!configured) { onStatus({ mode: "local", text: "本機資料", user: null }); return; }
  try {
    const [appApi, authModule, firestoreModule] = await Promise.all([sdk("app"), sdk("auth"), sdk("firestore")]);
    const app = appApi.initializeApp(firebaseConfig);
    authApi = authModule; dbApi = firestoreModule; auth = authApi.getAuth(app); db = dbApi.getFirestore(app);
    authApi.onAuthStateChanged(auth, async (user) => {
      currentUser = user;
      if (!user) { onStatus({ mode: "signed-out", text: "尚未登入", user: null }); return; }
      onStatus({ mode: "cloud", text: "雲端同步", user });
      try {
        const ref = dbApi.doc(db, "users", user.uid, "appData", "jdCompass");
        const snapshot = await dbApi.getDoc(ref);
        if (snapshot.exists() && snapshot.data().state) onState(snapshot.data().state);
        else await saveCloudState(window.jdCompassState?.());
      } catch (error) {
        console.error("Could not load the user's Firestore data", error);
        onStatus({ mode: "error", text: "雲端讀取失敗", user });
      }
    });
  } catch (error) {
    console.error("Firebase could not be initialized", error);
    onStatus({ mode: "error", text: "Firebase 設定錯誤", user: null });
  }
}

export async function signInWithGoogle() {
  if (!configured || !auth) throw new Error("Firebase Web App 設定尚未完成");
  const provider = new authApi.GoogleAuthProvider();
  await authApi.signInWithPopup(auth, provider);
}

export async function signOut() {
  if (auth && currentUser) await authApi.signOut(auth);
}

export async function saveCloudState(state) {
  if (!db || !currentUser || !state) return;
  const ref = dbApi.doc(db, "users", currentUser.uid, "appData", "jdCompass");
  await dbApi.setDoc(ref, { state, updatedAt: dbApi.serverTimestamp() });
}

export function hasFirebaseConfig() { return configured; }
export function signedInUser() { return currentUser || null; }
