// Auth flow:
// - 在 native iOS 上使用 @capacitor-firebase/authentication 原生 Google 登入（最佳體驗）
// - 在瀏覽器（npx cap serve 或 Safari 預覽）退回 Firebase Web SDK signInWithPopup

import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  onAuthStateChanged,
  signOut as fbSignOut
} from 'https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const isNative = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());

async function signInWithGoogle() {
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';
  const plugin = window.Capacitor?.Plugins?.FirebaseAuthentication;
  alert('點擊OK。isNative=' + isNative + ' | plugin=' + (plugin ? 'OK' : 'undefined'));
  try {
    if (isNative) {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('TIMEOUT: signInWithGoogle hung for 5s')), 5000)
      );
      const result = await Promise.race([plugin.signInWithGoogle(), timeout]);
      const credential = GoogleAuthProvider.credential(result.credential.idToken);
      await signInWithCredential(auth, credential);
    } else {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    }
  } catch (e) {
    console.error(e);
    alert('ERROR: ' + (e.message || e.code || JSON.stringify(e)));
    errEl.textContent = '登入失敗：' + (e.message || e.code || '未知錯誤');
  }
}
window.signInWithGoogle = signInWithGoogle;

async function signOut() {
  try {
    if (isNative) {
      const FirebaseAuthentication = window.Capacitor.Plugins.FirebaseAuthentication;
      await FirebaseAuthentication.signOut();
    }
    await fbSignOut(auth);
  } catch (e) { console.error(e); }
}
window.signOut = signOut;

// 監聽登入狀態，路由到對應畫面
onAuthStateChanged(auth, (user) => {
  if (user) {
    window._user = {
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL
    };
    if (typeof window.goTo === 'function') window.goTo('feed');
  } else {
    window._user = null;
    if (typeof window.goTo === 'function') window.goTo('login');
  }
});
