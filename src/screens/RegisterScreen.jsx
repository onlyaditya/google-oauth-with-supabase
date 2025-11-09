import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useAuth } from "../AuthContext";
import { colors, radius, spacing, typography } from "../theme";
import PrimaryButton from "../components/PrimaryButton";

export default function RegisterScreen({ navigation }) {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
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
      <View style={styles.headerBand} />

      <View style={styles.content}>
        <Text style={styles.label}>Create account</Text>
        <Text style={styles.heading}>Get started in a single tap</Text>
        <Text style={styles.caption}>
          We use your Google account to create a secure profile in Supabase.
        </Text>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Why single sign-on?</Text>
          <Text style={styles.cardText}>
            No passwords to remember. Strong security. Instant access across
            your devices.
          </Text>

          <PrimaryButton
            title="Sign up with Google"
            onPress={handleRegister}
            loading={loading}
          />

          <Text
            style={styles.alt}
            onPress={() => navigation.navigate("SignIn")}
          >
            Already have an account? Sign in
          </Text>
        </View>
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
    height: 120,
    backgroundColor: "#020B33",
    opacity: 0.9,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    marginTop: -70,
    gap: spacing.sm,
  },
  label: {
    ...typography.label,
  },
  heading: {
    ...typography.title,
    fontSize: 24,
  },
  caption: {
    ...typography.subtitle,
    marginBottom: spacing.md,
  },
  card: {
    padding: spacing.lg,
    backgroundColor: colors.cardBg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.text,
  },
  cardText: {
    ...typography.subtitle,
  },
  alt: {
    marginTop: spacing.sm,
    fontSize: 13,
    color: colors.textSoft,
    textAlign: "center",
    textDecorationLine: "underline",
  },
});
