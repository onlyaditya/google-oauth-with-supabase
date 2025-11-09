### 1. Define where Supabase should send the user back

```js
const redirectTo = "myapp://auth-callback";
console.log("Using redirectTo:", redirectTo);
```

* `myapp://auth-callback` is a **deep link** into your app.
* You registered `scheme: "myapp"` in `app.json`.
* You also whitelisted `myapp://auth-callback` in Supabase Auth settings.
* So after Google login, Supabase is allowed to redirect to this URL, which opens your app.

---

### 2. Ask Supabase for the OAuth URL (but don’t auto-redirect)

```js
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo,
    skipBrowserRedirect: true,
  },
});
```

What this does:

* Tells Supabase:

  * “I want to sign in with **Google**.”
  * “After Google finishes, send the user to `myapp://auth-callback`.”
  * `skipBrowserRedirect: true` means:

    * Don’t try to redirect the browser automatically (that’s what you’d do on web).
    * Instead, just give me the **URL** I should open myself.
* On success, `data.url` is something like:

  * `https://<project>.supabase.co/auth/v1/authorize?provider=google&...`

Checks:

```js
if (error) { ... }
if (!data?.url) { ... }
```

If there is no URL or an error, we stop.

---

### 3. Open the browser for Google login

```js
const result = await WebBrowser.openAuthSessionAsync(
  data.url,
  redirectTo
);
```

This does the crucial work:

* Opens the system browser/in-app browser at `data.url`.
* User sees Google’s login / account picker.
* After successful login:

  * Supabase handles Google’s response on its `/auth/v1/callback` endpoint.
  * Supabase then redirects the user to `redirectTo` → `myapp://auth-callback#access_token=...&refresh_token=...`
* `openAuthSessionAsync`:

  * Watches for a URL that starts with your `redirectTo`.
  * When it sees `myapp://auth-callback...`, it:

    * Closes the browser.
    * Returns control (and that URL) to your app as `result`.

You log:

```js
console.log("Auth session result type:", result.type);
```

If login worked, `result.type === "success"` and `result.url` contains your deep link + tokens.

---

### 4. Handle the successful callback

```js
if (result.type === "success" && result.url) {
  const url = result.url;
  const hash = url.split("#")[1];
  ...
}
```

The callback URL looks like:

```text
myapp://auth-callback#access_token=...&refresh_token=...&...
```

So:

* `url.split("#")[1]` → everything after `#` (the fragment).
* Example: `access_token=xxx&refresh_token=yyy&...`

Now parse it:

```js
const params = new URLSearchParams(hash);
const access_token = params.get("access_token");
const refresh_token = params.get("refresh_token");
```

Thanks to `react-native-url-polyfill`, `URLSearchParams` works here.

If tokens are missing, we bail.

---

### 5. Tell Supabase: “Use these tokens as my session”

```js
const { data: sessionData, error: sessionError } =
  await supabase.auth.setSession({
    access_token,
    refresh_token,
  });
```

This is the glue step for React Native:

* In web:

  * Supabase reads tokens from the URL automatically.
* In React Native:

  * We disabled that (`detectSessionInUrl: false`).
  * So we manually hand the tokens to Supabase using `setSession`.

What `setSession` does:

* Saves the session in the Supabase client.
* Persists it into `AsyncStorage` (because you configured that in `createClient`).
* Triggers `supabase.auth.onAuthStateChange` with `SIGNED_IN`.

You log:

```js
console.log("Session set. User:", sessionData.session?.user?.email);
```

And your `AuthContext`’s `onAuthStateChange` listener:

* Updates `session` state.
* Calls `syncProfile` (upsert into `profiles` table).
* Your navigator sees `session` is not null → switches from auth stack to `Home`.

---

### 6. Error handling

Any error along the way:

```js
} catch (err) {
  console.log("signInWithGoogle unexpected error:", err);
  throw err;
}
```

* Ensures you see what went wrong in the console.
* Caller (UI) can also react if needed.

---

### In one sentence

`signInWithGoogle`:

1. Asks Supabase for a Google login URL (with mobile redirect).
2. Opens that URL in a secure browser session.
3. Receives the final deep link back with tokens.
4. Parses tokens and sets the Supabase session manually.
5. That session update drives your global auth state and navigation.
