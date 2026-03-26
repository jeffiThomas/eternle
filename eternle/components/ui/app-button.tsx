import { Pressable, type PressableProps, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { AppColors, Radius, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Variant = 'primary' | 'secondary' | 'ghost';

type AppButtonProps = Omit<PressableProps, 'style'> & {
  label: string;
  variant?: Variant;
  buttonStyle?: StyleProp<ViewStyle>;
};

export function AppButton({ label, variant = 'primary', disabled, buttonStyle, ...props }: AppButtonProps) {
  const scheme = useColorScheme() ?? 'light';
  const theme = AppColors[scheme];

  const variantStyle =
    variant === 'primary'
      ? {
          backgroundColor: theme.primary,
          borderColor: theme.primary,
          textColor: theme.primaryText,
        }
      : variant === 'secondary'
      ? {
          backgroundColor: theme.secondary,
          borderColor: theme.secondary,
          textColor: theme.secondaryText,
        }
      : {
          backgroundColor: 'transparent',
          borderColor: theme.border,
          textColor: theme.text,
        };

  return (
    <Pressable
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: variantStyle.backgroundColor, borderColor: variantStyle.borderColor },
        pressed && !disabled && styles.pressed,
        disabled && { opacity: 0.45 },
        buttonStyle,
      ]}
      {...props}
    >
      <ThemedText
        type="defaultSemiBold"
        lightColor={variantStyle.textColor}
        darkColor={variantStyle.textColor}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: Spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 1,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.92,
  },
});

