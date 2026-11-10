import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Keyboard,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useAllergies } from '@/context/AllergiesContext';
import { useRestaurantArea } from '@/context/RestaurantAreaContext';
import AppIcon from '@/components/AppIcon';
import {
  ALLERGEN_KEYS,
  ALLERGEN_LABELS,
  AllergenKey,
  Restaurant,
} from '@/data/restaurants';
import RestaurantDetailSheet from '@/components/RestaurantDetailSheet';

const RICHMOND_REGION = {
  latitude: 37.5407,
  longitude: -77.436,
  latitudeDelta: 0.12,
  longitudeDelta: 0.09,
};

export default function MapScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { myAllergies, toggleAllergy } = useAllergies();
  const {
    restaurants: areaRestaurants,
    loading: restaurantsLoading,
    error: restaurantsError,
    setCenter: setAreaCenter,
    refresh: refreshRestaurants,
  } = useRestaurantArea();
  const mapRef = useRef<MapView>(null);
  const [selected, setSelected] = useState<Restaurant | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState<{
    message: string;
    showSettingsButton: boolean;
  } | null>(null);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filtered = areaRestaurants.filter((restaurant) => {
    const matchesFilters =
      myAllergies.size === 0 ||
      !restaurant.verified ||
      [...myAllergies].every((filter) => restaurant.allergens[filter]);
    const matchesSearch =
      !normalizedSearch ||
      restaurant.name.toLowerCase().includes(normalizedSearch) ||
      restaurant.address.toLowerCase().includes(normalizedSearch);
    return matchesFilters && matchesSearch;
  });

  const toggleFilter = useCallback((key: AllergenKey) => {
    toggleAllergy(key);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [toggleAllergy]);

  const handleLocateMe = useCallback(async (continueAfterRationale = false) => {
    if (locating) return;
    setLocating(true);
    setLocationFeedback(null);
    try {
      if (Platform.OS === 'web') {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(
            resolve,
            reject,
            { timeout: 8000 },
          );
        });
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(loc);
        setAreaCenter({ latitude: loc.lat, longitude: loc.lng });
        mapRef.current?.animateToRegion(
          { latitude: loc.lat, longitude: loc.lng, latitudeDelta: 0.05, longitudeDelta: 0.04 },
          800,
        );
      } else {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const Location = require('expo-location');
        const currentPermission = await Location.getForegroundPermissionsAsync();
        if (currentPermission.status === 'undetermined' && !continueAfterRationale) {
          Alert.alert(
            'Center the map on you?',
            'SafeEats uses your location to center the map on your current area. You can keep browsing restaurants and filters if you choose not to share it.',
            [
              { text: 'Not now', style: 'cancel' },
              {
                text: 'Continue',
                onPress: () => {
                  void handleLocateMe(true);
                },
              },
            ],
            { cancelable: true },
          );
          return;
        }
        const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationFeedback({
            message: canAskAgain
              ? 'Allow location access to center the map, then tap Locate Me again.'
              : 'Location access is off. Turn it on in device settings, then try again.',
            showSettingsButton: !canAskAgain,
          });
          return;
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        const pos = { lat: loc.coords.latitude, lng: loc.coords.longitude };
        setUserLocation(pos);
        setAreaCenter({ latitude: pos.lat, longitude: pos.lng });
        mapRef.current?.animateToRegion(
          { latitude: pos.lat, longitude: pos.lng, latitudeDelta: 0.05, longitudeDelta: 0.04 },
          800,
        );
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (error) {
      const webPermissionDenied =
        Platform.OS === 'web' &&
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 1;

      setLocationFeedback({
        message: webPermissionDenied
          ? 'Location access is blocked. Allow it in your browser settings, then try again.'
          : 'Couldn’t get your location. Check that location services are on, then try again.',
        showSettingsButton: false,
      });
    } finally {
      setLocating(false);
    }
  }, [locating, setAreaCenter]);

  const openLocationSettings = useCallback(async () => {
    try {
      await Linking.openSettings();
    } catch {
      setLocationFeedback({
        message: 'Open your device settings to enable location, then tap Locate Me again.',
        showSettingsButton: false,
      });
    }
  }, []);

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const tabBarH = Platform.OS === 'web' ? 84 : 50 + insets.bottom;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'web' ? undefined : 'padding'}
      keyboardVerticalOffset={0}
    >
    <View style={{ flex: 1 }}>
      {/* Full-screen map */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={RICHMOND_REGION}
        onRegionChangeComplete={(region) => setAreaCenter(region)}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
      >
        {filtered.map((r) => (
          <Marker
            key={r.id}
            coordinate={{ latitude: r.lat, longitude: r.lng }}
            tracksViewChanges={false}
            onPress={() => {
              setSelected(r);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <RestaurantMarker
              isSelected={selected?.id === r.id}
              hasMyAllergen={[...myAllergies].some((k) => !r.allergens[k])}
              primary={colors.primary}
            />
          </Marker>
        ))}
        {userLocation && (
          <Marker coordinate={{ latitude: userLocation.lat, longitude: userLocation.lng }} anchor={{ x: 0.5, y: 0.5 }}>
            <UserMarker />
          </Marker>
        )}
      </MapView>

      {/* Top header pill */}
      <View
        style={[
          headerStyles.pill,
          { top: topPad + 12, left: 16 },
        ]}
      >
        <Image
          source={require('../../assets/images/logo.png')}
          style={headerStyles.logoImage}
          resizeMode="contain"
          accessibilityLabel="SafeEats logo"
        />
        <Text style={headerStyles.logoText}>SafeEats</Text>
        {(myAllergies.size > 0 || normalizedSearch.length > 0) && (
          <View style={[headerStyles.countBadge, { backgroundColor: colors.primary }]}>
            <Text style={headerStyles.countText}>{filtered.length}</Text>
          </View>
        )}
      </View>

      {/* My Allergies shortcut */}
      <TouchableOpacity
        style={[
          headerStyles.allergiesButton,
          {
            top: topPad + 12,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        onPress={() => router.navigate('/allergies')}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={
          myAllergies.size > 0
            ? `My Allergies, ${myAllergies.size} selected`
            : 'My Allergies'
        }
        testID="map-my-allergies"
      >
        <AppIcon name="shield" size={18} color={colors.primary} />
        <Text style={[headerStyles.allergiesText, { color: colors.foreground }]}>
          My Allergies
        </Text>
        {myAllergies.size > 0 && (
          <View style={[headerStyles.allergiesBadge, { backgroundColor: colors.primary }]}>
            <Text style={headerStyles.countText}>{myAllergies.size}</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Restaurant search */}
      <View
        style={[
          searchStyles.container,
          {
            top: topPad + 62,
            left: 16,
            right: 16,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <AppIcon name="search" size={19} color={colors.mutedForeground} />
        <TextInput
          style={[searchStyles.input, { color: colors.foreground }]}
          placeholder="Search restaurants or addresses"
          placeholderTextColor={colors.mutedForeground}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={() => Keyboard.dismiss()}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel="Search restaurants"
          testID="map-search-input"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Clear restaurant search"
            testID="clear-map-search"
          >
            <AppIcon name="clear" size={19} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

      <Text
        style={[
          mapAttributionStyles.label,
          {
            top: topPad + 116,
            left: 20,
            backgroundColor: colors.card,
            color: colors.mutedForeground,
            borderColor: colors.border,
          },
        ]}
      >
        © OpenStreetMap contributors
      </Text>

      {locationFeedback && (
        <View
          accessibilityLiveRegion="polite"
          style={[
            feedbackStyles.container,
            {
              top: topPad + 142,
              left: 16,
              right: 16,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Text
            accessibilityRole="alert"
            style={[feedbackStyles.message, { color: colors.foreground }]}
          >
            {locationFeedback.message}
          </Text>
          {locationFeedback.showSettingsButton && Platform.OS !== 'web' && (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Open device settings"
              onPress={openLocationSettings}
              style={feedbackStyles.settingsButton}
              testID="open-location-settings"
            >
              <Text style={[feedbackStyles.settingsText, { color: colors.primary }]}>
                Open Settings
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {restaurantsLoading ? (
        <View
          style={[
            areaStatusStyles.pill,
            {
              bottom: tabBarH + 76,
              left: 16,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={[areaStatusStyles.text, { color: colors.foreground }]}>
            Finding nearby places
          </Text>
        </View>
      ) : restaurantsError ? (
        <TouchableOpacity
          style={[
            areaStatusStyles.pill,
            {
              bottom: tabBarH + 76,
              left: 16,
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
          onPress={refreshRestaurants}
          accessibilityRole="button"
          accessibilityLabel="Retry nearby restaurant search"
          testID="retry-nearby-restaurants"
        >
          <AppIcon name="refresh" size={15} color={colors.primary} />
          <Text style={[areaStatusStyles.text, { color: colors.foreground }]}>
            Nearby search failed · Retry
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* Locate Me FAB */}
      <TouchableOpacity
        style={[
          fabStyles.fab,
          {
            bottom: tabBarH + 76,
            right: 16,
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
        onPress={() => {
          void handleLocateMe();
        }}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel={locating ? 'Finding your location' : 'Locate me'}
        accessibilityHint="Centers the map on your current location"
        accessibilityState={{ busy: locating }}
        testID="locate-me"
      >
        {locating ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <AppIcon name="locate" size={20} color={colors.primary} />
        )}
        <Text style={[fabStyles.label, { color: colors.primary }]}>Locate Me</Text>
      </TouchableOpacity>

      {/* Filter chips */}
      <View style={{ position: 'absolute', bottom: tabBarH + 10, left: 0, right: 0 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        >
          {ALLERGEN_KEYS.map((k) => {
            const active = myAllergies.has(k);
            return (
              <TouchableOpacity
                key={k}
                onPress={() => toggleFilter(k)}
                style={[
                  chipStyles.chip,
                  active && { backgroundColor: colors.primary, borderColor: colors.primary },
                ]}
                activeOpacity={0.8}
              >
                <Text style={[chipStyles.chipText, active && { color: '#fff' }]}>
                  {ALLERGEN_LABELS[k]}-free
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Detail sheet */}
      <RestaurantDetailSheet
        restaurant={selected}
        onClose={() => setSelected(null)}
        myAllergies={myAllergies}
        userLocation={userLocation}
      />
    </View>
    </KeyboardAvoidingView>
  );
}

function RestaurantMarker({
  isSelected,
  hasMyAllergen,
  primary,
}: {
  isSelected: boolean;
  hasMyAllergen: boolean;
  primary: string;
}) {
  const size = isSelected ? 42 : 34;
  const bg = hasMyAllergen ? '#f97316' : primary;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bg,
        borderWidth: 2.5,
        borderColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.25,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 5,
      }}
    >
      <AppIcon name="restaurant" size={size * 0.43} color="#fff" strokeWidth={2.2} />
    </View>
  );
}

function UserMarker() {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#ef4444',
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 5,
      }}
    />
  );
}

const headerStyles = StyleSheet.create({
  pill: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.93)',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  logoImage: {
    width: 28,
    height: 24,
  },
  logoText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#252d38',
    fontFamily: 'Inter_700Bold',
  },
  countBadge: {
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  countText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  allergiesButton: {
    position: 'absolute',
    right: 16,
    zIndex: 5,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  allergiesText: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
  allergiesBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const searchStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 5,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  input: {
    flex: 1,
    height: '100%',
    paddingVertical: 0,
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
});

const fabStyles = StyleSheet.create({
  fab: {
    position: 'absolute',
    minWidth: 122,
    height: 48,
    flexDirection: 'row',
    gap: 8,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});

const feedbackStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 2,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    gap: 8,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_500Medium',
  },
  settingsButton: {
    alignSelf: 'flex-start',
    minHeight: 36,
    justifyContent: 'center',
  },
  settingsText: {
    fontSize: 14,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
});

const mapAttributionStyles = StyleSheet.create({
  label: {
    position: 'absolute',
    zIndex: 4,
    overflow: 'hidden',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderRadius: 8,
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
  },
});

const areaStatusStyles = StyleSheet.create({
  pill: {
    position: 'absolute',
    zIndex: 5,
    maxWidth: '62%',
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  text: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '600',
    fontFamily: 'Inter_600SemiBold',
  },
});

const chipStyles = StyleSheet.create({
  chip: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(74,153,104,0.4)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4a9968',
    fontFamily: 'Inter_600SemiBold',
  },
});
