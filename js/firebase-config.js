// =========================================================================
// Firebase Hub Config · La Mappa del Dirigente Scolastico 2027
// Collega l'app al progetto centrale "prof-memmo-hub" con accesso riservato
// esclusivamente ai profili autorizzati in Firestore (dirigente_authorized_users).
// =========================================================================
(function () {
  const firebaseConfig = {
    apiKey: "AIzaSyD-n2m-kYEuzGXPMKclZTggf4Y5Zm8_cdM",
    authDomain: "prof-memmo-hub.firebaseapp.com",
    projectId: "prof-memmo-hub",
    storageBucket: "prof-memmo-hub.firebasestorage.app",
    messagingSenderId: "839149485689",
    appId: "1:839149485689:web:04ee4fa6237d94d0b71ea8"
  };

  // Collezioni dedicate in prof-memmo-hub (isolate dai giochi didattici)
  const COLLECTIONS = {
    AUTHORIZED: "dirigente_authorized_users", // doc id = email lowercase: { enabled: true, role: "admin"|"user", nome: "..." }
    UPDATES: "dirigente_updates",             // cronologia novita' normative
    OVERRIDES: "dirigente_overrides",         // doc id = scheda id ("058"): patch live di parte scritta + mappa
    PROGRESS: "dirigente_progress"            // doc id = uid: { studied: [...], bookmarks: [...] }
  };

  // Email admin di fallback (oltre al campo role:"admin" su Firestore)
  // Puoi aggiungere la tua email esatta qui o impostare role:"admin" in Firestore.
  const OWNER_ADMIN_EMAILS = [
    "guglielmo.piersanti@gmail.com",
    "prof.memmo@gmail.com"
  ];

  const isLocalHost = (
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:"
  );

  let fbApp = null;
  let fbAuth = null;
  let fbDb = null;
  let fbStorage = null;

  try {
    if (typeof firebase !== "undefined") {
      fbApp = (firebase.apps || []).find(a => a.name === "[DEFAULT]") || firebase.initializeApp(firebaseConfig);
      fbAuth = fbApp.auth();
      fbAuth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(() => {});
      fbDb = fbApp.firestore();
      if (typeof fbApp.storage === "function") {
        fbStorage = fbApp.storage();
      }
    }
  } catch (err) {
    console.warn("Firebase non disponibile (modalità offline/locale):", err);
  }

  async function checkAuthorization(user) {
    if (!user || !user.email) return { authorized: false, role: "guest" };
    const emailKey = user.email.trim().toLowerCase();

    if (OWNER_ADMIN_EMAILS.includes(emailKey)) {
      return { authorized: true, role: "admin", nome: user.displayName || emailKey };
    }
    if (!fbDb) return { authorized: false, role: "guest" };

    try {
      const snap = await fbDb.collection(COLLECTIONS.AUTHORIZED).doc(emailKey).get();
      if (snap.exists) {
        const d = snap.data() || {};
        if (d.enabled === true) {
          return {
            authorized: true,
            role: d.role === "admin" ? "admin" : "user",
            nome: d.nome || user.displayName || emailKey
          };
        }
      }
      return { authorized: false, role: "unauthorized" };
    } catch (err) {
      console.error("Errore verifica whitelist Firestore:", err);
      return { authorized: false, role: "error", error: err.message };
    }
  }

  async function resolveAudioUrl(schedaId, localAudioPath) {
    // 1. Prima prova Firebase Storage privato (dirigente/audio/scheda-XXX.mp3) se loggato
    if (fbStorage && fbAuth && fbAuth.currentUser) {
      try {
        const ref = fbStorage.ref(`dirigente/audio/scheda-${schedaId}.mp3`);
        return await ref.getDownloadURL();
      } catch (_) {
        // Fallback silenzioso a file locale o narratore integrato
      }
    }
    // 2. Altrimenti usa eventuale file audio locale nel repo (audio/scheda-XXX.mp3/.m4a)
    if (localAudioPath) return localAudioPath;
    return null;
  }

  window.DirigenteFB = {
    COLLECTIONS,
    isLocalHost,
    auth: fbAuth,
    db: fbDb,
    storage: fbStorage,
    checkAuthorization,
    resolveAudioUrl
  };
})();
