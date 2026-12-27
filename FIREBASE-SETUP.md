# Configurazione Firebase (`prof-memmo-hub`) · App Dirigente Scolastico 2027

L'app in `prof-memmo.github.io/dirigente/` è già collegata al tuo progetto centrale **`prof-memmo-hub`**, completamente isolata dai tuoi giochi didattici tramite collezioni con prefisso `dirigente_`.

## 1. Regole Firestore (copia e incolla in Firebase Console → Firestore → Regole)

Aggiungi questi blocchi dentro `match /databases/{database}/documents { ... }`:

```javascript
// === APP DIRIGENTE SCOLASTICO 2027 (accesso solo profili autorizzati) ===
function isDirigenteAdmin() {
  return request.auth != null && (
    request.auth.token.email in ['guglielmo.piersanti@gmail.com', 'prof.memmo@gmail.com'] ||
    (exists(/databases/$(database)/documents/dirigente_authorized_users/$(request.auth.token.email)) &&
     get(/databases/$(database)/documents/dirigente_authorized_users/$(request.auth.token.email)).data.role == 'admin')
  );
}

function isDirigenteAuthorized() {
  return isDirigenteAdmin() || (
    request.auth != null &&
    exists(/databases/$(database)/documents/dirigente_authorized_users/$(request.auth.token.email)) &&
    get(/databases/$(database)/documents/dirigente_authorized_users/$(request.auth.token.email)).data.enabled == true
  );
}

match /dirigente_authorized_users/{email} {
  allow read: if request.auth != null && (request.auth.token.email == email || isDirigenteAdmin());
  allow write: if isDirigenteAdmin();
}

match /dirigente_updates/{docId} {
  allow read: if isDirigenteAuthorized();
  allow write: if isDirigenteAdmin();
}

match /dirigente_overrides/{schedaId} {
  allow read: if isDirigenteAuthorized();
  allow write: if isDirigenteAdmin();
}

match /dirigente_progress/{uid} {
  allow read, write: if request.auth != null && request.auth.uid == uid && isDirigenteAuthorized();
}
```

## 2. Regole Firebase Storage (per audio MP3 privati)

Se carichi i file audio MP3 nella cartella `dirigente/audio/scheda-001.mp3 ... scheda-114.mp3` su Firebase Storage, aggiungi in **Storage → Regole**:

```javascript
match /dirigente/{allPaths=**} {
  allow read: if request.auth != null;
  allow write: if false; // carica i file solo dalla Console Firebase o CLI admin
}
```

## 3. Come abilitare un nuovo collega in 30 secondi
1. Crea l'account Email + Password in **Firebase Console → Authentication → Utenti** (senza abilitare registrazione pubblica!).
2. Accedi all'App Dirigente 2027 col tuo profilo Admin → **Novità → Regia Admin & Utenti** → inserisci l'email del collega e clicca **Abilita Accesso** (puoi revocarlo in 1 click in qualsiasi momento!).

## 4. Come generare gli audio MP3 neurali italiani dal tuo Mac
Apri il Terminale nella cartella `mappe-dirigente-scolastico/` ed esegui:
```bash
pip3 install --user edge-tts
python3 _sorgenti/scripts/generate_audio_podcast.py --ids 001 029 053   # prova su 3 schede
python3 _sorgenti/scripts/generate_audio_podcast.py --all               # tutte le 114 schede (~150 MB)
python3 _sorgenti/scripts/build_app_data.py                             # aggiorna l'indice audio nell'App
```
*(Anche senza MP3 pre-generati, l'App include già il **narratore vocale italiano integrato** funzionante su tutte le 114 schede!)*
