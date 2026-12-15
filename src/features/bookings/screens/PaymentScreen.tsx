import { useEffect, useState } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getCarById } from '../../cars/carService';
import type { Car } from '../../cars/carService';
import { CAR_DATA_SOURCE } from '../../cars/carDataSource';
import type { RootStackParamList } from '../../../navigation/RootNavigator';
import { createConfirmedBooking } from '../bookingService';
import { bookingServiceFee, calculateBookingTotal } from '../pricing';
import { validateCard, type CardErrors } from '../cardValidation';

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

type PaymentMethod = 'card' | 'paypal' | 'applePay';
const defaultRentalDays = 6;
const dayInMs = 24 * 60 * 60 * 1000;

export default function PaymentScreen({ navigation, route }: Props) {
  const passedCar = route.params?.car;
  const carId = route.params?.carId;
  const [car, setCar] = useState<Car | null>(passedCar ?? null);
  const [loading, setLoading] = useState(!passedCar);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [paying, setPaying] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardErrors, setCardErrors] = useState<CardErrors>({});
  const [idempotencyKey] = useState(
    () => `payment-${Date.now()}-${Math.floor(Math.random() * 1_000_000)}`
  );
  // Use the dates picked on CarDetails; fall back to a demo period when none were passed.
  const [startDate] = useState(() =>
    route.params?.startDate ? new Date(route.params.startDate) : new Date()
  );
  const [endDate] = useState(() => {
    if (route.params?.endDate) return new Date(route.params.endDate);
    const date = new Date();
    date.setDate(date.getDate() + defaultRentalDays);
    return date;
  });
  // A booking that starts and ends on the same day counts as one day.
  const duration = endDate.getTime() - startDate.getTime();
  const rentalDays =
    duration > 0 ? Math.max(1, Math.ceil(duration / dayInMs)) : 0;
  const insuranceName = route.params?.insuranceName ?? 'No cover';
  const insurancePricePerDay = route.params?.insurancePricePerDay ?? 0;

  useEffect(() => {
    if (passedCar) return;

    let active = true;

    async function loadCar() {
      try {
        const result = await getCarById(carId ?? '1');
        if (active) setCar(result);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadCar();
    return () => {
      active = false;
    };
  }, [carId, passedCar]);

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color="#6266e9" />
      </SafeAreaView>
    );
  }

  if (!car) {
    return (
      <SafeAreaView style={styles.loading}>
        <Text style={styles.error}>The selected car could not be found.</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backLink}>Go back</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const subtotal = car.pricePerDay * rentalDays;
  const bookingCar = car;
  const total = calculateBookingTotal(
    car.pricePerDay,
    rentalDays,
    insurancePricePerDay
  );

  async function handleSimulatedPayment() {
    if (paying) return;
    setBookingError(null);

    if (paymentMethod === 'card') {
      const errors = validateCard({
        number: cardNumber,
        expiry: cardExpiry,
        cvc: cardCvc,
      });
      setCardErrors(errors);
      if (Object.keys(errors).length > 0) return;
    } else {
      setCardErrors({});
    }

    setPaying(true);
    try {
      const booking = await createConfirmedBooking({
        idempotencyKey,
        source: CAR_DATA_SOURCE,
        car: bookingCar,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        insuranceName,
        insurancePricePerDay,
      });
      navigation.replace('BookingConfirmation', {
        car: bookingCar,
        startDate: booking.startDate,
        endDate: booking.endDate,
        bookingId: booking.id,
        total: booking.total,
        insuranceName: booking.insuranceName,
      });
    } catch (cause) {
      setBookingError(
        cause instanceof Error ? cause.message : 'Could not confirm this booking.'
      );
    } finally {
      setPaying(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Go back" onPress={() => navigation.goBack()} hitSlop={12}>
          <Text style={styles.backArrow}>‹</Text>
        </Pressable>
        <Text style={styles.headerTitle}>Payment</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.carSummary}>
          <Image
            source={car.image ?? require('../../map/assets/car-placeholder.png')}
            style={styles.carImage}
            resizeMode={car.image ? 'cover' : 'contain'}
          />
          <View style={styles.carInfo}>
            <Text numberOfLines={1} style={styles.carName}>{car.name}</Text>
            <Text style={styles.carPrice}>{car.pricePerDay} kr/day</Text>
            <Text style={styles.dateText}>
              {formatDate(startDate)} - {formatDate(endDate)} ({rentalDays} {rentalDays === 1 ? 'day' : 'days'})
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.methodsCard}>
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: paymentMethod === 'card' }}
            onPress={() => setPaymentMethod('card')}
            style={styles.cardMethod}
          >
            <View style={styles.methodTitleRow}>
              <Radio selected={paymentMethod === 'card'} />
              <Text style={styles.methodIcon}>▰</Text>
              <Text style={styles.methodTitle}>Credit or Debit Card</Text>
            </View>
            {paymentMethod === 'card' && (
              <View style={styles.cardFields}>
                <Text style={styles.fieldLabel}>Card Number</Text>
                <TextInput
                  accessibilityLabel="Card number"
                  keyboardType="number-pad"
                  maxLength={23}
                  placeholder="1234 5678 9012 3456"
                  placeholderTextColor="#b9bdc7"
                  style={[styles.input, !!cardErrors.number && styles.inputError]}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                />
                {!!cardErrors.number && <Text style={styles.fieldError}>{cardErrors.number}</Text>}
                <View style={styles.smallFieldsRow}>
                  <View style={styles.smallField}>
                    <Text style={styles.fieldLabel}>Expiry Date</Text>
                    <TextInput
                      accessibilityLabel="Expiry date"
                      keyboardType="numbers-and-punctuation"
                      maxLength={7}
                      placeholder="MM / YY"
                      placeholderTextColor="#b9bdc7"
                      style={[styles.input, !!cardErrors.expiry && styles.inputError]}
                      value={cardExpiry}
                      onChangeText={setCardExpiry}
                    />
                    {!!cardErrors.expiry && <Text style={styles.fieldError}>{cardErrors.expiry}</Text>}
                  </View>
                  <View style={styles.smallField}>
                    <Text style={styles.fieldLabel}>CVC</Text>
                    <TextInput
                      accessibilityLabel="CVC"
                      keyboardType="number-pad"
                      maxLength={4}
                      placeholder="123"
                      placeholderTextColor="#b9bdc7"
                      secureTextEntry
                      style={[styles.input, !!cardErrors.cvc && styles.inputError]}
                      value={cardCvc}
                      onChangeText={setCardCvc}
                    />
                    {!!cardErrors.cvc && <Text style={styles.fieldError}>{cardErrors.cvc}</Text>}
                  </View>
                </View>
              </View>
            )}
          </Pressable>
          <PaymentMethodRow
            label="PayPal"
            mark="ℙ"
            selected={paymentMethod === 'paypal'}
            onPress={() => setPaymentMethod('paypal')}
          />
          <PaymentMethodRow
            label="Pay"
            mark="●"
            selected={paymentMethod === 'applePay'}
            onPress={() => setPaymentMethod('applePay')}
          />
        </View>

        <View style={styles.orderSummary}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <SummaryRow
            label={`${car.pricePerDay} kr x ${rentalDays} ${rentalDays === 1 ? 'day' : 'days'}`}
            value={`${subtotal} kr`}
          />
          {insurancePricePerDay > 0 && (
            <SummaryRow
              label={`${insuranceName} (${insurancePricePerDay} kr x ${rentalDays} ${rentalDays === 1 ? 'day' : 'days'})`}
              value={`${insurancePricePerDay * rentalDays} kr`}
            />
          )}
          <SummaryRow label="Service fee" value={`${bookingServiceFee} kr`} />
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total (DKK)</Text>
            <Text style={styles.totalAmount}>{total} kr</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        {bookingError && <Text style={styles.error}>{bookingError}</Text>}
        <Text style={styles.demoNotice}>Demo payment — no money is charged.</Text>
        <Pressable
          accessibilityRole="button"
          disabled={paying || rentalDays === 0}
          onPress={handleSimulatedPayment}
          style={({ pressed }) => [
            styles.payButton,
            (pressed || paying) && styles.pressed,
          ]}
        >
          <Text style={styles.payButtonText}>
            {paying ? 'Confirming booking…' : 'Pay Now  ♙'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function formatDate(date: Date) {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function Radio({ selected }: { selected: boolean }) {
  return <View style={[styles.radio, selected && styles.radioSelected]} />;
}

function PaymentMethodRow({
  label,
  mark,
  selected,
  onPress,
}: {
  label: string;
  mark: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.methodRow}
    >
      <Radio selected={selected} />
      <Text style={[styles.paymentMark, label === 'PayPal' && styles.paypalMark]}>{mark}</Text>
      <Text style={[styles.methodTitle, selected && styles.selectedMethodText]}>{label}</Text>
    </Pressable>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#ffffff' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: '#ffffff' },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backArrow: { width: 32, fontSize: 34, lineHeight: 38, color: '#17191f' },
  headerTitle: { fontSize: 27, fontWeight: '700', color: '#17191f' },
  headerSpacer: { width: 32 },
  content: { paddingHorizontal: 20, paddingBottom: 16 },
  carSummary: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12, marginBottom: 18 },
  carImage: {
    width: 118,
    height: 64,
    borderRadius: 9,
    backgroundColor: '#e8eaf0',
  },
  carInfo: { flex: 1, gap: 4 },
  carName: { fontSize: 13, fontWeight: '700', color: '#17191f' },
  carPrice: { fontSize: 14, fontWeight: '700', color: '#6266e9' },
  dateText: { fontSize: 11, color: '#8990a0' },
  sectionTitle: { marginBottom: 14, fontSize: 18, fontWeight: '700', color: '#17191f' },
  methodsCard: { overflow: 'hidden', borderWidth: 1, borderColor: '#c9ced8', borderRadius: 16 },
  cardMethod: { paddingHorizontal: 11, paddingTop: 11, paddingBottom: 10 },
  methodTitleRow: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 12 },
  radio: { width: 19, height: 19, borderRadius: 10, borderWidth: 2, borderColor: '#20232a' },
  radioSelected: { borderColor: '#6266e9', backgroundColor: '#6266e9' },
  methodIcon: { fontSize: 21, fontWeight: '700', color: '#6266e9' },
  methodTitle: { fontSize: 13, fontWeight: '600', color: '#25282d' },
  selectedMethodText: { color: '#6266e9' },
  cardFields: { gap: 5, marginTop: 13 },
  fieldLabel: { marginBottom: 3, fontSize: 11, color: '#49505d' },
  input: { height: 30, paddingHorizontal: 9, borderRadius: 6, backgroundColor: '#f0f1f4', fontSize: 12, color: '#20232a' },
  smallFieldsRow: { flexDirection: 'row', gap: 16, marginTop: 3 },
  smallField: { flex: 1 },
  methodRow: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 11, borderTopWidth: 1, borderColor: '#c9ced8' },
  paymentMark: { width: 20, textAlign: 'center', fontSize: 19, fontWeight: '700', color: '#17191f' },
  paypalMark: { color: '#6266e9' },
  orderSummary: { gap: 13, marginTop: 23 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 12, color: '#8990a0' },
  summaryValue: { fontSize: 12, color: '#8990a0' },
  divider: { height: 1, backgroundColor: '#c9ced8' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#17191f' },
  totalAmount: { fontSize: 16, fontWeight: '700', color: '#17191f' },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, backgroundColor: '#ffffff' },
  payButton: { height: 49, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#6266e9' },
  pressed: { opacity: 0.78 },
  payButtonText: { color: '#ffffff', fontSize: 17, fontWeight: '700' },
  error: { color: '#991b1b', fontSize: 16 },
  inputError: { borderWidth: 1, borderColor: '#dc2626' },
  fieldError: { color: '#dc2626', fontSize: 11 },
  demoNotice: { color: '#8990a0', fontSize: 11, marginBottom: 6, textAlign: 'center' },
  backLink: { color: '#6266e9', fontSize: 16, fontWeight: '600' },
});
