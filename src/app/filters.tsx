
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';

const COLORS = {
  background: '#FDF9F2',
  card: '#FFFFFF',
  primary: '#426650',
  primaryLight: '#84AA91',
  orange: '#9D4400',
  orangeLight: '#FE8032',
  text: '#1C1C18',
  muted: '#727973',
  surface: '#F2EDE7',
  border: '#E6E2DB',
};

const CITIES = [
  'Nicosia (Lefkosia)',
  'Limassol (Lemesos)',
  'Larnaca',
  'Paphos',
];

const CATEGORIES = [
  { label: 'Mystery Surprise', icon: '✨' },
  { label: 'Bakeries & Sweets', icon: '🥐' },
  { label: 'Tavern & Cooked', icon: '🍲' },
  { label: 'Artisan & Cheeses', icon: '🧀' },
  { label: 'Groceries & Produce', icon: '🥦' },
];

const PICKUP_OPTIONS = [
  { label: 'Urgent', detail: 'Available Now', time: 'Next 90 mins' },
  { label: 'Today Dusk', detail: '', time: '17:00 – 20:00' },
  { label: 'Late Night', detail: 'Popular', time: '20:00 – 22:00' },
  { label: 'Tomorrow Early', detail: '', time: '08:00 – 11:30' },
];

const PRICE_OPTIONS = ['Under €5', '€5 – €10', '€10+'];
const RADIUS_OPTIONS = [1, 3, 5, 10, 20];
const DISCOUNT_OPTIONS = [10, 20, 30, 50, 80];

const DIETARY_OPTIONS = [
  { label: 'Vegetarian Friendly', icon: '🥬' },
  { label: '100% Vegan Only', icon: '🌱' },
  { label: 'Halal Verified Items', icon: '✳️' },
  { label: 'Cash on Collection', icon: '💶' },
];

type ChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
};

