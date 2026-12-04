
import { useEffect, useRef, useState } from 'react';
import {
ActivityIndicator,
Alert,
Image,
PanResponder,
Platform,
Pressable,
ScrollView,
StyleSheet,
Text,
TextInput,
View,
} from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

type SurplusBag = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  price: string;
  originalPrice: string;
  bags: number;
  distance: string;
  discount: string;
  color: string;
};

const INITIAL_REGION: Region = {
  latitude: 35.1709,
  longitude: 33.3612,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

// Sample coordinates and listings for the first prototype.
// These are not live merchant listings.
const SAMPLE_BAGS: SurplusBag[] = [
  {
    id: '1',
    name: 'Zorbas Bakeries',
    address: 'Ledras Old Town',
    latitude: 35.1717,
    longitude: 33.3619,
    price: '4.50',
    originalPrice: '15.00',
    bags: 3,
    distance: '0.4 km',
    discount: '-70%',
    color: '#A64B00',
  },
  {
    id: '2',
    name: 'Local Bakery',
    address: 'Ledra Street',
    latitude: 35.1727,
    longitude: 33.3558,
    price: '4.20',
    originalPrice: '14.00',
    bags: 1,
    distance: '0.6 km',
    discount: '-70%',
    color: '#F07835',
  },
  {
    id: '3',
    name: 'Eleftheria Café',
    address: 'Eleftheria Square',
    latitude: 35.1711,
    longitude: 33.3655,
    price: '5.50',
    originalPrice: '12.00',
    bags: 2,
    distance: '0.8 km',
    discount: '-54%',
    color: '#99512C',
  },
  {
    id: '4',
    name: 'Green Basket',
    address: 'Makariou Avenue',
    latitude: 35.1688,
    longitude: 33.3681,
    price: '5.40',
    originalPrice: '18.00',
    bags: 4,
    distance: '1.1 km',
    discount: '-70%',
    color: '#456D59',
  },
];

export default function NearbySurplusMapScreen() {
    const router = useRouter();
    const mapRef = useRef<MapView | null>(null);

    const [region, setRegion] = useState(INITIAL_REGION);

    const [selectedBag, setSelectedBag] = useState<SurplusBag>(
        SAMPLE_BAGS[0]
    );

    const [userLocation, setUserLocation] = useState<{
        latitude: number;
        longitude: number;
    } | null>(null);

    const [locationLoading, setLocationLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeFilter, setActiveFilter] = useState('Open Now');
    const [mapMode, setMapMode] = useState<'Map' | 'List'>('Map');
    const [favorite, setFavorite] = useState(false);

    const [cardState, setCardState] = useState<
        'expanded' | 'collapsed' | 'hidden'
    >('expanded');

    const cardPanResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gesture) =>
            Math.abs(gesture.dy) > 8 &&
            Math.abs(gesture.dy) > Math.abs(gesture.dx),

            onPanResponderRelease: (_, gesture) => {
            if (gesture.dy < -35) {
                setCardState('expanded');
            } else if (gesture.dy > 35) {
                setCardState((current) =>
                current === 'expanded' ? 'collapsed' : 'hidden'
                );
            } else if (Math.abs(gesture.dy) < 10) {
                setCardState((current) =>
                current === 'expanded' ? 'collapsed' : 'expanded'
                );
            }
            },
        })
    ).current;

  useEffect(() => {
    let mounted = true;

    async function getUserLocation() {
      try {
        const permission =
          await Location.requestForegroundPermissionsAsync();

        if (permission.status !== 'granted') {
          return;
        }

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (!mounted) return;

        const coordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setUserLocation(coordinates);

        // const userRegion = {
        //   ...coordinates,
        //   latitudeDelta: 0.012,
        //   longitudeDelta: 0.012,
        // };

        // setRegion(userRegion);
        // mapRef.current?.animateToRegion(userRegion, 700);

        setUserLocation(coordinates);

      } catch {
        // Keep the initial Nicosia map if location is unavailable.
      } finally {
        if (mounted) setLocationLoading(false);
      }
    }

    getUserLocation();

    return () => {
      mounted = false;
    };
  }, []);

  function zoomMap(direction: 'in' | 'out') {
    const factor = direction === 'in' ? 0.5 : 2;

    const nextRegion = {
      ...region,
      latitudeDelta: Math.max(
        0.002,
        Math.min(0.08, region.latitudeDelta * factor)
      ),
      longitudeDelta: Math.max(
        0.002,
        Math.min(0.08, region.longitudeDelta * factor)
      ),
    };

    mapRef.current?.animateToRegion(nextRegion, 300);
    setRegion(nextRegion);
  }

  function recenterMap() {
    const coordinates = userLocation ?? {
      latitude: INITIAL_REGION.latitude,
      longitude: INITIAL_REGION.longitude,
    };

    const nextRegion = {
      ...coordinates,
      latitudeDelta: 0.012,
      longitudeDelta: 0.012,
    };

    mapRef.current?.animateToRegion(nextRegion, 500);
    setRegion(nextRegion);
  }

  function selectFilter(filter: string) {
    setActiveFilter(filter);
  }

  const filters = [
    'Open Now',
    'Mystery Bags',
    'Under €5',
    'Bakeries',
    'Vegetarian',
  ];

  const visibleBags = SAMPLE_BAGS.filter((bag) => {
    const matchesSearch =
      bag.name.toLowerCase().includes(search.toLowerCase()) ||
      bag.address.toLowerCase().includes(search.toLowerCase());

    const matchesPrice =
      activeFilter !== 'Under €5' || Number(bag.price) < 5;

    const matchesBakery =
      activeFilter !== 'Bakeries' ||
      bag.name.toLowerCase().includes('bakery') ||
      bag.name.toLowerCase().includes('zorbas');

    return matchesSearch && matchesPrice && matchesBakery;
  });

  if (Platform.OS === 'web') {
    return (
      <SafeAreaView style={styles.webFallback}>
        <Text style={styles.webTitle}>CheapBytes Nearby Map</Text>
        <Text style={styles.webText}>
          Open this screen in Expo Go on your iPhone to use the real Apple Map.
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={undefined}
        userInterfaceStyle="light"
        initialRegion={INITIAL_REGION}
        onRegionChangeComplete={setRegion}
        showsUserLocation={!!userLocation}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
        mapType="standard"
      >
        {visibleBags.map((bag) => (
          <Marker
            key={bag.id}
            zIndex={selectedBag.id === bag.id ? 10 : 1}
            coordinate={{
              latitude: bag.latitude,
              longitude: bag.longitude,
            }}
            onPress={() => {
              setSelectedBag(bag);
              setFavorite(false);
              setCardState('expanded');
            }}
            tracksViewChanges
          >
            <View style={styles.markerContainer}>
              <View
                style={[
                  styles.markerBubble,
                  { backgroundColor: bag.color },
                  selectedBag.id === bag.id && styles.selectedMarker,
                ]}
              >
                <Text style={styles.markerText}>
                  €{bag.price} · {bag.bags}
                </Text>
              </View>
              <View style={[styles.markerPointer, { borderTopColor: bag.color },]} />
              <View style={styles.markerDot} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Search and map/list controls */}
      <SafeAreaView style={styles.topOverlay} edges={['top']}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Text style={styles.searchIcon}>⌕</Text>
            <TextInput
              style={styles.searchInput}
              value={search}
              onChangeText={setSearch}
              placeholder="Ledras & Eleftheria, Nicosia"
              placeholderTextColor="#77736D"
              returnKeyType="search"
            />
            <Pressable onPress={recenterMap} style={styles.directionButton}>
              <Text style={styles.directionText}>➤</Text>
            </Pressable>
          </View>

          <View style={styles.modeSwitch}>
            <Pressable
              onPress={() => setMapMode('Map')}
              style={[
                styles.modeButton,
                mapMode === 'Map' && styles.activeMode,
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  mapMode === 'Map' && styles.activeModeText,
                ]}
              >
                ▦ Map
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                setMapMode('List');
                Alert.alert(
                  'List view',
                  'The listing view will be connected when we build the search results screen.'
                );
              }}
              style={[
                styles.modeButton,
                mapMode === 'List' && styles.activeMode,
              ]}
            >
              <Text
                style={[
                  styles.modeText,
                  mapMode === 'List' && styles.activeModeText,
                ]}
              >
                ☷ List
              </Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {filters.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => selectFilter(filter)}
              style={[
                styles.filterChip,
                activeFilter === filter && styles.activeFilterChip,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter && styles.activeFilterText,
                ]}
              >
                {filter === 'Open Now' ? '⚡ ' : ''}
                {filter === 'Mystery Bags' ? '▣ ' : ''}
                {filter === 'Under €5' ? '€ ' : ''}
                {filter === 'Bakeries' ? '🥐 ' : ''}
                {filter === 'Vegetarian' ? '🌿 ' : ''}
                {filter}
              </Text>
            </Pressable>
          ))}

          <Pressable
            onPress={() => router.push('/filters')}
            style={styles.filterChip}
          >
            <Text style={styles.filterText}>⚙ Filters</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      {/* Map controls */}
      <View style={styles.mapControls}>
        <View style={styles.radiusBadge}>
          <Text style={styles.radiusText}>◎ 3 km</Text>
        </View>

        <View style={styles.zoomGroup}>
          <Pressable
            onPress={() => zoomMap('in')}
            style={styles.zoomButton}
          >
            <Text style={styles.zoomText}>＋</Text>
          </Pressable>
          <View style={styles.controlDivider} />
          <Pressable
            onPress={() => zoomMap('out')}
            style={styles.zoomButton}
          >
            <Text style={styles.zoomText}>−</Text>
          </Pressable>
        </View>

        <Pressable onPress={recenterMap} style={styles.locationButton}>
          {locationLoading ? (
            <ActivityIndicator size="small" color="#315B49" />
          ) : (
            <Text style={styles.locationIcon}>◎</Text>
          )}
        </Pressable>
      </View>

      {/* Selected surplus bag */}
      <View style={styles.bottomContent}>
        <View style={styles.bagCard}>
            <View style={styles.cardHandleArea}
                {...cardPanResponder.panHandlers}
            ></View>
 
          <View style={styles.cardHandle} />

          <View style={styles.bagHeader}>
            <View style={styles.bagImage}>
                <Image
                    source={require('../../assets/images/croissant-bag.png')}
                    style={styles.bagPhoto}
                    resizeMode="cover"
                />
              <Text style={styles.discountBadge}>
                {selectedBag.discount}
              </Text>
            </View>

            <View style={styles.bagInfo}>
              <Text style={styles.merchantName}>
                {selectedBag.name} ✓
              </Text>
              <Text style={styles.merchantAddress}>
                {selectedBag.address} · {selectedBag.distance}
              </Text>

              <View style={styles.priceRow}>
                <Text style={styles.price}>€{selectedBag.price}</Text>
                <Text style={styles.originalPrice}>
                  €{selectedBag.originalPrice}
                </Text>
              </View>
            </View>

            <View style={styles.bagsLeft}>
              <Text style={styles.bagsLeftText}>
                {selectedBag.bags} bags left
              </Text>
            </View>
          </View>

          {
            cardState === 'expanded' && (
                <>
                    <View style={styles.pickupBox}>
                        <Text style={styles.pickupLabel}>◷ PICKUP WINDOW</Text>
                        <View style={styles.pickupDetails}>
                        <Text style={styles.pickupTime}>
                            Today 19:30 – 21:00
                        </Text>
                        <Text style={styles.pickupAvailability}>
                            Starts in 1h 45m
                        </Text>
                        </View>
                    </View>
                </>
            )
          }

          <View style={styles.deliveryRow}>
            <Text style={styles.deliveryText}>● Self Pickup</Text>
            <Text style={styles.deliveryText}>FREE</Text>
            <Text style={styles.deliveryText}>○ Eco-Courier</Text>
            <Text style={styles.deliveryCost}>€2.20</Text>
          </View>

          <View style={styles.actionRow}>
            <Pressable
              style={styles.smallAction}
              onPress={() =>
                Alert.alert('Directions', 'Directions will be added next.')
              }
            >
              <Text style={styles.smallActionText}>◇</Text>
            </Pressable>

            <Pressable
              style={styles.smallAction}
              onPress={() => setFavorite(!favorite)}
            >
              <Text style={styles.smallActionText}>
                {favorite ? '♥' : '♡'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.buyButton}
              onPress={() =>
                router.push({
                  pathname: '/mystery-bag',
                  params: {
                    name: selectedBag.name,
                    address: selectedBag.address,
                    price: selectedBag.price,
                    originalPrice: selectedBag.originalPrice,
                    bags: String(selectedBag.bags),
                    distance: selectedBag.distance,
                    latitude: String(selectedBag.latitude),
                    longitude: String(selectedBag.longitude),
                  },
                })
              }
            >
              <Text style={styles.buyButtonText}>
                Buy Now · €{selectedBag.price}
              </Text>
            </Pressable>
          </View>
        </View>

        {cardState !== 'hidden' && (
            <View style={styles.bagCard}>
                {/* Your complete merchant card content */}
            </View>
            )}

            {cardState === 'hidden' && (
            <Pressable
                style={styles.reopenCardButton}
                onPress={() => setCardState('expanded')}
            >
                <Text style={styles.reopenCardText}>
                ↑ Show selected surplus bag · €{selectedBag.price}
                </Text>
            </Pressable>
        )}

        <View style={styles.districtRow}>
          <View>
            <Text style={styles.districtHeading}>EXPLORE OTHER DISTRICTS</Text>
            <Text style={styles.districtNames}>
              Nicosia     Limassol     Larnaca
            </Text>
          </View>
          <Text style={styles.bagCount}>
            {visibleBags.length + 24} Bags in Cyprus
          </Text>
        </View>

        {/* Prototype bottom navigation */}
        <View style={styles.bottomNav}>
          <Pressable
            style={styles.navItem}
            onPress={() => router.replace('/(tabs)/explore')}
          >
            <Text style={styles.navIcon}>▦</Text>
            <Text style={styles.navLabel}>Explore</Text>
          </Pressable>
          <Pressable
            style={styles.navItem}
            onPress={() => router.push('/filters')}
          >
            <Text style={styles.navIcon}>⌕</Text>
            <Text style={styles.navLabel}>Search</Text>
          </Pressable>
          <Pressable
            style={styles.navItem}
            onPress={() => Alert.alert('Cart', 'Cart screen coming later.')}
          >
            <Text style={styles.navIcon}>♧</Text>
            <Text style={styles.navLabel}>Cart</Text>
          </Pressable>
          <Pressable
            style={styles.navItem}
            onPress={() => Alert.alert('Alerts', 'Alerts coming later.')}
          >
            <Text style={styles.navIcon}>♧</Text>
            <Text style={styles.navLabel}>Alerts</Text>
          </Pressable>
          <Pressable
            style={styles.navItem}
            onPress={() => Alert.alert('Profile', 'Profile coming later.')}
          >
            <Text style={styles.navIcon}>♙</Text>
            <Text style={styles.navLabel}>Profile</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F1E9',
  },
  webFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#F5F1E9',
  },
  webTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#24231F',
    marginBottom: 12,
  },
  webText: {
    textAlign: 'center',
    color: '#68645E',
    lineHeight: 22,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 5,
    gap: 8,
  },
  searchBox: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    elevation: 3,
  },
  searchIcon: {
    fontSize: 25,
    color: '#80512F',
    marginRight: 7,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#292722',
    paddingVertical: 0,
  },
  directionButton: {
    backgroundColor: '#F5F1E9',
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionText: {
    fontSize: 18,
    color: '#456D59',
  },
  modeSwitch: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    padding: 4,
    borderRadius: 24,
    elevation: 3,
  },
  modeButton: {
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 20,
  },
  activeMode: {
    backgroundColor: '#456D59',
  },
  modeText: {
    fontSize: 11,
    color: '#68645E',
    fontWeight: '600',
  },
  activeModeText: {
    color: '#FFFFFF',
  },
  filterRow: {
    paddingHorizontal: 9,
    paddingTop: 9,
    paddingBottom: 8,
    gap: 7,
  },
  filterChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    paddingHorizontal: 13,
    paddingVertical: 11,
    elevation: 2,
  },
  activeFilterChip: {
    backgroundColor: '#456D59',
  },
  filterText: {
    color: '#292722',
    fontSize: 11,
    fontWeight: '700',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  mapControls: {
    position: 'absolute',
    right: 12,
    top: '25%',
    alignItems: 'center',
    gap: 9,
  },
  radiusBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    elevation: 3,
  },
  radiusText: {
    fontSize: 12,
    color: '#80512F',
    fontWeight: '700',
  },
  zoomGroup: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    overflow: 'hidden',
    elevation: 3,
  },
  zoomButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomText: {
    fontSize: 25,
    color: '#25231F',
    fontWeight: '500',
  },
  controlDivider: {
    height: 1,
    backgroundColor: '#E8E4DC',
  },
  locationButton: {
    backgroundColor: '#FFFFFF',
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  locationIcon: {
    fontSize: 25,
    color: '#315B49',
  },
  bottomContent: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 10,
    paddingBottom: 5,
  },
  bagCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 11,
    elevation: 7,
  },
  cardHandle: {
    width: 38,
    height: 4,
    borderRadius: 3,
    backgroundColor: '#DFDDD8',
    alignSelf: 'center',
    marginBottom: 10,
  },
  bagHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  bagImage: {
    width: 68,
    height: 68,
    borderRadius: 10,
    backgroundColor: '#E9D8C1',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bagPhoto: {
  width: '100%',
  height: '100%',
  borderRadius: 10,
},
  bagImageEmoji: {
    fontSize: 32,
  },
  discountBadge: {
    position: 'absolute',
    top: 3,
    left: 3,
    color: '#FFFFFF',
    backgroundColor: '#A64B00',
    fontSize: 9,
    fontWeight: '800',
    paddingHorizontal: 5,
    paddingVertical: 3,
    borderRadius: 5,
  },
  bagInfo: {
    flex: 1,
    gap: 3,
  },
  merchantName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#24231F',
  },
  merchantAddress: {
    fontSize: 10,
    color: '#77736D',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 2,
  },
  price: {
    fontSize: 17,
    color: '#A64B00',
    fontWeight: '800',
  },
  originalPrice: {
    color: '#99948B',
    fontSize: 10,
    textDecorationLine: 'line-through',
  },
  bagsLeft: {
    backgroundColor: '#FBE6D9',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 9,
  },
  bagsLeftText: {
    color: '#A64B00',
    fontSize: 9,
    fontWeight: '700',
  },
  pickupBox: {
    backgroundColor: '#F7F5F0',
    borderRadius: 9,
    marginTop: 10,
    padding: 8,
  },
  pickupLabel: {
    color: '#77736D',
    fontSize: 9,
    fontWeight: '700',
  },
  pickupDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  pickupTime: {
    fontSize: 11,
    fontWeight: '700',
    color: '#292722',
  },
  pickupAvailability: {
    fontSize: 10,
    color: '#A64B00',
    fontWeight: '700',
  },
  deliveryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
  },
  deliveryText: {
    fontSize: 9,
    color: '#456D59',
    fontWeight: '600',
  },
  deliveryCost: {
    fontSize: 9,
    color: '#77736D',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 7,
  },
  smallAction: {
    width: 39,
    height: 39,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E6E1D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallActionText: {
    fontSize: 20,
    color: '#456D59',
  },
  buyButton: {
    flex: 1,
    backgroundColor: '#A64B00',
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12,
  },
  districtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 3,
    paddingVertical: 8,
  },
  districtHeading: {
    color: '#5E5A53',
    fontSize: 8,
    fontWeight: '700',
  },
  districtNames: {
    color: '#456D59',
    fontSize: 9,
    fontWeight: '700',
    marginTop: 3,
  },
  bagCount: {
    color: '#77736D',
    fontSize: 9,
  },
  bottomNav: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 9,
    paddingBottom: 5,
    elevation: 5,
  },
  navItem: {
    alignItems: 'center',
    gap: 3,
    minWidth: 45,
  },
  navIcon: {
    fontSize: 19,
    color: '#456D59',
  },
  navLabel: {
    fontSize: 9,
    color: '#55514B',
  },
  markerContainer: {
    alignItems: 'center',
  },
  markerBubble: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    elevation: 4,
  },
  selectedMarker: {
    transform: [{ scale: 1.12 }],
  },
  markerText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
  markerPointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#A64B00',
    marginTop: -1,
  },
  markerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#24231F',
    marginTop: 1,
  },

  cardHandleArea: {
  alignItems: 'center',
  justifyContent: 'center',
  paddingVertical: 8,
  marginTop: -5,
  marginBottom: 5,
},
reopenCardButton: {
  alignSelf: 'center',
  backgroundColor: '#FFFFFF',
  paddingHorizontal: 20,
  paddingVertical: 13,
  borderRadius: 25,
  marginBottom: 10,
  elevation: 6,
},
reopenCardText: {
  color: '#A64B00',
  fontSize: 13,
  fontWeight: '800',
},
});
