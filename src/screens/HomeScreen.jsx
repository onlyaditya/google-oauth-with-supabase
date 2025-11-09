import React from "react";
import { View, Text, StyleSheet, Image, TouchableOpacity } from "react-native";
import { useAuth } from "../AuthContext";
import { colors, radius, spacing, typography } from "../theme";

export default function HomeScreen() {
  const { session, signOut } = useAuth();
  const user = session?.user;

  const avatar =
    user?.user_metadata?.avatar_url ||
    "https://api.dicebear.com/7.x/identicon/svg?seed=user";

  return (
    <View style={styles.root}>
      <View style={styles.headerBand} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>Hi,</Text>
            <Text style={styles.name}>
              {user?.user_metadata?.full_name || user?.email || "User"}
            </Text>
            <Text style={styles.sub}>
              Welcome to your Supabase-powered dashboard.
            </Text>
          </View>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: avatar }} style={styles.avatar} />
          </View>
        </View>

        <View style={styles.cardRow}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Auth status</Text>
            <Text style={styles.cardValue}>Signed in</Text>
            <Text style={styles.cardHint}>
              Your JWT and refresh tokens are managed securely.
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Profile</Text>
            <Text style={styles.cardValue}>Synced</Text>
            <Text style={styles.cardHint}>
              Linked with profiles table via your user ID.
            </Text>
          </View>
        </View>

        <View style={styles.wideCard}>
          <Text style={styles.cardLabel}>Next steps</Text>
          <Text style={styles.cardHint}>
            Plug this auth flow into your real app screens. Use the existing
            session object to fetch user-specific data from Supabase.
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.signOutBtn}
          onPress={signOut}
        >
          <Text style={styles.signOutText}>Sign out</Text>
        </TouchableOpacity>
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
    height: 130,
    backgroundColor: "#020B33",
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    marginTop: -70,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: spacing.lg,
  },
  greeting: {
    fontSize: 14,
    color: colors.textSoft,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.text,
  },
  sub: {
    fontSize: 12,
    color: colors.textSoft,
    marginTop: 2,
  },
  avatarWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    padding: 3,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.bgSoft,
  },
  avatar: {
    flex: 1,
    borderRadius: 24,
  },
  cardRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  card: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  cardLabel: {
    fontSize: 11,
    color: colors.textSoft,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardValue: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.accent,
  },
  cardHint: {
    fontSize: 11,
    color: colors.textSoft,
  },
  wideCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.cardBg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
    marginBottom: spacing.lg,
  },
  signOutBtn: {
    marginTop: "auto",
    marginBottom: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutText: {
    fontSize: 14,
    color: colors.accent,
    fontWeight: "500",
  },
});
