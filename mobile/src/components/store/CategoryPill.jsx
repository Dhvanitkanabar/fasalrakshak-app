import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';

export const CategoryPill = ({ category, isSelected = false, onPress }) => {
  const { t } = useLanguage();

  if (!category) return null;

  const categoryName = t(category.nameKey) || category.nameKey;

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={() => onPress && onPress(category)}
      style={[
        styles.container,
        isSelected && styles.containerSelected,
      ]}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: isSelected ? COLORS.primary : category.bgLight || '#DCFCE7' },
        ]}
      >
        <Ionicons
          name={category.icon || 'leaf'}
          size={20}
          color={isSelected ? COLORS.white : category.color || COLORS.primary}
        />
      </View>
      <Text
        style={[
          styles.nameText,
          isSelected && styles.nameTextSelected,
        ]}
        numberOfLines={2}
      >
        {categoryName}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: 78,
    marginRight: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.md,
  },
  containerSelected: {
    backgroundColor: COLORS.primarySoft,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    ...SHADOWS.subtle,
  },
  nameText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryText,
    textAlign: 'center',
    lineHeight: 13,
  },
  nameTextSelected: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});

export default CategoryPill;
