import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';

export const DemoNoticeBadge = ({ style, text }) => {
  const { t } = useLanguage();

  return (
    <View style={[styles.container, style]}>
      <Ionicons name="information-circle" size={15} color="#0369A1" style={styles.icon} />
      <Text style={styles.text}>
        {text || t('demoNotice') || 'Frontend Demonstration Only — No real transactions or shipments.'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    marginVertical: SPACING.xs,
  },
  icon: {
    marginRight: 6,
  },
  text: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    color: '#0369A1',
    lineHeight: 15,
  },
});

export default DemoNoticeBadge;
