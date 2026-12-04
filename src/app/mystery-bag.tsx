
import { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCart } from '@/context/cart-context';

import MapView, { Marker } from 'react-native-maps';

const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBxZgjwrz0FxknN0gaTBRqH9gC8syEVzlNR2vmMzND0tL2yq49qPIYVlh6pgnyl43E8h-WkARUODwwqH1uZjGvM6uFeTaHxH_v89YSZRPcKRzCGdhtCc9TG6GdyJyv7hL8PWoooB0B7KQQ-2S6B4YL2KTXqLK_mcyXvwoHKCdPg3xq2_3eUSTx52VTHO5-XItlSgHAyL90Bw0WdT8yjwls4XgzlQbiDGJznW1BPDH0';

const PROFILE_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBFM-VdYTgNZd_76BzP0ZwH8qd5PefPkvyGFrJdHcBY6_BDp5kGtHS_Z7ukdBH5M6BIBOK401vJsWh9QiuArQC32h6jbHYoiuGfetiUGX-Gq7zPthD-_WQacjbaOnyz57VqMVKTg5yqVOPaMeSOozclUgEB8pM2lkMTQ3TCPeIKojXGqxesr1wHDArBQ8qp_NFh4BO9upMdPyYq2v_cJKYEGMSStSuWtviPHTsyR3IBNnd0qj0-3flH6Q';

const COURIER_FEE = 2.5;
const MAX_QUANTITY = 3;

