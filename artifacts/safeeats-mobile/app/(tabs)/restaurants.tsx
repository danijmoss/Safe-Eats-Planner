import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useAllergies } from '@/context/AllergiesContext';
import {
  ALLERGEN_KEYS,
  ALLERGEN_LABELS,
  AllergenKey,
  RESTAURANTS,
  Restaurant,
  getIsOpenNow,
} from '@/data/restaurants';
import RestaurantDetailSheet from '@/components/RestaurantDetailSheet';

export default function RestaurantsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myAllergies } = useAllergies();
  const [query, setQuery] = useState('');
  const [activeFilters, setActiveFilters] = useState<Set<AllergenKey>>(new Set());
  const [selected, setSelected] = useState<Restaurant | null>(null);

  const filtered = useMemo(() => {
    return RESTAURANTS.filter((r) => {
      const matchQ =
        !query ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.address.toLowerCase().includes(query.toLowerCase());
      const matchF =
        activeFilters.size === 0 || [...activeFilters].every((f) => r.allergens[f]);
      return matchQ && matchF;
    });
  }, [query, activeFilters]);

  const toggleFilter = (key: AllergenKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const s = makeStyles(colors, insets);

  return (
    <View style={[s.container]}>
      <View style={{ paddingTop: topPad }}>
        {/* Screen title */}
        <View style={s.titleRow}>
          <Text style={s.title}>Restaurants</Text>
          <Text style={s.subtitle}>{filtered.length} found in Richmond, VA</Text>
        </View>

        {/* Search */}
        <View style={s.searchBox}>
          <Ionicons name="search" size={16} color={colors.mutedForeground} />
          <TextInput
            style={s.searchInput}
            placeholder="Search by name or address…"
            placeholderTextColor={colors.mutedForeground}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter chips */}
        <FlatList
          horizontal
          data={ALLERGEN_KEYS}
          keyExtractor={(k) => k}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.filterRow}
          renderItem={({ item: k }) => {
            const active = activeFilters.has(k);
            return (
              <TouchableOpacity
                style={[s.chip, active && s.chipActive]}
                onPress={() => toggleFilter(k)}
                activeOpacity={0.7}
              >
                <Text style={[s.chipText, active && s.chipTextActive]}>
                  {ALLERGEN_LABELS[k]}-free
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Restaurant list */}
      <FlatList
        data={filtered}
        keyExtractor={(r) => r.id}
        scrollEnabled={filtered.length > 0}
        contentContainerStyle={s.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="restaurant-outline" size={44} color={colors.border} />
            <Text style={s.emptyTitle}>No restaurants found</Text>
            <Text style={s.emptyText}>Try adjusting your search or filters</Text>
          </View>
        }
        renderItem={({ item: r }) => (
          <RestaurantCard
            restaurant={r}
            myAllergies={myAllergies}
            colors={colors}
            onPress={() => setSelected(r)}
          />
        )}
      />

      <RestaurantDetailSheet
        restaurant={selected}
        onClose={() => setSelected(null)}
        myAllergies={myAllergies}
      />
    </View>
  );
}

