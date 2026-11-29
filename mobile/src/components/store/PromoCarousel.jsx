import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, BORDER_RADIUS, FONT_SIZES, SHADOWS, SPACING } from '../../constants/theme';
import { PROMOTIONAL_BANNERS } from '../../data/agriStoreProducts';

const { width } = Dimensions.get('window');
const BANNER_WIDTH = width - SPACING.md * 2;
const BANNER_HEIGHT = 160;

export const PromoCarousel = ({ navigation, onBannerPress }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef(null);

  const handleScroll = (event) => {
    const scrollPosition = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollPosition / BANNER_WIDTH);
    if (index !== activeIndex) {
      setActiveIndex(index);
    }
  };

  const handlePress = (banner) => {
    if (onBannerPress) {
      onBannerPress(banner);
    } else if (navigation) {
      navigation.navigate('ProductListing', {
        categoryId: banner.category,
        title: banner.title,
      });
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {PROMOTIONAL_BANNERS.map((banner) => (
          <TouchableOpacity
            key={banner.id}
            activeOpacity={0.92}
            onPress={() => handlePress(banner)}
            style={[
              styles.bannerCard,
              { backgroundColor: banner.bgColors?.[0] || COLORS.darkGreen },
            ]}
          >
            
            <Image
              source={{ uri: banner.image }}
              style={styles.bannerImage}
              resizeMode="cover"
            />
            <View style={styles.overlay} />

            <View style={styles.textContainer}>
              
              <View style={[styles.badge, { borderColor: banner.accentColor || '#86EFAC' }]}>
                <Text style={[styles.badgeText, { color: banner.accentColor || '#86EFAC' }]}>
                  {banner.badge}
                </Text>
              </View>

              <Text style={styles.titleText} numberOfLines={2}>
                {banner.title}
              </Text>

              <Text style={styles.subtitleText} numberOfLines={2}>
                {banner.subtitle}
              </Text>

              <View style={styles.actionRow}>
                <View style={styles.ctaPill}>
                  <Text style={styles.ctaText}>{banner.cta}</Text>
                  <Ionicons name="arrow-forward" size={12} color={COLORS.primaryDark} />
                </View>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.paginationContainer}>
        {PROMOTIONAL_BANNERS.map((_, index) => (
          <View
            key={`dot-${index}`}
            style={[
              styles.dot,
              activeIndex === index ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
  },
  bannerCard: {
    width: BANNER_WIDTH,
    height: BANNER_HEIGHT,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    position: 'relative',
    marginRight: SPACING.md,
    ...SHADOWS.card,
  },
  bannerImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.38,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 24, 16, 0.58)',
  },
  textContainer: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'space-between',
    zIndex: 2,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.xs,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  titleText: {
    fontSize: FONT_SIZES.md,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.2,
    marginTop: 4,
  },
  subtitleText: {
    fontSize: 11,
    color: '#D1FAE5',
    lineHeight: 15,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#86EFAC',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
  },
  ctaText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginRight: 4,
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  dot: {
    height: 4,
    borderRadius: 2,
    marginHorizontal: 3,
  },
  activeDot: {
    width: 20,
    backgroundColor: COLORS.primary,
  },
  inactiveDot: {
    width: 6,
    backgroundColor: COLORS.disabled,
  },
});

export default PromoCarousel;
