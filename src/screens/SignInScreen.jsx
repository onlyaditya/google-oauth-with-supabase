import React, { useState } from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useAuth } from "../AuthContext";
import { colors, radius, spacing, typography } from "../theme";
import PrimaryButton from "../components/PrimaryButton";

export default function SignInScreen({ navigation }) {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await signInWithGoogle();
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      {/* top background band */}
      <View style={styles.headerBand} />

      <View style={styles.content}>
        <View style={styles.brandRow}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandInitial}>S</Text>
          </View>
          <View>
            <Text style={styles.brandName}>Supabase Starter</Text>
            <Text style={styles.brandTag}>Auth + Profiles in one place</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.logoWrap}>
            <Image
              source={{
                uri: "https://avatars.githubusercontent.com/u/54469796?s=200&v=4",
              }}
              style={styles.logo}
            />
          </View>

          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>
            Sign in with your Google account to access your personalized
            dashboard.
          </Text>

          <PrimaryButton
            title="Continue with Google"
            onPress={handleSignIn}
            loading={loading}
          />

          <Text
            style={styles.alt}
            onPress={() => navigation.navigate("Register")}
          >
            New here? Create an account
          </Text>
        </View>

        <Text style={styles.footerText}>
          Your session is stored securely on-device and in Supabase.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  headerBand: {
    height: 140,
    backgroundColor: "#020B33",
    opacity: 0.9,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    marginTop: -80,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  brandIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  brandInitial: {
    fontWeight: "700",
    color: "#020817",
  },
  brandName: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.text,
  },
  brandTag: {
    fontSize: 11,
    color: colors.textSoft,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
    gap: spacing.md,
  },
  logoWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#020817",
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  title: {
    ...typography.title,
  },
  subtitle: {
    ...typography.subtitle,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  alt: {
    marginTop: spacing.sm,
    fontSize: 13,
    color: colors.textSoft,
    textAlign: "center",
    textDecorationLine: "underline",
  },
  footerText: {
    marginTop: spacing.md,
    fontSize: 10,
    color: colors.textSoft,
    textAlign: "center",
  },
});