function RestaurantCard({
  restaurant: r,
  myAllergies,
  colors,
  onPress,
}: {
  restaurant: Restaurant;
  myAllergies: Set<AllergenKey>;
  colors: ReturnType<typeof useColors>;
  onPress: () => void;
}) {
  const safeAllergens = ALLERGEN_KEYS.filter((k) => r.allergens[k]);
  const myUnsafe = ALLERGEN_KEYS.filter((k) => myAllergies.has(k) && !r.allergens[k]);
  const isOpen = getIsOpenNow(r.hours);

  return (
    <TouchableOpacity
      style={[cardStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      {r.imageUrl && (
        <Image source={{ uri: r.imageUrl }} style={cardStyles.photo} contentFit="cover" transition={200} />
      )}
      <View style={cardStyles.body}>
        <View style={cardStyles.nameRow}>
          <Text style={[cardStyles.name, { color: colors.foreground }]} numberOfLines={1}>
            {r.name}
          </Text>
          {isOpen !== null && (
            <View
              style={[
                cardStyles.openBadge,
                { backgroundColor: isOpen ? '#dcfce7' : '#fee2e2' },
              ]}
            >
              <Text style={{ fontSize: 10, fontWeight: '700', color: isOpen ? '#15803d' : '#dc2626', fontFamily: 'Inter_700Bold' }}>
                {isOpen ? 'Open' : 'Closed'}
              </Text>
            </View>
          )}
        </View>
        <Text style={[cardStyles.address, { color: colors.mutedForeground }]} numberOfLines={1}>
          {r.address}
        </Text>

        {myUnsafe.length > 0 && (
          <View style={cardStyles.warningRow}>
            <Ionicons name="warning-outline" size={13} color="#f97316" />
            <Text style={cardStyles.warningText}>
              Contains: {myUnsafe.map((k) => ALLERGEN_LABELS[k]).join(', ')}
            </Text>
          </View>
        )}

        {safeAllergens.length > 0 && (
          <View style={cardStyles.badgeRow}>
            {safeAllergens.slice(0, 5).map((k) => (
              <View key={k} style={cardStyles.greenBadge}>
                <Text style={cardStyles.greenBadgeText}>{ALLERGEN_LABELS[k]}-free</Text>
              </View>
            ))}
            {safeAllergens.length > 5 && (
              <View style={[cardStyles.greenBadge, { opacity: 0.6 }]}>
                <Text style={cardStyles.greenBadgeText}>+{safeAllergens.length - 5}</Text>
              </View>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  photo: {
    width: '100%',
    height: 130,
  },
  body: {
    padding: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 3,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
    flex: 1,
  },
  openBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  address: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginBottom: 6,
  },
  warningRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff7ed',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: 8,
  },
  warningText: {
    fontSize: 11,
    color: '#c2410c',
    fontFamily: 'Inter_600SemiBold',
    fontWeight: '600',
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
  },
  greenBadge: {
    backgroundColor: '#dff0e5',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  greenBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#357a51',
    fontFamily: 'Inter_600SemiBold',
  },
});

function makeStyles(colors: ReturnType<typeof useColors>, insets: ReturnType<typeof import('react-native-safe-area-context').useSafeAreaInsets>) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    titleRow: {
      paddingHorizontal: 20,
      paddingTop: 14,
      paddingBottom: 8,
    },
    title: {
      fontSize: 26,
      fontWeight: '700',
      color: colors.foreground,
      fontFamily: 'Inter_700Bold',
    },
    subtitle: {
      fontSize: 13,
      color: colors.mutedForeground,
      fontFamily: 'Inter_400Regular',
      marginTop: 2,
    },
    searchBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginHorizontal: 16,
      marginBottom: 4,
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: colors.border,
    },
    searchInput: {
      flex: 1,
      fontSize: 15,
      color: colors.foreground,
      fontFamily: 'Inter_400Regular',
    },
    filterRow: {
      paddingHorizontal: 16,
      paddingVertical: 10,
      gap: 7,
    },
    chip: {
      backgroundColor: colors.card,
      borderRadius: 22,
      paddingHorizontal: 13,
      paddingVertical: 7,
      borderWidth: 1.5,
      borderColor: colors.border,
    },
    chipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    chipText: {
      fontSize: 12,
      fontWeight: '600',
      color: colors.mutedForeground,
      fontFamily: 'Inter_600SemiBold',
    },
    chipTextActive: {
      color: '#fff',
    },
    listContent: {
      paddingHorizontal: 16,
      paddingBottom: insets.bottom + (Platform.OS === 'web' ? 84 : 80),
      paddingTop: 4,
    },
    empty: {
      alignItems: 'center',
      paddingTop: 60,
      gap: 8,
    },
    emptyTitle: {
      fontSize: 17,
      fontWeight: '600',
      color: colors.foreground,
      fontFamily: 'Inter_600SemiBold',
    },
    emptyText: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: 'Inter_400Regular',
    },
  });
}