function Chip({ label, selected, onPress, compact }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        compact && styles.compactChip,
        selected ? styles.selectedChip : styles.unselectedChip,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          selected ? styles.selectedChipText : styles.unselectedChipText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type SectionProps = {
  title: string;
  icon: string;
  children: React.ReactNode;
};

function Section({ title, icon, children }: SectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionIcon}>{icon}</Text>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function FiltersScreen() {
  const router = useRouter();

  const [city, setCity] = useState(CITIES[0]);
  const [radius, setRadius] = useState(3);
  const [categories, setCategories] = useState<string[]>([
    'Mystery Surprise',
    'Bakeries & Sweets',
  ]);
  const [pickup, setPickup] = useState('Late Night');
  const [price, setPrice] = useState('Under €5');
  const [discount, setDiscount] = useState(20);
  const [dietary, setDietary] = useState<string[]>([
    'Vegetarian Friendly',
    'Cash on Collection',
  ]);
  const [fulfilment, setFulfilment] = useState('Self-Pickup');

  const toggleCategory = (value: string) => {
    setCategories((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  const toggleDietary = (value: string) => {
    setDietary((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  };

  const resetFilters = () => {
    setCity(CITIES[0]);
    setRadius(3);
    setCategories(['Mystery Surprise', 'Bakeries & Sweets']);
    setPickup('Late Night');
    setPrice('Under €5');
    setDiscount(20);
    setDietary(['Vegetarian Friendly', 'Cash on Collection']);
    setFulfilment('Self-Pickup');
  };

  const estimatedCount = Math.max(
    4,
    Math.round(radius * 5.2 * (1 - (discount - 50) * 0.015)),
  );

  const walkingTime =
    radius <= 2
      ? '5–8 min walk'
      : radius <= 5
        ? `~${Math.round(radius * 3.5)} min walk`
        : `~${Math.round(radius * 2.2)} min cycle`;

  const applyFilters = () => {
    Alert.alert(
      'Filters ready',
      `${estimatedCount} estimated surplus bags for ${city}.\n\nYour selected filters are ready. They will be connected to live search results when the Search screen and backend are implemented.`,
      [{ text: 'OK' }],
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backIcon}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Search Filter Drawer</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.eyebrow}>CYPRUS DISCOVERY</Text>
            <Text style={styles.pageTitle}>Filter & Refine</Text>
          </View>
          <View style={styles.titleActions}>
            <Pressable onPress={resetFilters} style={styles.resetButton}>
              <Text style={styles.resetText}>Reset All</Text>
            </Pressable>
            <Pressable onPress={() => router.back()} style={styles.closeButton}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.inventoryTicker}>
          <View style={styles.tickerDot} />
          <Text style={styles.tickerText}>
            <Text style={styles.tickerNumber}>{estimatedCount} Bags</Text>
            {' '}available for purchase in {city.split(' ')[0]}
          </Text>
          <Text style={styles.leafIcon}>🌿</Text>
        </View>

        <Section title="City & Proximity" icon="📍">
          <View style={styles.distanceBadge}>
            <Text style={styles.distanceBadgeText}>Within {radius} km</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cityList}
          >
            {CITIES.map((item) => (
              <Chip
                key={item}
                label={item}
                selected={city === item}
                onPress={() => setCity(item)}
                compact
              />
            ))}
          </ScrollView>

          <View style={styles.radiusHeading}>
            <Text style={styles.mutedText}>Search Radius</Text>
            <Text style={styles.walkText}>🚶 {walkingTime}</Text>
          </View>

          <View style={styles.optionRow}>
            {RADIUS_OPTIONS.map((item) => (
              <Chip
                key={item}
                label={`${item} km`}
                selected={radius === item}
                onPress={() => setRadius(item)}
                compact
              />
            ))}
          </View>
        </Section>

        <Section title="Surplus Category" icon="🏪">
          <Text style={styles.helperText}>Multi-select</Text>
          <View style={styles.chipWrap}>
            {CATEGORIES.map((item) => (
              <Chip
                key={item.label}
                label={`${item.label} ${item.icon}`}
                selected={categories.includes(item.label)}
                onPress={() => toggleCategory(item.label)}
              />
            ))}
          </View>
        </Section>

        <Section title="Pickup Window" icon="◷">
          <View style={styles.twoColumnGrid}>
            {PICKUP_OPTIONS.map((item) => {
              const selected = pickup === item.label;
              return (
                <Pressable
                  key={item.label}
                  onPress={() => setPickup(item.label)}
                  style={[
                    styles.pickupCard,
                    selected && styles.selectedPickupCard,
                  ]}
                >
                  {item.detail ? (
                    <Text
                      style={[
                        styles.pickupDetail,
                        selected && styles.selectedPickupText,
                      ]}
                    >
                      {item.detail}
                    </Text>
                  ) : null}
                  <Text
                    style={[
                      styles.pickupTitle,
                      selected && styles.selectedPickupText,
                    ]}
                  >
                    {item.label}
                  </Text>
                  <Text
                    style={[
                      styles.pickupTime,
                      selected && styles.selectedPickupText,
                    ]}
                  >
                    {item.time}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section title="Budget Range" icon="🏷️">
          <Text style={styles.helperText}>Max price per bag</Text>
          <View style={styles.optionRow}>
            {PRICE_OPTIONS.map((item) => (
              <View key={item} style={styles.priceOption}>
                <Chip
                  label={item}
                  selected={price === item}
                  onPress={() => setPrice(item)}
                  compact
                />
              </View>
            ))}
          </View>

          <View style={styles.discountHeading}>
            <Text style={styles.bodyBold}>Surplus Discount</Text>
            <Text style={styles.discountBadge}>Min {discount}% OFF</Text>
          </View>

          <View style={styles.optionRow}>
            {DISCOUNT_OPTIONS.map((item) => (
              <Chip
                key={item}
                label={`${item}%`}
                selected={discount === item}
                onPress={() => setDiscount(item)}
                compact
              />
            ))}
          </View>

          <View style={styles.infoBox}>
            <Text style={styles.infoIcon}>✓</Text>
            <Text style={styles.infoText}>
              <Text style={styles.bodyBold}>Custom Merchant Discounts: </Text>
              Partner bakeries and stores set individual discount rates per item.
            </Text>
          </View>
        </Section>

        <Section title="Dietary & Store Terms" icon="🌿">
          {DIETARY_OPTIONS.map((item) => {
            const checked = dietary.includes(item.label);
            return (
              <Pressable
                key={item.label}
                onPress={() => toggleDietary(item.label)}
                style={styles.checkRow}
              >
                <View style={styles.checkLabel}>
                  <Text style={styles.dietaryIcon}>{item.icon}</Text>
                  <Text style={styles.bodyText}>{item.label}</Text>
                </View>
                <View style={[styles.checkbox, checked && styles.checkedBox]}>
                  {checked && <Text style={styles.checkmark}>✓</Text>}
                </View>
              </Pressable>
            );
          })}
          <Text style={styles.smallNote}>
            Cash on Collection: Pay when picking up at tavern/bakery.
          </Text>
        </Section>

        <Section title="Fulfilment Type" icon="🚚">
          <View style={styles.fulfilmentRow}>
            {['All', 'Self-Pickup', 'Eco-Courier'].map((item) => (
              <Pressable
                key={item}
                onPress={() => setFulfilment(item)}
                style={[
                  styles.fulfilmentOption,
                  fulfilment === item && styles.selectedFulfilment,
                ]}
              >
                <Text
                  style={[
                    styles.fulfilmentText,
                    fulfilment === item && styles.selectedFulfilmentText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </Section>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      <View style={styles.bottomBar}>
        <Pressable onPress={applyFilters} style={styles.applyButton}>
          <Text style={styles.applyButtonText}>
            🛍  Show {estimatedCount} Surplus Bags
          </Text>
          <Text style={styles.priceRange}>€4.20 – €6.50</Text>
        </Pressable>
        <Text style={styles.impactText}>
          🌿  Average CO₂ savings: ~2.4 kg per bag purchased
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 36,
    height: 42,
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 34,
    color: COLORS.text,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  headerSpacer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 20,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: '#8E4D2A',
  },
  pageTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  titleActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  resetButton: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 18,
  },
  resetText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 21,
    color: COLORS.muted,
    lineHeight: 24,
  },
  inventoryTicker: {
    minHeight: 44,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    elevation: 1,
  },
  tickerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.orange,
    marginRight: 8,
  },
  tickerText: {
    flex: 1,
    fontSize: 11,
    color: COLORS.text,
  },
  tickerNumber: {
    color: COLORS.orange,
    fontWeight: '800',
  },
  leafIcon: {
    fontSize: 17,
  },
  section: {
    backgroundColor: COLORS.card,
    borderRadius: 13,
    padding: 14,
    marginBottom: 14,
    elevation: 1,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 13,
  },
  sectionIcon: {
    fontSize: 17,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    flex: 1,
  },
  distanceBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  distanceBadgeText: {
    fontSize: 10,
    color: COLORS.orange,
    fontWeight: '700',
  },
  cityList: {
    gap: 7,
    paddingBottom: 14,
  },
  chip: {
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 10,
    marginBottom: 2,
  },
  compactChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 18,
  },
  selectedChip: {
    backgroundColor: COLORS.primary,
  },
  unselectedChip: {
    backgroundColor: COLORS.surface,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  selectedChipText: {
    color: '#FFFFFF',
  },
  unselectedChipText: {
    color: COLORS.muted,
  },
  radiusHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  mutedText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  walkText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 11,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  helperText: {
    fontSize: 10,
    color: COLORS.muted,
    marginBottom: 9,
    textAlign: 'right',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pickupCard: {
    width: '48%',
    minHeight: 82,
    flexGrow: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 11,
    padding: 11,
    justifyContent: 'center',
  },
  selectedPickupCard: {
    backgroundColor: COLORS.primary,
  },
  pickupDetail: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.orange,
    marginBottom: 3,
  },
  pickupTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
  },
  pickupTime: {
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 3,
  },
  selectedPickupText: {
    color: '#FFFFFF',
  },
  priceOption: {
    flex: 1,
  },
  discountHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 10,
  },
  bodyBold: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.text,
  },
  discountBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.orange,
    backgroundColor: '#FFDBCA',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  infoBox: {
    backgroundColor: '#F7F3EC',
    borderRadius: 9,
    padding: 10,
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  infoIcon: {
    fontSize: 15,
    color: COLORS.primary,
    fontWeight: '800',
  },
  infoText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  checkRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  dietaryIcon: {
    fontSize: 17,
  },
  bodyText: {
    fontSize: 12,
    color: COLORS.text,
  },
  checkbox: {
    width: 19,
    height: 19,
    borderWidth: 1.5,
    borderColor: '#A8B0A9',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkedBox: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  smallNote: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 4,
  },
  fulfilmentRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 4,
    borderRadius: 22,
  },
  fulfilmentOption: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 18,
    alignItems: 'center',
  },
  selectedFulfilment: {
    backgroundColor: '#FFFFFF',
    elevation: 1,
  },
  fulfilmentText: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '600',
  },
  selectedFulfilmentText: {
    color: COLORS.text,
    fontWeight: '800',
  },
  bottomSpacer: {
    height: 95,
  },
  bottomBar: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  applyButton: {
    minHeight: 48,
    backgroundColor: COLORS.orange,
    borderRadius: 24,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    flex: 1,
  },
  priceRange: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 14,
  },
  impactText: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 9,
    marginTop: 7,
  },
});
