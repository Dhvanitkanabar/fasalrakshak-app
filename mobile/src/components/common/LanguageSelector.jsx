import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../contexts/LanguageContext';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } from '../../constants/theme';

export const LanguageSelector = ({ style }) => {
  const { language, setLanguage, languages, t } = useLanguage();
  const [modalVisible, setModalVisible] = useState(false);

  const currentLangObj = languages.find((l) => l.code === language) || languages[0];

  const handleSelect = async (code) => {
    await setLanguage(code);
    setModalVisible(false);
  };

  return (
    <>
      
      <TouchableOpacity
        style={[styles.button, style]}
        onPress={() => setModalVisible(true)}
        activeOpacity={0.8}
        accessibilityLabel="Change Language / भाषा बदलें"
      >
        <View style={styles.iconContainer}>
          <Ionicons name="language" size={16} color={COLORS.primary} />
        </View>
        <Text style={styles.buttonText}>{currentLangObj.nativeName}</Text>
        <Ionicons name="chevron-down" size={14} color={COLORS.primary} style={styles.chevron} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalCard}>
                
                <View style={styles.modalHeader}>
                  <View style={styles.modalTitleRow}>
                    <Ionicons name="globe-outline" size={22} color={COLORS.primary} />
                    <Text style={styles.modalTitle}>Choose Language / भाषा चुनें</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setModalVisible(false)}
                    style={styles.closeBtn}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close" size={22} color={COLORS.secondaryText} />
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalSubtitle}>
                  Select your preferred language / अपनी पसंदीदा भाषा चुनें / તમારી મનપસંદ ભાષા પસંદ કરો
                </Text>

                <View style={styles.optionsList}>
                  {languages.map((item) => {
                    const isSelected = item.code === language;
                    return (
                      <TouchableOpacity
                        key={item.code}
                        style={[
                          styles.optionCard,
                          isSelected && styles.optionCardSelected,
                        ]}
                        onPress={() => handleSelect(item.code)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.optionLeft}>
                          <View
                            style={[
                              styles.badge,
                              isSelected && styles.badgeSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.badgeText,
                                isSelected && styles.badgeTextSelected,
                              ]}
                            >
                              {item.short}
                            </Text>
                          </View>
                          <View style={styles.optionTextContainer}>
                            <Text
                              style={[
                                styles.optionNativeName,
                                isSelected && styles.optionNativeNameSelected,
                              ]}
                            >
                              {item.nativeName}
                            </Text>
                            <Text style={styles.optionSubName}>{item.name}</Text>
                          </View>
                        </View>

                        {isSelected ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color={COLORS.primary}
                          />
                        ) : (
                          <View style={styles.unselectedRadio} />
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 4.5,
    paddingHorizontal: 7.5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#DCFCE7',
    flexShrink: 0,
    shadowColor: '#14532D',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  iconContainer: {
    marginRight: 3,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  chevron: {
    marginLeft: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 30, 20, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.md,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryText,
  },
  closeBtn: {
    padding: 4,
  },
  modalSubtitle: {
    fontSize: 12,
    color: COLORS.secondaryText,
    marginBottom: 14,
    lineHeight: 16,
  },
  optionsList: {
    gap: 8,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#FAFCFA',
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: '#F0FDF4',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSelected: {
    backgroundColor: COLORS.primary,
  },
  badgeText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
    color: '#475569',
  },
  badgeTextSelected: {
    color: '#FFFFFF',
  },
  optionTextContainer: {
    justifyContent: 'center',
  },
  optionNativeName: {
    fontSize: FONT_SIZES.md,
    fontWeight: '700',
    color: COLORS.primaryText,
  },
  optionNativeNameSelected: {
    color: COLORS.primary,
  },
  optionSubName: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  unselectedRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
});

export default LanguageSelector;
