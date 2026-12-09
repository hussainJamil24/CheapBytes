
import { useMemo, useState, useEffect } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';

import { useCart } from '@/context/cart-context';

const ECO_FEE = 0.5;

type PaymentMethod =
  | 'card'
  | 'apple_pay'
  | 'cash_pickup'
  | 'cash_delivery';

const COLORS = {
  background: '#FDF9F2',
  white: '#FFFFFF',
  text: '#1C1C18',
  muted: '#414843',
  outline: '#727973',
  primary: '#426650',
  primaryContainer: '#84AA91',
  primaryLight: '#C4ECD0',
  orange: '#9D4400',
  orangeLight: '#FFDBCA',
  surface: '#F2EDE7',
  surfaceLow: '#F7F3EC',
  border: '#ECE8E1',
  error: '#BA1A1A',
};

const QR_PATTERN = [
  '11111110001',
  '10000010101',
  '10111010111',
  '10111010001',
  '10111011101',
  '10000010010',
  '11111110101',
  '00010001010',
  '11010111101',
  '10101100100',
  '11100110111',
];

export default function CartScreen() {
  const router = useRouter();

  const {
    items,
    updateQuantity,
    updateFulfilment,
    removeItem,
    subtotal,
    originalTotal,
    courierTotal,
    totalSavings,
    itemCount,
  } = useCart();

  const [paymentMethod, setPaymentMethod] =
  useState<PaymentMethod>('card');

  type ApplePayStage = 'initial' | 'processing' | 'success';
  const [applePayVisible, setApplePayVisible] = useState(false);
  const [applePayStage, setApplePayStage] = useState<ApplePayStage>('initial'); 
  type CartView = 'cart' | 'pass';
  const [currentView, setCurrentView] = useState<CartView>('cart');
  const [passGenerated, setPassGenerated] = useState(false);
  const demoPassPin = '7824-NIC';
  const demoReservationId = 'CB-DEMO-7824';

  const allPickup = items.every(
    (item) => item.fulfilment === 'pickup'
  );

  const allDelivery = items.every(
    (item) => item.fulfilment === 'delivery'
  );

  const fulfilmentMode = allPickup
    ? 'pickup'
    : allDelivery
      ? 'delivery'
      : 'mixed';

  const hasDelivery = items.some(
    (item) => item.fulfilment === 'delivery'
  );

  const ecoFee = itemCount > 0 ? ECO_FEE : 0;

  const total = subtotal + courierTotal + ecoFee;

  const firstItem = items[0];

  const mapRegion = useMemo(
    () => ({
      latitude: firstItem?.latitude ?? 35.1717,
      longitude: firstItem?.longitude ?? 33.3619,
      latitudeDelta: 0.025,
      longitudeDelta: 0.025,
    }),
    [firstItem?.latitude, firstItem?.longitude]
  );

  function changeFulfilment(mode: 'pickup' | 'delivery') {
    items.forEach((item) => {
      updateFulfilment(item.id, mode);
    });
  }

  function handleDecrease(id: string, quantity: number) {
    if (quantity <= 1) {
      removeItem(id);
      return;
    }

    updateQuantity(id, quantity - 1);
  }

  function handleIncrease(
    id: string,
    quantity: number,
    availableBags: number
  ) {
    if (quantity < availableBags) {
      updateQuantity(id, quantity + 1);
    }
  }

  function openApplePayDemo() {
    setApplePayStage('initial');
    setApplePayVisible(true);
  }

  function simulateApplePayConfirmation() {
    if (applePayStage !== 'initial') return;
     setApplePayStage('processing');
  }

  useEffect(() => {
    if (applePayStage !== 'processing') return;

    const timer = setTimeout(() => {
      setApplePayStage('success');
    }, 1500);

    return () => clearTimeout(timer);
  }, [applePayStage]);

  function handleCheckout() {
    if (items.length === 0) {
      Alert.alert(
        'Your cart is empty',
        'Explore available surplus bags before checkout.'
      );
      return;
    }

    if (
      paymentMethod === 'cash_pickup' &&
      hasDelivery
    ) {
      Alert.alert(
        'Payment method unavailable',
        'Cash on Collection can only be used when all bags are collected from the stores.'
      );
      return;
    }

    if (
      paymentMethod === 'cash_delivery' &&
      !hasDelivery
    ) {
      Alert.alert(
        'Payment method unavailable',
        'Select Cyprus Couriers to use Cash on Delivery.'
      );
      return;
    }

    Alert.alert(
      'Confirm Demo Reservation',
      `Payment method: ${paymentLabel(paymentMethod)}\nItems: ${itemCount}\nTotal: ${formatPrice(total)}\n\nThis is a prototype. No payment or real reservation will be created.`,
      [
        { 
          text: 'Cancel', 
          style: 'cancel',
        },
        {
          text: 'Create Demo Pass',
          onPress: createDemoPass,
        },
      ]
    );
  }

  function createDemoPass() {
    if (items.length === 0) {
      Alert.alert('No items', 'Your cart is empty.');
      return;
    }

    setPassGenerated(true);
    setApplePayVisible(false);
    setCurrentView('pass');
  }

  function paymentLabel(method: PaymentMethod) {
    switch (method) {
      case 'card':
        return 'Card Online';
      case 'apple_pay':
        return 'Apple Pay';
      case 'cash_pickup':
        return 'Cash on Collection';
      case 'cash_delivery':
        return 'Cash on Delivery';
    }
  }

  function formatPrice(value: number) {
    return `€${value.toFixed(2)}`;
  }

  return (
    <View style={styles.screen}>
      <SafeAreaView edges={['top']} style={styles.safeHeader}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.locationButton}
          >
            <Text style={styles.locationIcon}>⌖</Text>
            <View>
              <Text style={styles.locationCountry}>CYPRUS</Text>
              <Text style={styles.locationCity}>Nicosia</Text>
            </View>
            <Text style={styles.chevron}>⌄</Text>
          </Pressable>

          <View style={styles.headerRight}>
            <View style={styles.viewToggle}>
              <Pressable
                onPress={() => setCurrentView('cart')}
                style={[
                  styles.viewToggleButton,
                  currentView === 'cart' && styles.viewToggleButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.viewToggleText,
                    currentView === 'cart' && styles.viewToggleTextActive,
                  ]}
                >
                  🛒 Cart
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setCurrentView('pass')}
                style={[
                  styles.viewToggleButton,
                  currentView === 'pass' && styles.viewToggleButtonActive,
                ]}
              >
                <Text
                  style={[
                    styles.viewToggleText,
                    currentView === 'pass' && styles.viewToggleTextActive,
                  ]}
                >
                  🎟 Pass
                </Text>
              </Pressable>
            </View>

            <View style={styles.languagePill}>
              <Text style={styles.languageActive}>EN</Text>
              <Text style={styles.languageInactive}>EL</Text>
            </View>

            <View style={styles.profileCircle}>
              <Text style={styles.profileInitial}>C</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {currentView === 'cart' ? (
          <>
        {/* Rescuer Milestone */}
        {items.length > 0 && (
          <View style={styles.milestoneCard}>
            <View style={styles.milestoneIcon}>
              <Text style={styles.ecoIcon}>♻</Text>
            </View>

            <View style={styles.milestoneContent}>
              <View style={styles.milestoneLabelRow}>
                <Text style={styles.milestoneLabel}>
                  RESCUER MILESTONE
                </Text>
                <View style={styles.orangeDot} />
                <Text style={styles.milestoneSmall}>
                  {itemCount} {itemCount === 1 ? 'Bag' : 'Bags'}
                </Text>
              </View>

              <Text style={styles.milestoneTitle}>
                Saving{' '}
                <Text style={styles.greenText}>
                  {`${(itemCount * 2.05).toFixed(1)} kg`}
                </Text>{' '}
                of food and{' '}
                <Text style={styles.orangeText}>
                  {formatPrice(totalSavings)}
                </Text>{' '}
                today!
              </Text>

              <Text style={styles.milestoneSubtext}>
                ☁  {`${(itemCount * 4.1).toFixed(1)} kg CO₂e offset`}
                {'     '}• Cyprus Surplus
              </Text>
            </View>
          </View>
        )}

        {/* Fulfilment Switcher */}
        {items.length > 0 && (
          <>
            <View style={styles.fulfilmentSwitcher}>
              <Pressable
                onPress={() => changeFulfilment('pickup')}
                style={[
                  styles.fulfilmentTab,
                  fulfilmentMode === 'pickup' &&
                    styles.fulfilmentTabActive,
                ]}
              >
                <Text style={styles.fulfilmentTabIcon}>▣</Text>
                <Text
                  style={[
                    styles.fulfilmentTabText,
                    fulfilmentMode === 'pickup' &&
                      styles.fulfilmentTabTextActive,
                  ]}
                >
                  Shop Collection
                </Text>
              </Pressable>

              <Pressable
                onPress={() => changeFulfilment('delivery')}
                style={[
                  styles.fulfilmentTab,
                  fulfilmentMode === 'delivery' &&
                    styles.fulfilmentTabActive,
                ]}
              >
                <Text style={styles.fulfilmentTabIcon}>⌁</Text>
                <Text
                  style={[
                    styles.fulfilmentTabText,
                    fulfilmentMode === 'delivery' &&
                      styles.fulfilmentTabTextActive,
                  ]}
                >
                  Cyprus Couriers
                </Text>
              </Pressable>
            </View>

            {hasDelivery && (
              <View style={styles.deliveryInfo}>
                <Text style={styles.deliveryIcon}>🚚</Text>
                <Text style={styles.deliveryInfoText}>
                  Eco-Courier delivery is selected. A €2.50
                  courier fee applies per delivery item.
                </Text>
              </View>
            )}
          </>
        )}

        {/* Cart Section */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>
              Your Surplus Bags
            </Text>
            <Text style={styles.itemCountBadge}>
              {itemCount} items
            </Text>
          </View>

          {items.length > 0 && (
            <Text style={styles.holdText}>◷ Your cart</Text>
          )}
        </View>

        {items.length > 0 ? (
          <View style={styles.itemsList}>
            {items.map((item) => {
              const discount =
                item.originalPrice > 0
                  ? Math.round(
                      (1 -
                        item.price / item.originalPrice) *
                        100
                    )
                  : 0;

              return (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemTopRow}>
                    <View style={styles.itemImage}>
                      <Image
                        source={require('@/assets/images/croissant-bag.png')}
                        style={styles.itemImageContent}
                        resizeMode="cover"
                      />

                      <View style={styles.discountBadge}>
                        <Text style={styles.discountText}>
                          -{discount}%
                        </Text>
                      </View>
                    </View>

                    <View style={styles.itemDetails}>
                      <View style={styles.itemTitleRow}>
                        <View style={styles.itemNameContainer}>
                          <Text
                            style={styles.merchantName}
                            numberOfLines={1}
                          >
                            {item.merchantName}
                          </Text>

                          <Text
                            style={styles.itemName}
                            numberOfLines={2}
                          >
                            {item.name}
                          </Text>
                        </View>

                        <Pressable
                          onPress={() => removeItem(item.id)}
                          style={styles.removeButton}
                          accessibilityLabel="Remove item"
                        >
                          <Text style={styles.removeIcon}>⌫</Text>
                        </Pressable>
                      </View>

                      <View style={styles.locationChip}>
                        <Text style={styles.locationChipIcon}>
                          ◷
                        </Text>
                        <Text
                          style={styles.locationChipText}
                          numberOfLines={1}
                        >
                          {item.fulfilment === 'pickup'
                            ? `Today 19:30 – 21:00 • ${item.address}`
                            : `Eco-Courier • ${item.address}`}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.itemBottomRow}>
                    <View style={styles.priceRow}>
                      <Text style={styles.itemPrice}>
                        {formatPrice(item.price)}
                      </Text>
                      <Text style={styles.itemOriginalPrice}>
                        {formatPrice(item.originalPrice)}
                      </Text>
                    </View>

                    <View style={styles.quantityControl}>
                      <Pressable
                        onPress={() =>
                          handleDecrease(item.id, item.quantity)
                        }
                        style={styles.quantityButton}
                      >
                        <Text style={styles.quantityButtonText}>
                          −
                        </Text>
                      </Pressable>

                      <Text style={styles.quantityValue}>
                        {item.quantity}
                      </Text>

                      <Pressable
                        onPress={() =>
                          handleIncrease(
                            item.id,
                            item.quantity,
                            item.availableBags
                          )
                        }
                        disabled={
                          item.quantity >= item.availableBags
                        }
                        style={[
                          styles.quantityButton,
                          item.quantity >= item.availableBags &&
                            styles.disabledQuantityButton,
                        ]}
                      >
                        <Text style={styles.quantityButtonText}>
                          +
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyCart}>
            <View style={styles.emptyIconCircle}>
              <Text style={styles.emptyIcon}>🛍</Text>
            </View>

            <Text style={styles.emptyTitle}>
              Your Cart is Empty
            </Text>

            <Text style={styles.emptyDescription}>
              Fresh surplus bags from local bakeries and
              restaurants are waiting to be rescued.
            </Text>

            <Pressable
              onPress={() => router.push('/(tabs)/explore')}
              style={styles.exploreButton}
            >
              <Text style={styles.exploreButtonText}>
                Explore Bags Near You
              </Text>
            </Pressable>
          </View>
        )}

        {/* Pickup Map */}
        {items.length > 0 && (
          <View style={styles.mapCard}>
            <View style={styles.mapHeader}>
              <View style={styles.mapTitleRow}>
                <Text style={styles.mapPinIcon}>⌖</Text>
                <Text style={styles.mapTitle}>
                  Pickup Centers in Nicosia
                </Text>
              </View>

              <Text style={styles.mapCount}>
                {items.length} {items.length === 1 ? 'Location' : 'Locations'}
              </Text>
            </View>

            <View style={styles.mapContainer}>
              <MapView
                style={StyleSheet.absoluteFill}
                initialRegion={mapRegion}
                region={mapRegion}
                mapType="standard"
                userInterfaceStyle="light"
                showsCompass={false}
                toolbarEnabled={false}
              >
                {items.map((item) => (
                  <Marker
                    key={item.id}
                    coordinate={{
                      latitude: item.latitude,
                      longitude: item.longitude,
                    }}
                    title={item.merchantName}
                    description={item.address}
                  />
                ))}
              </MapView>
            </View>

            <Text style={styles.mapCaption}>
              Map markers show the merchant locations for
              the bags currently in your cart.
            </Text>
          </View>
        )}

        {/* Payment Methods */}
        {items.length > 0 && (
          <View style={styles.paymentSection}>
            <Text style={styles.sectionTitle}>
              Payment Method
            </Text>

            <PaymentOption
              title="Card Online"
              description="Secure online card payment"
              icon="▣"
              selected={paymentMethod === 'card'}
              onPress={() => setPaymentMethod('card')}
            />

            <PaymentOption
              title="Apple Pay"
              description="Fast and secure checkout"
              icon="●"
              selected={paymentMethod === 'apple_pay'}
              onPress={() => setPaymentMethod('apple_pay')}
            />

            <PaymentOption
              title="Cash on Collection"
              description="Pay in cash directly at the store counter"
              icon="€"
              selected={paymentMethod === 'cash_pickup'}
              onPress={() => setPaymentMethod('cash_pickup')}
              disabled={hasDelivery}
            />

            <PaymentOption
              title="Cash on Delivery"
              description="Pay when your courier arrives"
              icon="⌁"
              selected={paymentMethod === 'cash_delivery'}
              onPress={() => setPaymentMethod('cash_delivery')}
              disabled={!hasDelivery}
            />
          </View>
        )}

        {/* Receipt */}
        {items.length > 0 && (
          <View style={styles.receiptCard}>
            <Text style={styles.receiptTitle}>
              Receipt & Savings Breakdown
            </Text>

            <ReceiptRow
              label="Items Subtotal"
              value={formatPrice(subtotal)}
            />

            <ReceiptRow
              label="Regular Retail Value"
              value={formatPrice(originalTotal)}
              muted
              strike
            />

            <View style={styles.savingsRow}>
              <Text style={styles.savingsLabel}>
                ♧  CheapBytes Surplus Savings
              </Text>
              <Text style={styles.savingsValue}>
                -{formatPrice(totalSavings)}
              </Text>
            </View>

            <ReceiptRow
              label="Courier Fees"
              value={formatPrice(courierTotal)}
            />

            <ReceiptRow
              label="Platform Eco-Fee"
              value={formatPrice(ecoFee)}
            />

            <View style={styles.receiptDivider} />

            <View style={styles.totalRow}>
              <View>
                <Text style={styles.totalLabel}>
                  Total to Pay
                </Text>
                <Text style={styles.vatNote}>
                  Final taxes and fees subject to checkout configuration
                </Text>
              </View>

              <Text style={styles.totalValue}>
                {formatPrice(total)}
              </Text>
            </View>
          </View>
        )}

        {/* CheapBytes Guarantee */}
        {items.length > 0 && (
          <View style={styles.guaranteeCard}>
            <Text style={styles.guaranteeIcon}>✓</Text>
            <Text style={styles.guaranteeText}>
              <Text style={styles.guaranteeStrong}>
                The CheapBytes Guarantee:{' '}
              </Text>
              If food is not wholesome or has run out, you
              can contact our support team for assistance
              with your order.
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacing} />
       </>
        ) : (
          <View style={styles.passContainer}>
            {!passGenerated ? (
              <View style={styles.passEmptyCard}>
                <Text style={styles.passEmptyIcon}>🔒</Text>
                <Text style={styles.passEmptyTitle}>No Active Pickup Pass</Text>
                <Text style={styles.passEmptyDescription}>
                  Complete the demo checkout confirmation to generate your simulated reservation and pickup pass.
                </Text>
                <Pressable onPress={() => setCurrentView('cart')} style={styles.passBackButton}>
                  <Text style={styles.passBackButtonText}>Return to Cart</Text>
                </Pressable>
              </View>
            ) : (
              <>
                <View style={styles.screen10Header}>
                  <Text style={styles.screen10HeaderTitle}>✓ Order Confirmed & Reserved!</Text>
                  <Text style={styles.screen10Reservation}>#{demoReservationId}</Text>
                  <Text style={styles.screen10HeaderHint}>Show this demo pass to the shop cashier on arrival.</Text>
                </View>

                <View style={styles.screen10Card}>
                  <Text style={styles.screen10QrTitle}>Your Pickup Pass</Text>
                  <View style={styles.qrGrid}>
                    {QR_PATTERN.map((line, rowIndex) => (
                      <View key={rowIndex} style={styles.qrRow}>
                        {line.split('').map((cell, cellIndex) => (
                          <View key={`${rowIndex}-${cellIndex}`} style={[styles.qrCell, cell === '1' && styles.qrCellFilled]} />
                        ))}
                      </View>
                    ))}
                  </View>
                  <Text style={styles.screen10Pin}>PIN: {demoPassPin}</Text>
                  <Text style={styles.screen10SmallNote}>Illustrative QR pattern and PIN — not scannable or verifiable.</Text>

                  <View style={styles.screen10StatusRow}>
                    {['Confirmed', 'Packing Bag', 'Ready', 'Rescued'].map((step, index) => (
                      <View key={step} style={styles.screen10StatusStep}>
                        <View style={[styles.screen10StatusDot, index === 0 && styles.screen10StatusDotActive]}>
                          <Text style={styles.screen10StatusDotText}>{index === 0 ? '✓' : index === 1 ? '▣' : index === 2 ? '⌂' : '◇'}</Text>
                        </View>
                        <Text style={styles.screen10StatusLabel}>{step}</Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.screen10StatusNote}>Demo status: Confirmed. Further order updates are not connected.</Text>
                </View>

                <View style={styles.screen10Card}>
                  <View style={styles.screen10MerchantTop}>
                    <View style={styles.screen10MerchantIcon}><Text>🏪</Text></View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.screen10SectionTitle}>{firstItem?.merchantName ?? 'CheapBytes Merchant'}</Text>
                      <Text style={styles.screen10Muted}>{firstItem?.address ?? 'Pickup address unavailable'}</Text>
                    </View>
                    <Text style={styles.screen10Distance}>{firstItem?.distance ?? '—'}</Text>
                  </View>
                  <View style={styles.screen10PickupWindow}>
                    <Text style={styles.screen10PickupLabel}>PICKUP WINDOW</Text>
                    <Text style={styles.screen10PickupValue}>Check the collection time shown on your bag</Text>
                    <Text style={styles.screen10Muted}>A confirmed pickup window is not available in this demo.</Text>
                  </View>
                  <View style={styles.screen10ActionRow}>
                    <Pressable style={styles.screen10SecondaryButton} onPress={() => {
                      if (firstItem?.latitude != null && firstItem?.longitude != null) {
                        Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${firstItem.latitude},${firstItem.longitude}`);
                      } else Alert.alert('Maps unavailable', 'No merchant coordinates are available.');
                    }}><Text style={styles.screen10ButtonText}>⌖  Open Maps</Text></Pressable>
                    <Pressable style={styles.screen10SecondaryButton} onPress={() => Alert.alert('Call Shop', 'A merchant phone number is not available in this prototype.')}><Text style={styles.screen10ButtonText}>☎  Call Shop</Text></Pressable>
                  </View>
                </View>

                <View style={styles.screen10Card}>
                  <View style={styles.screen10PurchasedHeader}>
                    <Text style={styles.screen10SectionTitle}>Purchased Items</Text>
                    <Text style={styles.screen10DemoTag}>DEMO RECEIPT</Text>
                  </View>
                  {items.map((item) => (
                    <View key={item.id} style={styles.screen10PurchasedItem}>
                      <View style={styles.screen10ItemIcon}><Text>🥡</Text></View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.screen10ItemName}>{item.name}</Text>
                        <Text style={styles.screen10Muted}>{item.merchantName} · Qty {item.quantity}</Text>
                        <Text style={styles.screen10Muted}>Original price: {formatPrice(item.originalPrice)}</Text>
                      </View>
                      <Text style={styles.screen10ItemPrice}>{formatPrice(item.price * item.quantity)}</Text>
                    </View>
                  ))}
                  <View style={styles.screen10ReceiptLine}><Text style={styles.screen10Muted}>Subtotal</Text><Text style={styles.screen10ReceiptValue}>{formatPrice(subtotal)}</Text></View>
                  {courierTotal > 0 && <View style={styles.screen10ReceiptLine}><Text style={styles.screen10Muted}>Delivery</Text><Text style={styles.screen10ReceiptValue}>{formatPrice(courierTotal)}</Text></View>}
                  <View style={styles.screen10ReceiptLine}><Text style={styles.screen10Muted}>Eco fee</Text><Text style={styles.screen10ReceiptValue}>{formatPrice(ecoFee)}</Text></View>
                  <View style={styles.screen10ReceiptLine}><Text style={styles.screen10ReceiptTotalLabel}>Demo total · {paymentLabel(paymentMethod)}</Text><Text style={styles.screen10ReceiptTotal}>{formatPrice(total)}</Text></View>
                  <Text style={styles.screen10ReceiptDisclaimer}>No payment was processed. This is a locally simulated receipt.</Text>
                </View>

                <View style={styles.screen10ImpactCard}>
                  <Text style={styles.screen10ImpactTitle}>♻  Your Food Rescue Impact</Text>
                  <Text style={styles.screen10ImpactText}>You helped give surplus food a second chance. Verified food-saved and CO₂ figures will appear here when impact tracking is connected.</Text>
                  <Text style={styles.screen10ImpactFoot}>Impact statistics not yet calculated</Text>
                </View>

                <View style={styles.screen10Cancellation}>
                  <Text style={styles.screen10Muted}>ⓘ  Need to change plans? Cancellation rules and pickup deadlines will be shown here once reservations are connected.</Text>
                </View>

                <Pressable style={styles.screen10CalendarButton} onPress={() => Alert.alert('Calendar reminder', 'Calendar integration is not connected in this prototype. No event was added.')}>
                  <Text style={styles.screen10CalendarText}>▣  Add Pickup Window to Calendar</Text>
                </Pressable>
                <View style={styles.screen10BottomActions}>
                  <Pressable style={styles.screen10BottomButton} onPress={() => Alert.alert('Active Orders', 'The Active Orders screen will be connected in a later development task.')}>
                    <Text style={styles.screen10BottomButtonText}>▤  Active Orders</Text>
                  </Pressable>
                  <Pressable style={styles.screen10BottomButton} onPress={() => setCurrentView('cart')}>
                    <Text style={styles.screen10BottomButtonText}>▣  More Bags</Text>
                  </Pressable>
                </View>
                <Text style={styles.passDemoNote}>Prototype only • No real reservation, payment, order tracking, calendar event, or QR validation.</Text>
              </>
            )}
          </View>
        )}
      </ScrollView>

      {/* Sticky Checkout Actions */}
      {currentView === 'cart' && items.length > 0 && (
        <SafeAreaView
          edges={['bottom']}
          style={styles.checkoutSafeArea}
        >
          <View style={styles.checkoutContainer}>
            <View style={styles.checkoutTopRow}>
              <Text style={styles.checkoutItemText}>
                {itemCount}{' '}
                {itemCount === 1 ? 'Mystery Bag' : 'Mystery Bags'}
              </Text>

              <Text style={styles.secureText}>
                ◈  Demo Checkout
              </Text>
            </View>

            <Pressable
              onPress={openApplePayDemo}
              style={styles.applePayButton}
            >
              <Text style={styles.appleLogo}>●</Text>
              <Text style={styles.applePayText}>
                Pay with Apple Pay
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCheckout}
              style={styles.confirmButton}
            >
              <Text style={styles.confirmButtonText}>
                Confirm & Reserve Orders ({formatPrice(total)})
              </Text>
              <Text style={styles.confirmArrow}>›</Text>
            </Pressable>

            <Text style={styles.checkoutNote}>
              Prototype checkout only. No payment or reservation
              will be created.
            </Text>
          </View>
        </SafeAreaView>
      )}

      {/* Apple Pay Demo Sheet */}
      
      {/* Apple Pay Demo Sheet */}
      <Modal
        visible={applePayVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setApplePayVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            style={styles.modalBackdrop}
            onPress={() => setApplePayVisible(false)}
          />

          <View style={styles.applePaySheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>● Pay</Text>

              <Pressable onPress={() => setApplePayVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.sheetContent}
            >
              {applePayStage !== 'success' && (
                <>
                  {/* Demo payment card */}
                  <View style={styles.demoCard}>
                    <Text style={styles.demoCardIcon}>VISA</Text>

                    <View style={styles.demoCardDetails}>
                      <Text style={styles.demoCardTitle}>
                        Bank of Cyprus
                      </Text>
                      <Text style={styles.demoCardSubtitle}>
                        Visa Debit •••• 4092
                      </Text>
                      <Text style={styles.demoCardSubtitle}>
                        Demo payment method
                      </Text>
                    </View>
                  </View>

                  {/* Demo contact details */}
                  <View style={styles.demoCard}>
                    <Text style={styles.faceIcon}>♙</Text>
                    <View style={styles.demoCardDetails}>
                      <Text style={styles.demoCardTitle}>
                        Contact Information
                      </Text>
                      <Text style={styles.demoCardSubtitle}>
                        Customer details • Demo profile
                      </Text>
                    </View>
                  </View>
                </>
              )}

              {/* Order summary */}
              <View style={styles.appleSummary}>
                <Text style={styles.appleMerchant}>
                  CHEAPBYTES CYPRUS
                </Text>

                {items.map((item) => (
                  <View key={item.id} style={styles.appleLine}>
                    <Text
                      style={styles.appleLineName}
                      numberOfLines={2}
                    >
                      {item.quantity}x {item.name}
                    </Text>

                    <Text style={styles.appleLinePrice}>
                      {formatPrice(item.price * item.quantity)}
                    </Text>
                  </View>
                ))}

                <View style={styles.appleLine}>
                  <Text style={styles.appleLineName}>
                    Courier Fees
                  </Text>
                  <Text style={styles.appleLinePrice}>
                    {formatPrice(courierTotal)}
                  </Text>
                </View>

                <View style={styles.appleLine}>
                  <Text style={styles.appleLineName}>
                    Platform Eco-Fee
                  </Text>
                  <Text style={styles.appleLinePrice}>
                    {formatPrice(ecoFee)}
                  </Text>
                </View>

                <View style={styles.appleLine}>
                  <Text style={styles.appleLineName}>
                    Your CheapBytes Savings
                  </Text>
                  <Text style={styles.appleLinePrice}>
                    {formatPrice(totalSavings)}
                  </Text>
                </View>

                <View style={styles.appleTotalRow}>
                  <Text style={styles.appleTotalLabel}>
                    Total to Pay
                  </Text>
                  <Text style={styles.appleTotalValue}>
                    {formatPrice(total)}
                  </Text>
                </View>
              </View>

              {/* Initial stage */}
              {applePayStage === 'initial' && (
                <View style={styles.biometricBox}>
                  <Text style={styles.faceIcon}>◉</Text>

                  <Text style={styles.biometricTitle}>
                    Confirm with Face ID
                  </Text>

                  <Text style={styles.biometricDescription}>
                    Use the button below to simulate biometric
                    confirmation for this prototype.
                  </Text>

                  <Pressable
                    onPress={simulateApplePayConfirmation}
                    style={styles.biometricButton}
                  >
                    <Text style={styles.biometricButtonText}>
                      Simulate Face ID Success & Authorize
                    </Text>
                  </Pressable>
                </View>
              )}

              {/* Processing stage */}
              {applePayStage === 'processing' && (
                <View style={styles.biometricBox}>
                  <Text style={styles.faceIcon}>◌</Text>

                  <Text style={styles.biometricTitle}>
                    Processing Demo Payment
                  </Text>

                  <Text style={styles.biometricDescription}>
                    Please wait while the prototype simulates
                    the payment confirmation...
                  </Text>
                </View>
              )}

              {/* Success stage */}
              {applePayStage === 'success' && (
                <View style={styles.biometricBox}>
                  <Text style={styles.biometricSuccess}>✓</Text>

                  <Text style={styles.biometricTitle}>
                    Demo Confirmation Complete
                  </Text>

                  <Text style={styles.biometricDescription}>
                    Your payment confirmation was simulated
                    successfully. No real payment was processed,
                    and no order was created or reserved.
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.sheetFooter}>
              <Text style={styles.sheetFooterText}>
                Prototype only • Not connected to Apple Pay,
                your bank, or Face ID.
              </Text>

              {applePayStage === 'success' && (
                <Pressable
                  onPress={createDemoPass}
                  style={styles.doneButton}
                >
                  <Text style={styles.doneButtonText}>
                    Done
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>

    </View>
  );
}

function PaymentOption({
  title,
  description,
  icon,
  selected,
  onPress,
  disabled = false,
}: {
  title: string;
  description: string;
  icon: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.paymentOption,
        selected && styles.paymentOptionSelected,
        disabled && styles.paymentOptionDisabled,
      ]}
    >
      <View style={styles.paymentIcon}>
        <Text style={styles.paymentIconText}>{icon}</Text>
      </View>

      <View style={styles.paymentDetails}>
        <Text style={styles.paymentTitle}>{title}</Text>
        <Text style={styles.paymentDescription}>
          {disabled
            ? 'Not available for the selected fulfilment method'
            : description}
        </Text>
      </View>

      <View
        style={[
          styles.radioOuter,
          selected && styles.radioOuterSelected,
        ]}
      >
        {selected && <View style={styles.radioInner} />}
      </View>
    </Pressable>
  );
}

function ReceiptRow({
  label,
  value,
  muted = false,
  strike = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
  strike?: boolean;
}) {
  return (
    <View style={styles.receiptRow}>
      <Text
        style={[
          styles.receiptRowLabel,
          muted && styles.receiptMuted,
        ]}
      >
        {label}
      </Text>

      <Text
        style={[
          styles.receiptRowValue,
          muted && styles.receiptMuted,
          strike && styles.strikeText,
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  safeHeader: {
    backgroundColor: COLORS.background,
  },
  header: {
    minHeight: 62,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: COLORS.surfaceLow,
    borderRadius: 24,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  locationIcon: {
    color: COLORS.orange,
    fontSize: 20,
  },
  locationCountry: {
    color: COLORS.orange,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  locationCity: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  chevron: {
    color: COLORS.outline,
    fontSize: 17,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  languagePill: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 3,
    borderRadius: 20,
    gap: 2,
  },
  languageActive: {
    color: COLORS.primary,
    backgroundColor: COLORS.white,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 15,
    fontSize: 10,
    fontWeight: '800',
  },
  languageInactive: {
    color: COLORS.muted,
    paddingHorizontal: 7,
    paddingVertical: 5,
    fontSize: 10,
    fontWeight: '600',
  },
  profileCircle: {
    width: 34,
    height: 34,
    borderRadius: 18,
    backgroundColor: COLORS.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
  scrollContent: {
    paddingTop: 10,
    paddingBottom: 24,
  },
  milestoneCard: {
    marginHorizontal: 16,
    marginBottom: 17,
    padding: 14,
    borderRadius: 13,
    backgroundColor: 'rgba(168,208,181,0.28)',
    flexDirection: 'row',
    gap: 11,
    alignItems: 'flex-start',
    overflow: 'hidden',
  },
  milestoneIcon: {
    width: 40,
    height: 40,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ecoIcon: {
    fontSize: 22,
    color: COLORS.orange,
  },
  milestoneContent: {
    flex: 1,
  },
  milestoneLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  milestoneLabel: {
    fontSize: 9,
    color: COLORS.primary,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  orangeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.orange,
  },
  milestoneSmall: {
    color: COLORS.muted,
    fontSize: 10,
  },
  milestoneTitle: {
    color: COLORS.text,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
    marginTop: 3,
  },
  greenText: {
    color: COLORS.primary,
    fontWeight: '900',
  },
  orangeText: {
    color: COLORS.orange,
    fontWeight: '900',
  },
  milestoneSubtext: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 8,
  },
  fulfilmentSwitcher: {
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 4,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    gap: 4,
  },
  fulfilmentTab: {
    flex: 1,
    minHeight: 43,
    paddingHorizontal: 5,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  fulfilmentTabActive: {
    backgroundColor: COLORS.primaryContainer,
  },
  fulfilmentTabIcon: {
    color: COLORS.primary,
    fontSize: 16,
  },
  fulfilmentTabText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  fulfilmentTabTextActive: {
    color: '#1B3F2B',
  },
  deliveryInfo: {
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 12,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceLow,
    flexDirection: 'row',
    gap: 8,
  },
  deliveryIcon: {
    fontSize: 16,
  },
  deliveryInfoText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  sectionHeader: {
    marginHorizontal: 16,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 1,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '800',
  },
  itemCountBadge: {
    overflow: 'hidden',
    color: '#783200',
    backgroundColor: COLORS.orangeLight,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 9,
    fontWeight: '800',
  },
  holdText: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '700',
  },
  itemsList: {
    marginHorizontal: 16,
    marginBottom: 20,
    gap: 12,
  },
  itemCard: {
    padding: 12,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    shadowColor: '#64461E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  itemTopRow: {
    flexDirection: 'row',
    gap: 11,
  },
  itemImage: {
    width: 78,
    height: 78,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  itemImageContent: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 5,
    left: 5,
    backgroundColor: COLORS.orange,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '900',
  },
  itemDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'space-between',
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
  },
  itemNameContainer: {
    flex: 1,
    minWidth: 0,
  },
  merchantName: {
    color: COLORS.orange,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  itemName: {
    color: COLORS.text,
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
    marginTop: 3,
  },
  removeButton: {
    width: 27,
    height: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeIcon: {
    color: COLORS.outline,
    fontSize: 20,
  },
  locationChip: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    marginTop: 7,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,219,202,0.35)',
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 14,
  },
  locationChipIcon: {
    color: COLORS.orange,
    fontSize: 11,
  },
  locationChipText: {
    flexShrink: 1,
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
  },
  itemBottomRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.surface,
    marginTop: 11,
    paddingTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  itemPrice: {
    color: COLORS.orange,
    fontSize: 17,
    fontWeight: '900',
  },
  itemOriginalPrice: {
    color: COLORS.outline,
    fontSize: 11,
    textDecorationLine: 'line-through',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 3,
  },
  quantityButton: {
    width: 29,
    height: 29,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledQuantityButton: {
    opacity: 0.4,
  },
  quantityButtonText: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '700',
  },
  quantityValue: {
    width: 27,
    color: COLORS.text,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '800',
  },
  mapCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 13,
    backgroundColor: COLORS.white,
    borderRadius: 13,
    gap: 10,
    shadowColor: '#64461E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  mapTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mapPinIcon: {
    color: COLORS.primary,
    fontSize: 20,
  },
  mapTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  mapCount: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
  },
  mapContainer: {
    height: 145,
    borderRadius: 9,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
  },
  mapCaption: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  paymentSection: {
    marginHorizontal: 16,
    marginBottom: 20,
    gap: 9,
  },
  paymentOption: {
    minHeight: 69,
    padding: 11,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#64461E',
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  paymentOptionSelected: {
    borderColor: COLORS.primaryContainer,
    backgroundColor: 'rgba(196,236,208,0.22)',
  },
  paymentOptionDisabled: {
    opacity: 0.45,
  },
  paymentIcon: {
    width: 39,
    height: 39,
    borderRadius: 22,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentIconText: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: '800',
  },
  paymentDetails: {
    flex: 1,
  },
  paymentTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  paymentDescription: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 14,
    marginTop: 3,
  },
  radioOuter: {
    width: 19,
    height: 19,
    borderWidth: 1.5,
    borderColor: COLORS.outline,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterSelected: {
    borderColor: COLORS.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: COLORS.primary,
  },
  receiptCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 15,
    borderRadius: 13,
    backgroundColor: COLORS.white,
    gap: 12,
    shadowColor: '#64461E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  receiptTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  receiptRowLabel: {
    color: COLORS.muted,
    fontSize: 12,
  },
  receiptRowValue: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '700',
  },
  receiptMuted: {
    color: COLORS.outline,
  },
  strikeText: {
    textDecorationLine: 'line-through',
  },
  savingsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,219,202,0.35)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 9,
  },
  savingsLabel: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '800',
    flexShrink: 1,
  },
  savingsValue: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: '900',
  },
  receiptDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  totalLabel: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
  },
  vatNote: {
    color: COLORS.outline,
    fontSize: 9,
    marginTop: 3,
  },
  totalValue: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '900',
  },
  guaranteeCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 12,
    borderRadius: 11,
    backgroundColor: COLORS.surfaceLow,
    flexDirection: 'row',
    gap: 9,
    alignItems: 'flex-start',
  },
  guaranteeIcon: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: '900',
  },
  guaranteeText: {
    flex: 1,
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  guaranteeStrong: {
    color: COLORS.text,
    fontWeight: '900',
  },
  emptyCart: {
    marginHorizontal: 16,
    paddingHorizontal: 20,
    paddingVertical: 45,
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
  },
  emptyIconCircle: {
    width: 88,
    height: 88,
    borderRadius: 50,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },
  emptyIcon: {
    fontSize: 38,
  },
  emptyTitle: {
    color: COLORS.text,
    fontSize: 19,
    fontWeight: '900',
  },
  emptyDescription: {
    color: COLORS.muted,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 19,
  },
  exploreButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  exploreButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  bottomSpacing: {
    height: 18,
  },
  checkoutSafeArea: {
    backgroundColor: 'rgba(253,249,242,0.98)',
    shadowColor: '#64461E',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  checkoutContainer: {
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 7,
    gap: 8,
    backgroundColor: COLORS.white,
  },
  checkoutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  checkoutItemText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  secureText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
  },
  applePayButton: {
    minHeight: 43,
    borderRadius: 25,
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  appleLogo: {
    color: COLORS.white,
    fontSize: 14,
  },
  applePayText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  confirmButton: {
    minHeight: 48,
    borderRadius: 26,
    backgroundColor: COLORS.orange,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 17,
  },
  confirmButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '900',
    flexShrink: 1,
  },
  confirmArrow: {
    color: COLORS.white,
    fontSize: 24,
  },
  checkoutNote: {
    color: COLORS.outline,
    textAlign: 'center',
    fontSize: 9,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  applePaySheet: {
    maxHeight: '90%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    overflow: 'hidden',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 5,
    backgroundColor: COLORS.border,
    marginTop: 10,
    marginBottom: 8,
  },
  sheetHeader: {
    minHeight: 49,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '900',
  },
  cancelText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  sheetContent: {
    padding: 16,
    gap: 13,
  },
  appleSummary: {
    backgroundColor: COLORS.surfaceLow,
    borderRadius: 15,
    padding: 14,
    gap: 12,
  },
  appleMerchant: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 3,
  },
  appleLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  appleLineName: {
    color: COLORS.muted,
    fontSize: 11,
    flex: 1,
  },
  appleLinePrice: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '700',
  },
  appleTotalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appleTotalLabel: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },
  appleTotalValue: {
    color: COLORS.text,
    fontSize: 21,
    fontWeight: '900',
  },
  demoCard: {
    padding: 13,
    borderRadius: 13,
    backgroundColor: COLORS.surfaceLow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  demoCardIcon: {
    backgroundColor: '#222222',
    color: COLORS.white,
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 7,
    fontSize: 10,
    fontWeight: '900',
  },
  demoCardDetails: {
    flex: 1,
  },
  demoCardTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '800',
  },
  demoCardSubtitle: {
    color: COLORS.outline,
    fontSize: 10,
    marginTop: 3,
  },
  biometricBox: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    gap: 8,
  },
  faceIcon: {
    color: COLORS.text,
    fontSize: 43,
  },
  biometricSuccess: {
    color: COLORS.primary,
    fontSize: 45,
    fontWeight: '900',
  },
  biometricTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },
  biometricDescription: {
    color: COLORS.muted,
    fontSize: 11,
    textAlign: 'center',
    lineHeight: 16,
  },
  biometricButton: {
    marginTop: 7,
    backgroundColor: COLORS.primary,
    borderRadius: 23,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  biometricButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  sheetFooter: {
    padding: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'center',
    gap: 10,
  },
  sheetFooterText: {
    color: COLORS.outline,
    fontSize: 9,
    textAlign: 'center',
  },
  doneButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },
  doneButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '800',
  },

    viewToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 3,
    gap: 3,
  },
  viewToggleButton: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 17,
  },
  viewToggleButtonActive: {
    backgroundColor: COLORS.primary,
  },
  viewToggleText: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  viewToggleTextActive: {
    color: COLORS.white,
  },
  passContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 25,
    paddingBottom: 30,
  },
  passHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },
  passIcon: {
    fontSize: 42,
    marginBottom: 10,
  },
  passTitle: {
    color: COLORS.text,
    fontSize: 23,
    fontWeight: '900',
  },
  passSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
  },
  passEmptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#64461E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  passEmptyIcon: {
    fontSize: 38,
    marginBottom: 14,
  },
  passEmptyTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
  },
  passEmptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 9,
  },
  passBackButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 25,
    paddingHorizontal: 25,
    paddingVertical: 13,
    marginTop: 22,
  },
  passBackButtonText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
  },
  passDemoNote: {
    color: COLORS.outline,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 20,
  },

    passConfirmationHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },
  passConfirmationIcon: {
    width: 52,
    height: 52,
    lineHeight: 52,
    textAlign: 'center',
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: COLORS.primaryLight,
    color: COLORS.primary,
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 12,
  },
  passConfirmationTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  passConfirmationSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },
  pickupPassCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
    shadowColor: '#64461E',
    shadowOpacity: 0.08,
    shadowRadius: 10,
  },
  passTicketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  passMerchantInfo: {
    flex: 1,
    paddingRight: 8,
  },
  passSectionLabel: {
    color: COLORS.orange,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 5,
  },
  passMerchantName: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
  },
  passAddress: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },
  passBagBadge: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  passBagBadgeText: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '900',
  },
  passSummaryBox: {
    backgroundColor: COLORS.surfaceLow,
    borderRadius: 13,
    padding: 13,
    marginTop: 15,
  },
  passReservationId: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1,
  },
  passTotal: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 8,
  },
  passPaymentMethod: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },
  passCollectionBox: {
    marginTop: 17,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  passCollectionTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '800',
  },
  passCollectionDescription: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },
  passQrSection: {
    alignItems: 'center',
    paddingTop: 20,
  },
  passQrTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '900',
  },
  passQrDescription: {
    color: COLORS.outline,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 13,
  },
  qrGrid: {
    backgroundColor: COLORS.white,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
  },
  qrRow: {
    flexDirection: 'row',
  },
  qrCell: {
    width: 10,
    height: 10,
    backgroundColor: COLORS.white,
  },
  qrCellFilled: {
    backgroundColor: COLORS.text,
  },
  passPinLabel: {
    color: COLORS.outline,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 17,
  },
  passPin: {
    color: COLORS.text,
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    paddingHorizontal: 17,
    paddingVertical: 9,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
    overflow: 'hidden',
    marginTop: 7,
  },
  passPinNote: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 7,
  },
  passActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 20,
  },
  passDirectionButton: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 25,
    paddingVertical: 13,
    alignItems: 'center',
  },
  passActionText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '800',
  },
  passWalletButton: {
    flex: 1,
    backgroundColor: '#000000',
    borderRadius: 25,
    paddingVertical: 13,
    alignItems: 'center',
  },
  passWalletButtonText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '800',
  },

  screen10Header: { 
    alignItems: 'center',
    marginBottom: 14 
  },
  screen10HeaderTitle: { 
    color: COLORS.text, 
    fontSize: 19, 
    fontWeight: '900', 
    textAlign: 'center' 
  },
  screen10Reservation: { 
    color: COLORS.orange, 
    fontSize: 19, 
    fontWeight: '900', 
    marginTop: 7 
  },
  screen10HeaderHint: { 
    color: COLORS.muted, 
    fontSize: 11, 
    textAlign: 'center', 
    marginTop: 5 
  },
  screen10Card: { 
    backgroundColor: COLORS.white, 
    borderRadius: 18, 
    padding: 15, 
    marginBottom: 12, 
    borderWidth: 1, 
    borderColor: COLORS.border, 
    elevation: 2 
  },
  screen10QrTitle: { 
    color: COLORS.text, 
    fontSize: 15, 
    fontWeight: '900', 
    textAlign: 'center', 
    marginBottom: 12 
  },
  screen10Pin: { 
    color: COLORS.text, 
    fontSize: 13, 
    fontWeight: '900', 
    marginTop: 10 
  },
  screen10SmallNote: { 
    color: COLORS.outline, 
    fontSize: 9, 
    textAlign: 'center', 
    marginTop: 5 
  },
  screen10StatusRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginTop: 18 
  },
  screen10StatusStep: { 
    flex: 1, 
    alignItems: 'center' 
  },
  screen10StatusDot: { 
    width: 29, 
    height: 29, 
    borderRadius: 15, 
    backgroundColor: COLORS.surface, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  screen10StatusDotActive: { 
    backgroundColor: COLORS.primary 
  },
  screen10StatusDotText: { 
    color: COLORS.primary, 
    fontSize: 12, 
    fontWeight: '900' 
  },
  screen10StatusLabel: { 
    color: COLORS.muted, 
    fontSize: 9, 
    textAlign: 'center', 
    marginTop: 5 
  },
  screen10StatusNote: { 
    color: COLORS.outline, 
    fontSize: 9, 
    textAlign: 'center', 
    marginTop: 10 
  },
  screen10MerchantTop: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 10 
  },
  screen10MerchantIcon: { 
    width: 42, 
    height: 42, 
    borderRadius: 10, 
    backgroundColor: COLORS.surface, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  screen10SectionTitle: { 
    color: COLORS.text, 
    fontSize: 14, 
    fontWeight: '900' 
  },
  screen10Muted: { 
    color: COLORS.muted, 
    fontSize: 10, 
    lineHeight: 15, 
    marginTop: 3 
  },
  screen10Distance: { 
    color: COLORS.primary, 
    fontSize: 10, 
    fontWeight: '800' 
  },
  screen10PickupWindow: { 
    backgroundColor: COLORS.surfaceLow, 
    borderRadius: 11, 
    padding: 11, 
    marginTop: 13 
  },
  screen10PickupLabel: { 
    color: COLORS.orange, 
    fontSize: 9, 
    fontWeight: '900', 
    letterSpacing: 0.8 
  },
  screen10PickupValue: { 
    color: COLORS.text, 
    fontSize: 12, 
    fontWeight: '800', 
    marginTop: 4 
  },
  screen10ActionRow: { 
    flexDirection: 'row', 
    gap: 8, 
    marginTop: 11 
  },
  screen10SecondaryButton: { 
    flex: 1, 
    backgroundColor: COLORS.surface, 
    borderRadius: 20, 
    paddingVertical: 11, 
    alignItems: 'center' 
  },
  screen10ButtonText: { 
    color: COLORS.text, 
    fontSize: 10, 
    fontWeight: '800' 
  },
  screen10PurchasedHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 8 
  },
  screen10DemoTag: { color: COLORS.orange, 
    backgroundColor: COLORS.orangeLight, 
    borderRadius: 12, 
    paddingHorizontal: 8, 
    paddingVertical: 4, 
    fontSize: 8, 
    fontWeight: '900' 
  },
  screen10PurchasedItem: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 9, 
    paddingVertical: 10, 
    borderBottomWidth: 1, 
    borderBottomColor: COLORS.border 
  },
  screen10ItemIcon: { 
    width: 42, 
    height: 42, 
    borderRadius: 9, 
    backgroundColor: COLORS.surface, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  screen10ItemName: { 
    color: COLORS.text, 
    fontSize: 11, 
    fontWeight: '800' 
  },
  screen10ItemPrice: { 
    color: COLORS.orange, 
    fontSize: 12, 
    fontWeight: '900' 
  },
  screen10ReceiptLine: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 9 
  },
  screen10ReceiptValue: { 
    color: COLORS.text, 
    fontSize: 10, 
    fontWeight: '700' 
  },
  screen10ReceiptTotalLabel: { 
    color: COLORS.text, 
    fontSize: 11, 
    fontWeight: '900', 
    flex: 1 
  },
  screen10ReceiptTotal: { 
    color: COLORS.primary, 
    fontSize: 16, 
    fontWeight: '900' 
  },
  screen10ReceiptDisclaimer: { 
    color: COLORS.outline, 
    fontSize: 9, 
    marginTop: 9 
  },
  screen10ImpactCard: { 
    backgroundColor: COLORS.primary, 
    borderRadius: 17, 
    padding: 16, 
    marginBottom: 11 
  },
  screen10ImpactTitle: { 
    color: COLORS.white, 
    fontSize: 14, 
    fontWeight: '900' 
  },
  screen10ImpactText: { color: COLORS.white, 
    fontSize: 10, 
    lineHeight: 16, 
    marginTop: 7 
  },
  screen10ImpactFoot: { 
    color: '#D5E8D9', 
    fontSize: 9, 
    fontWeight: '800', 
    marginTop: 9 
  },
  screen10Cancellation: { 
    backgroundColor: COLORS.surface, 
    borderRadius: 12, 
    padding: 12, 
    marginBottom: 12 
  },
  screen10CalendarButton: { 
    backgroundColor: COLORS.orange, 
    borderRadius: 25, 
    paddingVertical: 14, 
    alignItems: 'center', 
    marginBottom: 9 
  },
  screen10CalendarText: { 
    color: COLORS.white, 
    fontSize: 11, 
    fontWeight: '900' 
  },
  screen10BottomActions: { 
    flexDirection: 'row', 
    gap: 9 
  },
  screen10BottomButton: { 
    flex: 1, 
    backgroundColor: COLORS.white, 
    borderRadius: 22, 
    paddingVertical: 13, 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  screen10BottomButtonText: { 
    color: COLORS.text, 
    fontSize: 10, 
    fontWeight: '800' 
  },

});
