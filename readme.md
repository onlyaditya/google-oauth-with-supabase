# Supabase + Google Auth in Expo React Native (Step-by-Step)

A fully working example of **Google Sign-In with Supabase Auth** in an **Expo React Native** app, including:

- Protected navigation (Sign In / Register / Home)
- Session persistence with `AsyncStorage`
- Profile sync to a `profiles` table
- Clean UI using only core React Native components (no UI libraries)

This repo is meant to be **copy–paste friendly** for learners. Follow the steps exactly and you will have Google login working on a real device.

---

## 1. How to Run This Project (Quick Start)

### 1.1 Clone & install

```bash
git clone <your-repo-url> supabase-google-auth
cd supabase-google-auth
npm install
````

### 1.2 Replace with your Supabase details

Open `app.json`:

```json
{
  "expo": {
    "name": "SupabaseGoogleAuth",
    "slug": "supabase-google-auth",
    "scheme": "myapp", // you can change this, see below
    "extra": {
      "supabaseUrl": "https://<YOUR-PROJECT-REF>.supabase.co",
      "supabaseAnonKey": "<YOUR-ANON-KEY>"
    }
  }
}
```

Replace:

* `<YOUR-PROJECT-REF>` with your Supabase **Project URL host**.
* `<YOUR-ANON-KEY>` with your Supabase **anon (public)** key.
* `scheme` (`myapp`) can be changed, but must match the steps below.

### 1.3 Run on a device / simulator (dev build)

For OAuth + deep links, use a **development build**, not plain Expo Go.

```bash
# iOS
npx expo run:ios

# Android
npx expo run:android

# In another terminal:
npx expo start
```

Open the dev build app, **not** Expo Go, and use that to test “Continue with Google”.

---

## 2. What You Must Configure (Summary)

Before Google sign-in will work, set these three correctly:

1. **Supabase Project URL**

   * Found in Supabase: `Project Settings → API → Project URL`
   * Used as:

     * `supabaseUrl` in `app.json`
     * `Site URL` in Supabase Auth settings
     * Base for Google redirect URI

2. **Deep Link Scheme**

   * Defined in `app.json` as `"scheme": "myapp"`.
   * Used as:

     * `myapp://auth-callback` in:

       * Supabase → Auth → URL Configuration → Redirect URLs
       * `signInWithGoogle` function.

3. **Google OAuth Redirect URI**

   * Must be:

     ```text
     https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback
     ```

   * Set in Google Cloud Console as **Authorized redirect URI**.

   * Same value entered in Supabase → Auth → Providers → Google.

If these three don’t match exactly, login will fail. Read the detailed steps below once.

---

## 3. Libraries Used & Why

All dependencies are intentional; here’s what each does:

* **`@supabase/supabase-js`**

  * Official Supabase client.
  * Handles:

    * Talking to Supabase Auth
    * Storing / refreshing JWT tokens
    * Calling your database (e.g., `profiles` table).

* **`@react-native-async-storage/async-storage`**

  * Persistent storage on device.
  * Used by Supabase client to **persist the session** so the user stays logged in between app launches.

* **`expo-web-browser`**

  * Opens the system browser or in-app browser.
  * Used with `openAuthSessionAsync` so:

    * User logs in via Google.
    * Browser returns to the app using a deep link (`myapp://auth-callback`).

* **`expo-auth-session`**

  * Utility around auth flows.
  * In this project, we:

    * Ask Supabase for the OAuth URL (`signInWithOAuth` + `skipBrowserRedirect`).
    * Use `expo-web-browser` to handle the auth session.
  * Keeping it installed aligns with Supabase’s recommended Expo setup.

* **`react-native-url-polyfill`**

  * Polyfills `URL` / `URLSearchParams` in React Native.
  * We use it to parse the callback URL (`myapp://auth-callback#access_token=...`).

* **`@react-navigation/native` & `@react-navigation/native-stack`**

  * For screen navigation.
  * Lets us:

    * Show `SignIn` / `Register` when logged out.
    * Show `Home` when logged in.
    * Switch automatically based on Supabase session.

* **`react-native-screens`, `react-native-safe-area-context`**

  * Required peer deps for React Navigation.
  * Optimize native navigation & handle notches / safe areas.

No UI libraries (Tailwind, vector icons, gradients) are used. All styling is done via `StyleSheet` + basic components.

---

## 4. Step-by-Step Setup (DO THIS ON YOUR OWN PROJECT)

### Step 1: Create Supabase project

1. Go to Supabase dashboard.
2. Create a new project.
3. In **Project Settings → API**:

   * Copy:

     * `Project URL` → looks like `https://xxxx.supabase.co`
     * `anon` public key
4. Put them into your `app.json` (`supabaseUrl`, `supabaseAnonKey`).

### Step 2: Configure Supabase Auth URLs

In Supabase → **Authentication → URL Configuration**:

1. **Site URL**

   Set to your Project URL:

   ```text
   https://<YOUR-PROJECT-REF>.supabase.co
   ```

   Do NOT use `localhost` here for this mobile flow.
   Do NOT drop `https://`.

2. **Redirect URLs**

   Add:

   ```text
   myapp://auth-callback
   ```

   (`myapp` must match the `scheme` in `app.json`.)

### Step 3: Enable Google Provider

1. Go to **Google Cloud Console → APIs & Services → Credentials**.

2. Create **OAuth client ID → Web application**.

