import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, BORDER_RADIUS, SHADOWS, SPACING } from '../../constants/theme';

export const Card = ({ children, style, elevated = false }) => {
  return (
    <View
      style={[
        styles.card,
        elevated ? SHADOWS.elevated : SHADOWS.card,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
});

export default Card;
