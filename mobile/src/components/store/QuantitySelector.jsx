import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES } from '../../constants/theme';

export const QuantitySelector = ({
  quantity = 1,
  onIncrement,
  onDecrement,
  min = 1,
  max = 99,
  size = 'medium', 
}) => {
  const isSmall = size === 'small';

  return (
    <View style={[styles.container, isSmall && styles.containerSmall]}>
      <TouchableOpacity
        style={[
          styles.button,
          isSmall && styles.buttonSmall,
          quantity <= min && styles.buttonDisabled,
        ]}
        onPress={onDecrement}
        disabled={quantity <= min}
        activeOpacity={0.7}
        accessibilityLabel="Decrease quantity"
      >
        <Ionicons
          name="remove"
          size={isSmall ? 14 : 18}
          color={quantity <= min ? COLORS.disabledText : COLORS.primaryText}
        />
      </TouchableOpacity>

      <View style={[styles.valueContainer, isSmall && styles.valueContainerSmall]}>
        <Text style={[styles.valueText, isSmall && styles.valueTextSmall]}>
          {quantity}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          isSmall && styles.buttonSmall,
          quantity >= max && styles.buttonDisabled,
        ]}
        onPress={onIncrement}
        disabled={quantity >= max}
        activeOpacity={0.7}
        accessibilityLabel="Increase quantity"
      >
        <Ionicons
          name="add"
          size={isSmall ? 14 : 18}
          color={quantity >= max ? COLORS.disabledText : COLORS.primaryText}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  containerSmall: {
    borderRadius: BORDER_RADIUS.sm,
  },
  button: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceWarm,
  },
  buttonSmall: {
    width: 28,
    height: 28,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  valueContainer: {
    minWidth: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  valueContainerSmall: {
    minWidth: 26,
    paddingHorizontal: 2,
  },
  valueText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  valueTextSmall: {
    fontSize: FONT_SIZES.xs,
  },
});

export default QuantitySelector;