3. Under **Authorized redirect URIs**, add:

   ```text
   https://<YOUR-PROJECT-REF>.supabase.co/auth/v1/callback
   ```

4. In Supabase → **Authentication → Providers → Google**:

   * Enable Google.
   * Paste the **Client ID** and **Client Secret** from Google.
   * Save.

Common mistake (don’t do this):

* Do NOT put `myapp://auth-callback` as Google’s redirect URI.
* Do NOT put `/auth/v1/callback` in Supabase Redirect URLs. That path is internal to Supabase and only belongs in Google’s config.

### Step 4: App config (deep linking + keys)

In `app.json`:

* Ensure:

  ```json
  "scheme": "myapp",
  "extra": {
    "supabaseUrl": "https://<YOUR-PROJECT-REF>.supabase.co",
    "supabaseAnonKey": "<YOUR-ANON-KEY>"
  }
  ```

* These must be your actual values, and all occurrences must match.

### Step 5: Supabase client (`lib/supabase.js`)

Key points from the code:

* Use `react-native-url-polyfill`.
* Use `AsyncStorage` for auth storage.
* Disable `detectSessionInUrl` (we handle the redirect manually).

Simplified:

```js
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import Constants from "expo-constants";

const supabaseUrl = Constants.expoConfig.extra.supabaseUrl;
const supabaseAnonKey = Constants.expoConfig.extra.supabaseAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false, // IMPORTANT for React Native
  },
});
```

### Step 6: AuthContext (core auth logic)

`src/AuthContext.js` is responsible for:

* Storing `session` globally.
* Subscribing to `supabase.auth.onAuthStateChange`.
* Exposing `signInWithGoogle` and `signOut`.
* Upserting into `profiles` table on login.

The important part of `signInWithGoogle`:

1. Ask Supabase for the OAuth URL with `skipBrowserRedirect: true`.
2. Open that URL manually in a browser.
3. When the browser redirects to `myapp://auth-callback#access_token=...`,
   parse tokens and call `supabase.auth.setSession`.

Core flow:

```js
const signInWithGoogle = async () => {
  const redirectTo = "myapp://auth-callback";

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo,
      skipBrowserRedirect: true,
    },
  });

  if (error) throw error;
  if (!data?.url) return;

  const result = await WebBrowser.openAuthSessionAsync(
    data.url,
    redirectTo
  );

  if (result.type === "success" && result.url) {
    const hash = result.url.split("#")[1];
    if (!hash) return;

    const params = new URLSearchParams(hash);
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");

    if (!access_token || !refresh_token) return;

    const { error: sessionError } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });

    if (sessionError) throw sessionError;
    // onAuthStateChange will now fire and update global session
  }
};
```

`useEffect` in the same file:

* Loads existing session on app start.
* Subscribes to `onAuthStateChange`:

```js
useEffect(() => {
  const init = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setSession(session ?? null);
    setLoading(false);
  };

  init();

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, newSession) => {
      setSession(newSession ?? null);
      if (newSession) await syncProfile(newSession);
    }
  );

  return () => subscription.unsubscribe();
}, []);
```

### Step 7: Profiles table (recommended)

Run this in Supabase SQL editor:

```sql
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
on public.profiles
for select
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
using (auth.uid() = id);
```

`syncProfile` in `AuthContext` upserts into this table using the logged-in user info.

---

## 5. Navigation & Screens

* `App.js`:

  * Wraps everything in `AuthProvider` + `NavigationContainer`.
  * Chooses stack based on `session`:

    * No session → `SignIn`, `Register`.
    * Session → `Home`.

* `SignInScreen`:

  * Shows a styled card.
  * Calls `signInWithGoogle()` on button press.

* `RegisterScreen`:

  * Same Google flow; if user doesn’t exist, Supabase creates them.

* `HomeScreen`:

  * Protected.
  * Shows current user info from `session.user`.
  * Has a `Sign out` button that calls `supabase.auth.signOut()`.

All styles are done via `StyleSheet` with a consistent dark theme, easy to inspect and modify.

---

## 6. Common Pitfalls (What We Explicitly Avoid Here)

1. **Wrong Site URL**

   * Must be your Supabase Project URL with `https://`.
   * Not `localhost`, not missing protocol.

2. **Wrong Redirect URLs**

   * Supabase Redirect URLs: `myapp://auth-callback` (no `/auth/v1/callback`).
   * Google Redirect URI: `<ProjectURL>/auth/v1/callback`.
   * Do not swap these.

3. **Mismatched deep link scheme**

   * `scheme` in `app.json` must match `myapp://` used everywhere.

4. **Relying on Expo Go**

   * Custom deep links + OAuth flows are flaky / broken in plain Expo Go.
   * Use `npx expo run:ios` / `run:android` dev build.

5. **Not calling `setSession` on native**

   * In browsers, Supabase parses the URL automatically.
   * In React Native (with `detectSessionInUrl: false`), you MUST:

     * Parse the callback URL.
     * Call `supabase.auth.setSession({ access_token, refresh_token })`.

This repo already implements all of these correctly.

---

## 7. Adapting to Your Own App

Once this works:

* Replace the `HomeScreen` content with your actual app screens.
* Keep:

  * `AuthContext`
  * `supabase` client
  * `App.js` pattern (switching stacks based on `session`)

Everything else (UI/UX text, colors, layout) is yours to customize.

---