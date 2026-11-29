import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, SPACING, SHADOWS } from '../../constants/theme';

const { width } = Dimensions.get('window');
const GALLERY_HEIGHT = 280;

export const ProductImageGallery = ({ images = [], categoryName, inStock = true }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState({});

  const validImages = images && images.length > 0 ? images : [];

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / width);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const markImageFailed = (index) => {
    setFailedImages((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {validImages.length > 0 ? (
          validImages.map((imgUri, index) => (
            <View key={`img-${index}`} style={styles.imageSlide}>
              {!failedImages[index] ? (
                <Image
                  source={{ uri: imgUri }}
                  style={styles.galleryImage}
                  resizeMode="contain"
                  onError={() => markImageFailed(index)}
                />
              ) : (
                <View style={styles.fallbackBox}>
                  <Ionicons name="leaf-outline" size={60} color={COLORS.primary} />
                  <Text style={styles.fallbackText}>{categoryName || 'Agricultural Supply'}</Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View style={styles.imageSlide}>
            <View style={styles.fallbackBox}>
              <Ionicons name="leaf-outline" size={60} color={COLORS.primary} />
              <Text style={styles.fallbackText}>{categoryName || 'Agricultural Supply'}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {categoryName ? (
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{categoryName}</Text>
        </View>
      ) : null}

      <View style={[styles.stockBadge, inStock ? styles.inStockBadge : styles.outOfStockBadge]}>
        <View style={[styles.stockDot, { backgroundColor: inStock ? '#22C55E' : '#EF4444' }]} />
        <Text style={[styles.stockText, { color: inStock ? '#15803D' : '#DC2626' }]}>
          {inStock ? 'Verified In Stock' : 'Out of Stock'}
        </Text>
      </View>

      {validImages.length > 1 && (
        <View style={styles.paginationRow}>
          {validImages.map((_, index) => (
            <View
              key={`dot-${index}`}
              style={[
                styles.dot,
                activeIndex === index ? styles.dotActive : styles.dotInactive,
              ]}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: GALLERY_HEIGHT,
    backgroundColor: '#F8FAF8',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  scrollView: {
    width: '100%',
    height: '100%',
  },
  imageSlide: {
    width,
    height: GALLERY_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.md,
  },
  galleryImage: {
    width: '90%',
    height: '90%',
  },
  fallbackBox: {
    width: '90%',
    height: '90%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceWarm,
    borderRadius: BORDER_RADIUS.xl,
  },
  fallbackText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
    marginTop: 8,
  },
  categoryBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    backgroundColor: 'rgba(22, 75, 53, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.xs,
  },
  categoryText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stockBadge: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.white,
    ...SHADOWS.subtle,
  },
  inStockBadge: {
    borderColor: '#86EFAC',
    borderWidth: 1,
  },
  outOfStockBadge: {
    borderColor: '#FCA5A5',
    borderWidth: 1,
  },
  stockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  stockText: {
    fontSize: 10,
    fontWeight: '700',
  },
  paginationRow: {
    position: 'absolute',
    bottom: 12,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
    marginHorizontal: 3,
  },
  dotActive: {
    width: 22,
    backgroundColor: COLORS.primary,
  },
  dotInactive: {
    width: 6,
    backgroundColor: COLORS.disabled,
  },
});

export default ProductImageGallery;
