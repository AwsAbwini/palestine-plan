# Turning on accounts (email + password) — free, about 10 minutes

The site is ready for accounts. You only need to create a free Firebase project (by Google) and paste its settings into `firebase-config.js`.
Until you do that, the site works without accounts, exactly as before.

## 1. Create the project
1. Go to https://console.firebase.google.com and sign in with a Google account.
2. Click **Create a project** (or **Add project**). Name it, e.g. `palestine-plan`. You can turn **off** Google Analytics. Click **Create**.

## 2. Turn on email + password sign-in
1. In the left menu: **Build → Authentication** → **Get started**.
2. Under **Sign-in method**, click **Email/Password**, switch on the first toggle (**Email/Password**), **Save**.
3. Open the **Settings** tab → **Authorized domains** → **Add domain** → type `YOUR-USERNAME.github.io` → **Add**.

## 3. Create the database that stores progress
1. Left menu: **Build → Firestore Database** → **Create database**.
2. Pick a location near you (e.g. `eur3` for Europe / Middle East), **Next**.
3. Choose **Start in production mode** → **Create**.
4. Open the **Rules** tab, delete everything there, paste this, and click **Publish**:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

This means each person can only read and change their own progress. Nobody can see anyone else's.

## 4. Get the settings and paste them into the site
1. Click the gear ⚙ next to **Project Overview** → **Project settings**.
2. Scroll to **Your apps** → click the **</>** (Web) icon. Nickname: `site`. Do **not** tick Firebase Hosting. Click **Register app**.
3. It shows a code block containing `const firebaseConfig = { apiKey: "...", ... };`. Copy only the part from `{` to `}`.
4. Open `firebase-config.js` and replace the last line `window.FIREBASE_CONFIG = null;` with:

```
window.FIREBASE_CONFIG = { ...paste here... };
```

It should look like:

```
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSy...",
  authDomain: "palestine-plan.firebaseapp.com",
  projectId: "palestine-plan",
  storageBucket: "palestine-plan.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123"
};
```

These values are not secret: they are meant to be in a public website. The Rules in step 3 are what keep the data private.

## 5. Upload to GitHub
Upload the changed files to your repository (Add file → Upload files → Commit changes):
`index.html`, `sw.js`, `firebase-config.js`

Open the site after 1–2 minutes. You should see the sign-in page.

## How it works for users
- **إنشاء حساب**: name, email, password (6+ characters).
- **تسجيل الدخول**: email + password. Their ticks and quiz scores load on any phone or computer.
- **نسيت كلمة المرور؟**: Firebase emails them a reset link (it may land in spam).
- **تسجيل الخروج**: under the last tab, التذكيرات والإعدادات.
- Anything ticked before accounts existed is kept and added to the account the first time they sign in on that device.

You can see who registered in Firebase: **Authentication → Users**. The free plan easily covers a class-sized group.
