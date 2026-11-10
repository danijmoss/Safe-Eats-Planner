import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Linking,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import AppIcon from '@/components/AppIcon';
import {
  ALLERGEN_KEYS,
  ALLERGEN_LABELS,
  AllergenKey,
  Restaurant,
  formatDistanceMi,
  getIsOpenNow,
  haversineKm,
} from '@/data/restaurants';

interface Props {
  restaurant: Restaurant | null;
  onClose: () => void;
  myAllergies: Set<AllergenKey>;
  userLocation?: { lat: number; lng: number } | null;
}

export default function RestaurantDetailSheet({ restaurant, onClose, myAllergies, userLocation }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(900)).current;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > 8,
        onPanResponderMove: (_, g) => {
          if (g.dy > 0) translateY.setValue(g.dy);
        },
        onPanResponderRelease: (_, g) => {
          if (g.dy > 100 || g.vy > 0.8) {
            Animated.timing(translateY, { toValue: 900, duration: 220, useNativeDriver: true }).start(onClose);
          } else {
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 22, mass: 0.9 }).start();
          }
        },
      }),
    [onClose, translateY],
  );

  useEffect(() => {
    if (restaurant) {
      translateY.setValue(900);
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true, damping: 22, mass: 0.9 }).start();
    }
  }, [restaurant, translateY]);

  const handleClose = useCallback(() => {
    Animated.timing(translateY, { toValue: 900, duration: 220, useNativeDriver: true }).start(onClose);
  }, [onClose, translateY]);

  const handleDirections = useCallback(() => {
    if (!restaurant) return;
    const url =
      Platform.OS === 'ios'
        ? `maps://maps.apple.com/?daddr=${restaurant.lat},${restaurant.lng}`
        : `https://www.google.com/maps/dir/?api=1&destination=${restaurant.lat},${restaurant.lng}`;
    Linking.openURL(url);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [restaurant]);

  const handleShare = useCallback(async () => {
    if (!restaurant) return;
    const safeList = ALLERGEN_KEYS.filter((k) => restaurant.allergens[k]).map((k) => ALLERGEN_LABELS[k]);
    const safeStr = safeList.length ? `Free of: ${safeList.join(', ')}. ` : '';
    const text = `Check out ${restaurant.name} on SafeEats!\n${safeStr}\n${restaurant.address}`;
    try {
      await Share.share({ message: text, title: `SafeEats: ${restaurant.name}` });
    } catch {}
  }, [restaurant]);

  if (!restaurant) return null;

  const distance =
    userLocation
      ? formatDistanceMi(haversineKm(userLocation.lat, userLocation.lng, restaurant.lat, restaurant.lng))
      : null;

  const isOpen = getIsOpenNow(restaurant.hours);
  const safeAllergens = ALLERGEN_KEYS.filter((k) => restaurant.allergens[k]);
  const unsafeAllergens = ALLERGEN_KEYS.filter((k) => !restaurant.allergens[k]);

  const s = styles(colors, insets);

  return (
    <Modal visible={!!restaurant} transparent animationType="none" onRequestClose={handleClose}>
      <View style={s.overlay}>
        <Pressable style={s.backdrop} onPress={handleClose} />
        <Animated.View style={[s.sheet, { transform: [{ translateY }] }]}>
          {/* Drag handle */}
          <View {...panResponder.panHandlers} style={s.handleArea}>
            <View style={s.handle} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            {/* Photo */}
            {restaurant.imageUrl && (
              <Image
                source={{ uri: restaurant.imageUrl }}
                style={s.photo}
                contentFit="cover"
                transition={300}
              />
            )}

            <View style={s.content}>
              {/* Header */}
              <View style={s.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{restaurant.name}</Text>
                  <View style={s.addressRow}>
                    <AppIcon name="location" size={13} color={colors.primary} />
                    <Text style={s.address}>{restaurant.address}</Text>
                  </View>
                  {distance && (
                    <View style={s.distanceBadge}>
                      <AppIcon name="navigate" size={11} color={colors.primary} />
                      <Text style={s.distanceText}>{distance} away</Text>
                    </View>
                  )}
                </View>
                {isOpen !== null && (
                  <View style={[s.openBadge, { backgroundColor: isOpen ? '#dcfce7' : '#fee2e2' }]}>
                    <Text style={[s.openText, { color: isOpen ? '#15803d' : '#dc2626' }]}>
                      {isOpen ? 'Open Now' : 'Closed'}
                    </Text>
                  </View>
                )}
              </View>

              {/* Blurb */}
              <Text style={s.blurb}>{restaurant.blurb}</Text>

              {!restaurant.verified && (
                <View style={s.verificationNotice}>
                  <AppIcon name="warning" size={17} color="#b45309" />
                  <Text style={s.verificationText}>
                    This OpenStreetMap listing and its allergen information are not verified. Confirm directly with the restaurant before ordering.
                  </Text>
                </View>
              )}

              {/* Action buttons */}
              <View style={s.actions}>
                <TouchableOpacity style={s.primaryBtn} onPress={handleDirections} activeOpacity={0.8}>
                  <AppIcon name="navigate" size={15} color="#fff" />
                  <Text style={s.primaryBtnText}>Directions</Text>
                </TouchableOpacity>
                {restaurant.websiteUrl && (
                  <TouchableOpacity
                    style={s.secondaryBtn}
                    onPress={() => Linking.openURL(restaurant.websiteUrl!)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="globe" size={15} color={colors.primary} />
                    <Text style={s.secondaryBtnText}>Website</Text>
                  </TouchableOpacity>
                )}
                {restaurant.menuUrl && (
                  <TouchableOpacity
                    style={s.secondaryBtn}
                    onPress={() => Linking.openURL(restaurant.menuUrl!)}
                    activeOpacity={0.8}
                  >
                    <AppIcon name="book" size={15} color={colors.primary} />
                    <Text style={s.secondaryBtnText}>Menu</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity style={s.secondaryBtn} onPress={handleShare} activeOpacity={0.8}>
                  <AppIcon name="share" size={15} color={colors.primary} />
                  <Text style={s.secondaryBtnText}>Share</Text>
                </TouchableOpacity>
              </View>

              {/* Allergen Safety */}
              <View style={s.allergenCard}>
                <Text style={s.allergenTitle}>Allergen Safety</Text>

                {safeAllergens.length > 0 && (
                  <>
                    <View style={s.sectionHeader}>
                      <Text style={[s.sectionLabel, { color: '#357a51' }]}>✓ Free of</Text>
                      <View style={[s.divider, { backgroundColor: '#bfe0cb' }]} />
                    </View>
                    <View style={s.chipRow}>
                      {safeAllergens.map((k) => (
                        <AllergenChip
                          key={k}
                          label={ALLERGEN_LABELS[k]}
                          safe
                          mine={myAllergies.has(k)}
                        />
                      ))}
                    </View>
                  </>
                )}

                {unsafeAllergens.length > 0 && (
                  <>
                    <View style={[s.sectionHeader, { marginTop: 14 }]}>
                      <Text style={[s.sectionLabel, { color: colors.mutedForeground }]}>Contains or unknown</Text>
                      <View style={[s.divider, { backgroundColor: colors.border }]} />
                    </View>
                    <View style={s.chipRow}>
                      {unsafeAllergens.map((k) => (
                        <AllergenChip
                          key={k}
                          label={ALLERGEN_LABELS[k]}
                          safe={false}
                          mine={myAllergies.has(k)}
                        />
                      ))}
                    </View>
                  </>
                )}
              </View>
            </View>
          </ScrollView>

          {/* Close button */}
          <TouchableOpacity style={s.closeBtn} onPress={handleClose} activeOpacity={0.7}>
            <AppIcon name="close" size={17} color={colors.mutedForeground} />
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
}

function AllergenChip({ label, safe, mine }: { label: string; safe: boolean; mine: boolean }) {
  return (
    <View
      style={{
        backgroundColor: safe ? '#dff0e5' : '#f1f5f9',
        borderRadius: 20,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginRight: 6,
        marginBottom: 6,
        borderWidth: mine ? 2 : 0,
        borderColor: mine ? '#f97316' : 'transparent',
      }}
    >
      <Text
        style={{
          fontSize: 12,
          fontWeight: '600',
          color: safe ? '#357a51' : '#94a3b8',
          fontFamily: 'Inter_600SemiBold',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

function styles(colors: ReturnType<typeof useColors>, insets: ReturnType<typeof import('react-native-safe-area-context').useSafeAreaInsets>) {
  return StyleSheet.create({
    overlay: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      maxHeight: '88%',
      paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 8),
      overflow: 'hidden',
    },
    handleArea: {
      alignItems: 'center',
      paddingVertical: 10,
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
    },
    photo: {
      width: '100%',
      height: 170,
      backgroundColor: colors.muted,
    },
    content: {
      padding: 20,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      marginBottom: 6,
    },
    name: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.foreground,
      fontFamily: 'Inter_700Bold',
      marginBottom: 3,
    },
    addressRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 4,
    },
    address: {
      fontSize: 12,
      color: colors.mutedForeground,
      fontFamily: 'Inter_400Regular',
      flex: 1,
      lineHeight: 17,
    },
    distanceBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: '#f0faf4',
      borderRadius: 20,
      paddingHorizontal: 8,
      paddingVertical: 3,
      alignSelf: 'flex-start',
      marginTop: 5,
    },
    distanceText: {
      fontSize: 11,
      fontWeight: '600',
      color: colors.primary,
      fontFamily: 'Inter_600SemiBold',
    },
    openBadge: {
      borderRadius: 20,
      paddingHorizontal: 10,
      paddingVertical: 4,
      alignSelf: 'flex-start',
    },
    openText: {
      fontSize: 11,
      fontWeight: '700',
      fontFamily: 'Inter_700Bold',
    },
    blurb: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: 'Inter_400Regular',
      lineHeight: 21,
      marginBottom: 16,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 18,
    },
    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.primary,
      borderRadius: 22,
      paddingHorizontal: 14,
      paddingVertical: 9,
    },
    primaryBtnText: {
      color: '#fff',
      fontSize: 13,
      fontWeight: '600',
      fontFamily: 'Inter_600SemiBold',
    },
    secondaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: '#f0faf4',
      borderRadius: 22,
      paddingHorizontal: 14,
      paddingVertical: 9,
    },
    secondaryBtnText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '600',
      fontFamily: 'Inter_600SemiBold',
    },
    allergenCard: {
      backgroundColor: colors.background,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    verificationNotice: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 9,
      padding: 12,
      marginBottom: 16,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#f1d39a',
      backgroundColor: '#fff8e8',
    },
    verificationText: {
      flex: 1,
      fontSize: 12,
      lineHeight: 18,
      color: '#7c4a03',
      fontFamily: 'Inter_500Medium',
    },
    allergenTitle: {
      fontSize: 11,
      fontWeight: '700',
      letterSpacing: 0.8,
      color: colors.mutedForeground,
      textTransform: 'uppercase',
      fontFamily: 'Inter_700Bold',
      marginBottom: 12,
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 8,
    },
    sectionLabel: {
      fontSize: 11,
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      fontFamily: 'Inter_700Bold',
    },
    divider: {
      flex: 1,
      height: 1,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    closeBtn: {
      position: 'absolute',
      top: 14,
      right: 16,
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: colors.muted,
      alignItems: 'center',
      justifyContent: 'center',
    },
  });
}