export default function MysteryBagScreen() {
    const router = useRouter();

    const { addToCart } = useCart();

    const params = useLocalSearchParams<{
        name?: string;
        address?: string;
        price?: string;
        originalPrice?: string;
        bags?: string;
        distance?: string;
        latitude?: string;
        longitude?: string;
    }>();

    const merchantName = params.name || 'Zorbas Bakeries';
    const merchantAddress =
        params.address || 'Ledras Branch • Old Town Nicosia';
    const unitPrice = Number(params.price) || 4.5;
    const originalPrice = Number(params.originalPrice) || 15;
    const availableBags = Math.max(
        1,
        Math.min(MAX_QUANTITY, Number(params.bags) || 3)
    );
    const distance = params.distance || '0.8 km away';

    const latitude = Number(params.latitude) || 35.1717;
    const longitude = Number(params.longitude) || 33.3619;

    const [quantity, setQuantity] = useState(1);
    const [fulfilment, setFulfilment] = useState<'pickup' | 'delivery'>(
        'pickup'
    );
    const [isFavorite, setIsFavorite] = useState(false);

    const discount = Math.round(
        ((originalPrice - unitPrice) / originalPrice) * 100
    );

    const total = useMemo(
        () =>
        quantity * unitPrice +
        (fulfilment === 'delivery' ? COURIER_FEE : 0),
        [quantity, unitPrice, fulfilment]
    );

    function changeQuantity(amount: number) {
        setQuantity((current) =>
        Math.max(1, Math.min(availableBags, current + amount))
        );
    }

    async function openDirections() {
        const url = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;

        try {
            await Linking.openURL(url);
        } catch {
            Alert.alert('Directions', 'Unable to open the maps application.');
        }
    }

    function handleBuyNow() {
        addToCart({
            id: `${merchantName}-${merchantAddress}`,
            name: 'Daily Bake Surplus Bag',
            merchantName,
            address: merchantAddress,
            price: unitPrice,
            originalPrice,
            quantity,
            availableBags,
            distance,
            latitude,
            longitude,
            fulfilment,
            courierFee: COURIER_FEE,
        });

        router.push('/cart');
    }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeHeader}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityLabel="Go back"
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Mystery Bag Details</Text>

          <Image
            source={{ uri: PROFILE_IMAGE }}
            style={styles.profileImage}
          />
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero image */}
        <View style={styles.hero}>
          <Image
            source={{ uri: HERO_IMAGE }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          <View style={styles.heroShade} />

          <View style={styles.heroTopRow}>
            <View style={styles.stockBadge}>
              <View style={styles.stockDot} />
              <Text style={styles.stockText}>
                Only {availableBags} bags left
              </Text>
            </View>

            <View style={styles.ratingBadge}>
              <Text style={styles.star}>★</Text>
              <Text style={styles.rating}>4.9</Text>
              <Text style={styles.reviewCount}>(184)</Text>
            </View>
          </View>

          <View style={styles.heroBottomRow}>
            <View style={styles.heroTitleContainer}>
              <Text style={styles.rescueLabel}>♻ SURPLUS RESCUE</Text>
              <Text style={styles.heroTitle}>Daily Bake Surplus Bag</Text>
            </View>

            <Pressable
              onPress={() => setIsFavorite(!isFavorite)}
              style={styles.favoriteButton}
              accessibilityLabel="Toggle favourite"
            >
              <Text style={styles.favoriteIcon}>
                {isFavorite ? '♥' : '♡'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.content}>
          {/* Merchant */}
          <View style={styles.card}>
            <View style={styles.merchantRow}>
              <View style={styles.merchantLogo}>
                <Text style={styles.merchantInitial}>Z</Text>
              </View>

              <View style={styles.merchantDetails}>
                <View style={styles.merchantNameRow}>
                  <Text style={styles.merchantName} numberOfLines={1}>
                    {merchantName}
                  </Text>
                  <Text style={styles.verified}>✓</Text>
                </View>

                <Text style={styles.merchantAddress} numberOfLines={1}>
                  {merchantAddress}
                </Text>

                <Text style={styles.distance}>⌖ {distance}</Text>
              </View>

              <Pressable
                style={styles.directionsButton}
                onPress={openDirections}
              >
                <Text style={styles.directionsText}>Directions</Text>
              </Pressable>
            </View>
          </View>

          {/* Price and environmental impact */}
          <View style={styles.card}>
            <View style={styles.priceHeader}>
              <View style={styles.priceLine}>
                <Text style={styles.currentPrice}>
                  €{unitPrice.toFixed(2)}
                </Text>
                <Text style={styles.originalPrice}>
                  €{originalPrice.toFixed(2)}
                </Text>
              </View>

              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>{discount}% OFF</Text>
              </View>
            </View>

            <View style={styles.impactBox}>
              <View style={styles.impactIcon}>
                <Text style={styles.leafIcon}>♧</Text>
              </View>
              <Text style={styles.impactText}>
                <Text style={styles.impactStrong}>Planet Impact: </Text>
                Rescuing this bag saves{' '}
                <Text style={styles.impactStrong}>~2.4 kg of CO₂e</Text> and
                honors local artisanal baking!
              </Text>
            </View>
          </View>

          {/* Mystery bag explanation */}
          <View style={styles.card}>
            <View style={styles.sectionHeadingRow}>
              <Text style={styles.sectionIcon}>ⓘ</Text>
              <Text style={styles.sectionTitle}>What is a Mystery Bag?</Text>
            </View>

            <Text style={styles.description}>
              Every evening, our partner ovens have delicious, top-tier
              artisan goods that simply didn't find a home before closing.
              Contents change daily based on surplus, but you are always
              guaranteed high quality baked goods worth at least{' '}
              <Text style={styles.descriptionStrong}>€15.00 retail value.</Text>
            </Text>

            <Text style={styles.likelyLabel}>LIKELY ITEMS TODAY</Text>

            <View style={styles.itemChips}>
              <Text style={styles.itemChip}>🥖 Sourdough Crust</Text>
              <Text style={styles.itemChip}>🥧 Spanakopita & Tiropita</Text>
              <Text style={styles.itemChip}>🥐 Morning Croissants</Text>
              <Text style={styles.itemChip}>🍪 Tahini Pie (Tahiniopita)</Text>
            </View>

            <View style={styles.allergenRow}>
              <Text style={styles.allergenIcon}>ⓘ</Text>
              <Text style={styles.allergenText}>
                Vegetarian friendly. Contains:{' '}
                <Text style={styles.descriptionStrong}>
                  Gluten, Sesame, Dairy
                </Text>.
              </Text>
            </View>
          </View>

          {/* Fulfilment */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Fulfilment Method</Text>

            <View style={styles.fulfilmentOptions}>
              <Pressable
                onPress={() => setFulfilment('pickup')}
                style={[
                  styles.fulfilmentButton,
                  fulfilment === 'pickup' && styles.selectedFulfilment,
                ]}
              >
                <Text style={styles.fulfilmentIcon}>▣</Text>
                <Text style={styles.fulfilmentText}>Pickup (Free)</Text>
              </Pressable>

              <Pressable
                onPress={() => setFulfilment('delivery')}
                style={[
                  styles.fulfilmentButton,
                  fulfilment === 'delivery' && styles.selectedFulfilment,
                ]}
              >
                <Text style={styles.fulfilmentIcon}>⌁</Text>
                <Text style={styles.fulfilmentText}>
                  Eco-Courier (+€2.50)
                </Text>
              </Pressable>
            </View>

            <View style={styles.pickupBox}>
              <View style={styles.pickupTopRow}>
                <Text style={styles.pickupLabel}>PICKUP WINDOW</Text>
                <Text style={styles.startsBadge}>◷ Starts in 2h 15m</Text>
              </View>

              <Text style={styles.pickupTime}>Today, 19:30 – 21:00</Text>

              <Text style={styles.pickupNote}>
                Please arrive before 21:00 with your digital order token.
              </Text>
            </View>
          </View>

          {/* Store location */}
          <View style={styles.card}>
            <View style={styles.locationHeader}>
              <View style={styles.locationTitleRow}>
                <Text style={styles.locationIcon}>⌖</Text>
                <Text style={styles.sectionTitle}>Store Location</Text>
              </View>
              <Text style={styles.locationSubtitle}>
                Ledras St. Pedestrian Zone
              </Text>
            </View>

            <View style={styles.mapPreview}>
                <MapView
                    style={StyleSheet.absoluteFill}
                    initialRegion={{
                    latitude,
                    longitude,
                    latitudeDelta: 0.008,
                    longitudeDelta: 0.008,
                    }}
                    mapType="standard"
                    userInterfaceStyle="light"
                    showsCompass={false}
                    toolbarEnabled={false}
                >

                    <Marker
                        coordinate={{ latitude, longitude }}
                        title={merchantName}
                        description={merchantAddress}
                    >

                        <View style={styles.mapPin}>
                            <Text style={styles.mapPinText}>Z</Text>
                        </View>
                    </Marker>
                </MapView>

                <View style={styles.mapAddressBadge}>
                    <Text style={styles.mapAddressText}>
                        Ledra 142, Nicosia 1011
                    </Text>
                </View>
            </View>

            <View style={styles.mapFooter}>
              <Text style={styles.parkingText}>
                Parking available at D'Avila Bastion
              </Text>

              <Pressable onPress={openDirections}>
                <Text style={styles.openMapsText}>Open Maps ↗</Text>
              </Pressable>
            </View>
          </View>

          {/* Community testimonial */}
          <View style={styles.communityCard}>
            <View style={styles.communityHeading}>
              <Text style={styles.communityIcon}>✓</Text>
              <Text style={styles.communityTitle}>Community Verified</Text>
            </View>

            <Text style={styles.testimonial}>
              "Saved 2 giant sourdough loaves and 4 warm cheese pies last
              Tuesday! Best bakery deal in Nicosia."
            </Text>

            <Text style={styles.testimonialAuthor}>
              — Elena M., Phaneromeni
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Fixed checkout bar */}
      <SafeAreaView edges={['bottom']} style={styles.bottomSafeArea}>
        <View style={styles.checkoutBar}>
          <View style={styles.quantityControl}>
            <Pressable
              onPress={() => changeQuantity(-1)}
              disabled={quantity <= 1}
              style={styles.quantityButton}
              accessibilityLabel="Decrease quantity"
            >
              <Text style={styles.quantityButtonText}>−</Text>
            </Pressable>

            <Text style={styles.quantityValue}>{quantity}</Text>

            <Pressable
              onPress={() => changeQuantity(1)}
              disabled={quantity >= availableBags}
              style={styles.quantityButton}
              accessibilityLabel="Increase quantity"
            >
              <Text style={styles.quantityButtonText}>+</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={handleBuyNow}
            style={styles.buyButton}
          >
            <Text style={styles.buyButtonText}>
              Buy Now (€{total.toFixed(2)})
            </Text>
            <Text style={styles.buyArrow}>›</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#FDF9F2',
  },
  safeHeader: {
    backgroundColor: '#FDF9F2',
  },
  header: {
    height: 54,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backButton: {
    width: 34,
    height: 42,
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 34,
    lineHeight: 38,
    color: '#292722',
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#292722',
  },
  profileImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6E2DB',
  },
  scrollContent: {
    paddingBottom: 18,
  },
  hero: {
    height: 250,
    marginHorizontal: 12,
    marginTop: 4,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#ECE8E1',
  },
  heroImage: {
  ...StyleSheet.absoluteFill,
  width: undefined,
  height: undefined,
},
  heroShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 16, 10, 0.18)',
  },
  heroTopRow: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stockBadge: {
    backgroundColor: '#FE8032',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9D4400',
  },
  stockText: {
    color: '#632800',
    fontSize: 11,
    fontWeight: '800',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  star: {
    color: '#9D4400',
    fontSize: 14,
  },
  rating: {
    fontSize: 12,
    fontWeight: '700',
    color: '#292722',
  },
  reviewCount: {
    color: '#727973',
    fontSize: 10,
  },
  heroBottomRow: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  heroTitleContainer: {
    flex: 1,
  },
  rescueLabel: {
    color: '#C4ECD0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.94)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  favoriteIcon: {
    fontSize: 23,
    color: '#9D4400',
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 14,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 14,
    gap: 11,
    shadowColor: '#64461E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  merchantLogo: {
    width: 46,
    height: 46,
    borderRadius: 11,
    backgroundColor: '#F2EDE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  merchantInitial: {
    fontSize: 19,
    fontWeight: '700',
    color: '#8E4D2A',
  },
  merchantDetails: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  merchantNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  merchantName: {
    flexShrink: 1,
    fontSize: 13,
    fontWeight: '700',
    color: '#292722',
  },
  verified: {
    color: '#426650',
    fontWeight: '900',
  },
  merchantAddress: {
    fontSize: 10,
    color: '#68645E',
  },
  distance: {
    fontSize: 10,
    color: '#727973',
  },
  directionsButton: {
    backgroundColor: '#F7F3EC',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  directionsText: {
    color: '#426650',
    fontSize: 10,
    fontWeight: '700',
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  currentPrice: {
    color: '#9D4400',
    fontSize: 23,
    fontWeight: '800',
  },
  originalPrice: {
    color: '#8B8983',
    fontSize: 12,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: '#FE8032',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  discountText: {
    color: '#632800',
    fontSize: 10,
    fontWeight: '800',
  },
  impactBox: {
    backgroundColor: 'rgba(196,236,208,0.35)',
    borderRadius: 9,
    padding: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  impactIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#C4ECD0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leafIcon: {
    fontSize: 20,
    color: '#426650',
  },
  impactText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: '#2B4E3A',
  },
  impactStrong: {
    fontWeight: '800',
    color: '#1C1C18',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionIcon: {
    color: '#8E4D2A',
    fontSize: 19,
  },
  sectionTitle: {
    color: '#292722',
    fontSize: 16,
    fontWeight: '800',
  },
  description: {
    color: '#414843',
    fontSize: 12,
    lineHeight: 18,
  },
  descriptionStrong: {
    color: '#292722',
    fontWeight: '800',
  },
  likelyLabel: {
    color: '#727973',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  itemChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  itemChip: {
    overflow: 'hidden',
    backgroundColor: '#F2EDE7',
    borderRadius: 18,
    paddingHorizontal: 9,
    paddingVertical: 7,
    color: '#292722',
    fontSize: 10,
    fontWeight: '600',
  },
  allergenRow: {
    borderTopWidth: 1,
    borderTopColor: '#F2EDE7',
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  allergenIcon: {
    color: '#8E4D2A',
    fontSize: 14,
  },
  allergenText: {
    flex: 1,
    color: '#414843',
    fontSize: 10,
    lineHeight: 15,
  },
  fulfilmentOptions: {
    backgroundColor: '#F2EDE7',
    borderRadius: 25,
    padding: 4,
    flexDirection: 'row',
    gap: 4,
  },
  fulfilmentButton: {
    flex: 1,
    minHeight: 42,
    borderRadius: 22,
    paddingHorizontal: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  selectedFulfilment: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
  fulfilmentIcon: {
    color: '#426650',
    fontSize: 15,
  },
  fulfilmentText: {
    color: '#414843',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  pickupBox: {
    backgroundColor: 'rgba(255,219,202,0.25)',
    borderRadius: 9,
    padding: 10,
    gap: 5,
  },
  pickupTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  pickupLabel: {
    color: '#9D4400',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  startsBadge: {
    color: '#783200',
    backgroundColor: '#FFDBCA',
    borderRadius: 15,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 9,
    fontWeight: '700',
  },
  pickupTime: {
    color: '#292722',
    fontSize: 17,
    fontWeight: '800',
  },
  pickupNote: {
    color: '#68645E',
    fontSize: 10,
    lineHeight: 15,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationIcon: {
    fontSize: 18,
    color: '#426650',
  },
  locationSubtitle: {
    color: '#727973',
    fontSize: 9,
  },
  mapPreview: {
    height: 180,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: '#E6E2DB',
  },
  mapPin: {
    width: 42,
    height: 42,
    borderRadius: 22,
    backgroundColor: '#9D4400',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 5,
  },
  mapPinText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  mapAddressBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  mapAddressText: {
    color: '#292722',
    fontSize: 9,
    fontWeight: '700',
  },
  mapFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  parkingText: {
    flex: 1,
    color: '#68645E',
    fontSize: 9,
  },
  openMapsText: {
    color: '#8E4D2A',
    fontSize: 10,
    fontWeight: '700',
  },
  communityCard: {
    backgroundColor: '#F2EDE7',
    borderRadius: 12,
    padding: 13,
    gap: 7,
  },
  communityHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  communityIcon: {
    color: '#426650',
    fontSize: 17,
    fontWeight: '800',
  },
  communityTitle: {
    color: '#292722',
    fontSize: 11,
    fontWeight: '800',
  },
  testimonial: {
    color: '#414843',
    fontSize: 11,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  testimonialAuthor: {
    color: '#727973',
    fontSize: 9,
  },
  bottomSafeArea: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#64461E',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  checkoutBar: {
    minHeight: 62,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.98)',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2EDE7',
    borderRadius: 24,
    padding: 4,
  },
  quantityButton: {
    width: 31,
    height: 31,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  quantityButtonText: {
    color: '#292722',
    fontSize: 19,
    fontWeight: '600',
  },
  quantityValue: {
    width: 28,
    textAlign: 'center',
    color: '#292722',
    fontSize: 13,
    fontWeight: '700',
  },
  buyButton: {
    flex: 1,
    minHeight: 46,
    borderRadius: 25,
    paddingHorizontal: 17,
    backgroundColor: '#9D4400',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  buyArrow: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 26,
  },
});
