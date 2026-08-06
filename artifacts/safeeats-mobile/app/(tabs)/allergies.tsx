import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useAllergies } from '@/context/AllergiesContext';
import {
  ALLERGEN_DESCRIPTIONS,
  ALLERGEN_KEYS,
  ALLERGEN_LABELS,
  AllergenKey,
} from '@/data/restaurants';

const ALLERGEN_ICONS: Record<AllergenKey, keyof typeof import('@expo/vector-icons').Ionicons.glyphMap> = {
  gluten: 'leaf-outline',
  dairy: 'water-outline',
  nuts: 'ellipse-outline',
  shellfish: 'fish-outline',
  soy: 'nutrition-outline',
  onion: 'layers-outline',
  garlic: 'flower-outline',
};

export default function AllergiesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { myAllergies, toggleAllergy } = useAllergies();

  const topPad = insets.top + (Platform.OS === 'web' ? 67 : 0);
  const s = makeStyles(colors, insets);

  return (
    <ScrollView
      style={s.container}
      contentContainerStyle={[s.content, { paddingTop: topPad + 16 }]}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={s.header}>
        <View style={[s.iconRing, { backgroundColor: '#dff0e5' }]}>
          <Ionicons name="shield-checkmark" size={30} color={colors.primary} />
        </View>
        <Text style={s.title}>My Allergies</Text>
        <Text style={s.subtitle}>
          Select the allergens you need to avoid. Restaurants containing your allergens will be highlighted in orange on the map.
        </Text>
      </View>

      {/* Toggle list */}
      <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {ALLERGEN_KEYS.map((key, idx) => {
          const on = myAllergies.has(key);
          return (
            <View
              key={key}
              style={[s.row, idx < ALLERGEN_KEYS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
            >
              <View
                style={[
                  s.iconWrap,
                  { backgroundColor: on ? '#fff7ed' : colors.muted },
                ]}
              >
                <Ionicons
                  name={on ? 'alert-circle' : ALLERGEN_ICONS[key]}
                  size={20}
                  color={on ? '#f97316' : colors.mutedForeground}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.allergenName, { color: on ? colors.foreground : colors.mutedForeground }]}>
                  {ALLERGEN_LABELS[key]}
                </Text>
                <Text style={[s.allergenDesc, { color: colors.mutedForeground }]}>
                  {ALLERGEN_DESCRIPTIONS[key]}
                </Text>
              </View>
              <Switch
                value={on}
                onValueChange={() => toggleAllergy(key)}
                trackColor={{ false: colors.border, true: '#fdd3aa' }}
                thumbColor={on ? '#f97316' : '#fff'}
                ios_backgroundColor={colors.border}
              />
            </View>
          );
        })}
      </View>

      {/* Info note */}
      {myAllergies.size > 0 ? (
        <View style={[s.note, { backgroundColor: '#f0faf4', borderColor: '#bfe0cb' }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
          <Text style={[s.noteText, { color: '#357a51' }]}>
            {myAllergies.size} allergen{myAllergies.size !== 1 ? 's' : ''} selected.
            Map markers turn orange for restaurants that contain{' '}
            {myAllergies.size > 1 ? 'any of these' : 'this allergen'}.
          </Text>
        </View>
      ) : (
        <View style={[s.note, { backgroundColor: colors.muted, borderColor: colors.border }]}>
          <Ionicons name="information-circle-outline" size={16} color={colors.mutedForeground} />
          <Text style={[s.noteText, { color: colors.mutedForeground }]}>
            No allergens selected. Toggle the ones you need to avoid above.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function makeStyles(
  colors: ReturnType<typeof useColors>,
  insets: ReturnType<typeof import('react-native-safe-area-context').useSafeAreaInsets>,
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    content: {
      padding: 20,
      paddingBottom: insets.bottom + (Platform.OS === 'web' ? 84 : 80),
    },
    header: {
      alignItems: 'center',
      marginBottom: 28,
    },
    iconRing: {
      width: 68,
      height: 68,
      borderRadius: 34,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
    },
    title: {
      fontSize: 26,
      fontWeight: '700',
      color: colors.foreground,
      fontFamily: 'Inter_700Bold',
      marginBottom: 8,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 14,
      color: colors.mutedForeground,
      fontFamily: 'Inter_400Regular',
      textAlign: 'center',
      lineHeight: 21,
      paddingHorizontal: 4,
    },
    card: {
      borderRadius: 18,
      borderWidth: 1,
      overflow: 'hidden',
      marginBottom: 16,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 13,
      gap: 12,
    },
    iconWrap: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
    },
    allergenName: {
      fontSize: 15,
      fontWeight: '600',
      fontFamily: 'Inter_600SemiBold',
    },
    allergenDesc: {
      fontSize: 12,
      fontFamily: 'Inter_400Regular',
      marginTop: 1,
    },
    note: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1,
    },
    noteText: {
      flex: 1,
      fontSize: 13,
      fontFamily: 'Inter_400Regular',
      lineHeight: 19,
    },
  });
}
