import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../constants/theme';

export default function Boton({ title, onPress, variant = 'primary', icon, loading, disabled, style, textStyle }) {
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      style={[styles.base, styles[variant], isDisabled && styles.disabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? COLORS.primary : '#fff'} size="small" />
      ) : (
        <View style={styles.row}>
          {icon}
          <Text style={[styles.text, styles[`text_${variant}`], icon && styles.textWithIcon, textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: RADIUS.md, paddingVertical: 13, paddingHorizontal: SPACING.lg, alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primary: { backgroundColor: COLORS.primary },
  secondary: { backgroundColor: COLORS.secondary },
  outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: COLORS.primary },
  danger: { backgroundColor: COLORS.error },
  ghost: { backgroundColor: 'transparent' },
  disabled: { opacity: 0.45 },
  text: { fontSize: 15, fontWeight: '600' },
  text_primary: { color: '#fff' },
  text_secondary: { color: '#fff' },
  text_outline: { color: COLORS.primary },
  text_danger: { color: '#fff' },
  text_ghost: { color: COLORS.primary },
  textWithIcon: { marginLeft: 4 },
});
