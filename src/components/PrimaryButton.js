import React from "react";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { colors, radius, spacing, typography } from "../theme";

export default function PrimaryButton({ title, onPress, loading }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={loading ? undefined : onPress}
      style={styles.wrapper}
    >
      <View style={[styles.button, loading && styles.buttonLoading]}>
        {loading ? (
          <View style={styles.loaderDotRow}>
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        ) : (
          <Text style={styles.text}>{title}</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
  },
  button: {
    backgroundColor: colors.accent,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.lg,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 18,
    elevation: 6,
  },
  buttonLoading: {
    backgroundColor: "#1D4ED8",
  },
  text: {
    ...typography.button,
  },
  loaderDotRow: {
    flexDirection: "row",
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#EFF6FF",
  },
});
