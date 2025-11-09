import React, { createContext, useContext, useEffect, useState } from "react";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "../lib/supabase";

WebBrowser.maybeCompleteAuthSession();

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setSession(session ?? null);
      setLoading(false);
    };

    init();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      console.log("Auth state changed:", _event);
      setSession(newSession ?? null);
      if (newSession) {
        await syncProfile(newSession);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  
  const signInWithGoogle = async () => {
    try {
      const redirectTo = "myapp://auth-callback";

      console.log("Using redirectTo:", redirectTo);

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) {
        console.log("Supabase signInWithOAuth error:", error.message);
        throw error;
      }

      if (!data?.url) {
        console.log("No auth URL returned from Supabase");
        return;
      }

      console.log("Opening auth session with URL:", data.url);

      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo
      );

      console.log("Auth session result type:", result.type);

      if (result.type === "success" && result.url) {
        const url = result.url;
        const hash = url.split("#")[1];

        if (!hash) {
          console.log("No hash fragment found in callback URL");
          return;
        }

        const params = new URLSearchParams(hash);
        const access_token = params.get("access_token");
        const refresh_token = params.get("refresh_token");

        if (!access_token || !refresh_token) {
          console.log("Tokens not found in callback URL");
          return;
        }
        const { data: sessionData, error: sessionError } =
          await supabase.auth.setSession({
            access_token,
            refresh_token,
          });
        if (sessionError) {
          console.log("Error setting session:", sessionError.message);
          return;
        }
        console.log("Session set. User:", sessionData.session?.user?.email);
      }
    } catch (err) {
      console.log("signInWithGoogle unexpected error:", err);
      throw err;
    }
  };


  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const syncProfile = async (currentSession) => {
    const user = currentSession.user;
    if (!user) return;

    const email = user.email ?? "";
    const full_name =
      user.user_metadata?.full_name || user.user_metadata?.name || "";
    const avatar_url = user.user_metadata?.avatar_url || "";

    const { error } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        email,
        full_name,
        avatar_url,
      },
      { onConflict: "id" }
    );

    if (error) {
      console.log("Profile upsert error:", error.message);
    }
  };

  return (
    <AuthContext.Provider
      value={{ session, loading, signInWithGoogle, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
