import { useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const COLORS = {
  background: '#181817',
  card: '#242421',
  cream: '#F5F1E8',
  muted: '#A6A197',
  amber: '#F4A259',
};

const timeSlots = ['12:00 PM', '12:30 PM', '1:00 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];

function toLocalDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

function generateReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `CRAVE-${stamp}-${random}`;
}

export default function ReservationScreen({
  reservations = [],
  onCreateReservation,
  onCancelReservation,
  onReturnHome,
  isAuthenticated = false,
  customer = null,
  isLoading = false,
  errorMessage = '',
  onRetry,
}) {
  const [view, setView] = useState('form');
  const [confirmation, setConfirmation] = useState(null);
  const [date, setDate] = useState('');
  const [guests, setGuests] = useState(null);
  const [time, setTime] = useState('');
  const [name, setName] = useState(customer?.name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [request, setRequest] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const dateOptions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Array.from({ length: 14 }, (_, index) => {
      const option = new Date(today);
      option.setDate(today.getDate() + index);
      return {
        key: toLocalDateKey(option),
        day: option.toLocaleDateString('en-IN', { weekday: 'short' }),
        number: option.getDate(),
        month: option.toLocaleDateString('en-IN', { month: 'short' }),
      };
    });
  }, []);

  const validate = () => {
    const nextErrors = {};

    if (!date) nextErrors.date = 'Please select a reservation date.';
    if (!guests) nextErrors.guests = 'Please select the number of guests.';
    if (!time) nextErrors.time = 'Please select an available time.';
    if (name.trim().length < 2) nextErrors.name = 'Enter your full name.';

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      nextErrors.phone = 'Enter a valid phone number.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const confirmReservation = async () => {
    if (!validate()) return;

    setSubmitting(true);
    setSubmitError('');

    const reservation = {
      id: generateReference(),
      date,
      guests,
      time,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      request: request.trim(),
      status: 'Demo reservation',
      createdAt: new Date().toISOString(),
    };

    try {
      const created = await onCreateReservation(reservation);
      setConfirmation(created || reservation);
      setView('confirmation');
    } catch (error) {
      setSubmitError(error?.errors?.join(' ') || error?.message || 'Failed to create reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setDate('');
    setGuests(null);
    setTime('');
    setName('');
    setPhone('');
    setEmail('');
    setRequest('');
    setErrors({});
  };

  const cancelReservation = (reservation) => {
    const isDemo = reservation.status === 'Demo reservation';
    Alert.alert(
      'Cancel reservation?',
      `Cancel the ${isDemo ? 'demo reservation' : 'reservation'} for ${formatDate(reservation.date)} at ${reservation.time}?`,
      [
        { text: 'Keep it', style: 'cancel' },
        {
          text: 'Cancel Reservation',
          style: 'destructive',
          onPress: async () => {
            try {
              await onCancelReservation(reservation.id);
            } catch (error) {
              setSubmitError(error?.message || 'Unable to cancel reservation.');
            }
          },
        },
      ]
    );
  };

  if (view === 'confirmation' && confirmation) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.confirmationContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.confirmationIcon}><Text style={styles.confirmationIconText}>✓</Text></View>
        <Text style={styles.confirmationEyebrow}>{isAuthenticated ? 'ACCOUNT RESERVATION REQUEST' : 'LOCAL DEMO RESERVATION'}</Text>
        <Text style={styles.confirmationTitle}>Reservation details saved</Text>
        <Text style={styles.confirmationNote}>
          {isAuthenticated
            ? 'Your reservation is pending restaurant confirmation.'
            : 'This is a locally stored demo. It has not been sent to a restaurant.'}
        </Text>

        <View style={styles.confirmationCard}>
          <Text style={styles.referenceLabel}>BOOKING REFERENCE</Text>
          <Text style={styles.reference}>{confirmation.reference || confirmation.id}</Text>

          <View style={styles.confirmationDivider} />
          <Text style={styles.detailLabel}>Date</Text>
          <Text style={styles.detailValue}>{formatDate(confirmation.date)}</Text>

          <Text style={styles.detailLabel}>Time</Text>
          <Text style={styles.detailValue}>{confirmation.time}</Text>

          <Text style={styles.detailLabel}>Guests</Text>
          <Text style={styles.detailValue}>{confirmation.guests} {confirmation.guests === 1 ? 'guest' : 'guests'}</Text>

          <View style={styles.confirmationDivider} />
          <Text style={styles.detailLabel}>Customer</Text>
          <Text style={styles.detailValue}>{confirmation.name}</Text>
          <Text style={styles.detailSubValue}>{confirmation.phone}</Text>
          <Text style={styles.detailSubValue}>{confirmation.email}</Text>
          {confirmation.request ? <Text style={styles.detailSubValue}>“{confirmation.request}”</Text> : null}
        </View>

        <Pressable
          style={styles.primaryButton}
          onPress={() => {
            resetForm();
            setConfirmation(null);
            setView('form');
          }}
        >
          <Text style={styles.primaryButtonText}>RETURN TO RESERVATION</Text>
        </Pressable>
        <Pressable
          style={[styles.primaryButton, { backgroundColor: COLORS.cream }]}
          onPress={onReturnHome}
        >
          <Text style={[styles.primaryButtonText, { color: COLORS.background }]}>RETURN TO HOME</Text>
        </Pressable>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.screenHeader}>
        <View>
          <Text style={styles.logo}>CRAVE<Text style={styles.dot}>.</Text></Text>
          <Text style={styles.subtitle}>TABLE RESERVATION</Text>
        </View>
        <View style={styles.segmentedControl}>
          <Pressable
            style={[styles.segment, view === 'form' && styles.segmentActive]}
            onPress={() => setView('form')}
          >
            <Text style={[styles.segmentText, view === 'form' && styles.segmentTextActive]}>New</Text>
          </Pressable>
          <Pressable
            style={[styles.segment, view === 'list' && styles.segmentActive]}
            onPress={() => setView('list')}
          >
            <Text style={[styles.segmentText, view === 'list' && styles.segmentTextActive]}>My Reservations</Text>
          </Pressable>
        </View>
      </View>

      {view === 'list' ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.reservationList}
        >
          {reservations.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>▣</Text>
              <Text style={styles.emptyTitle}>No reservations yet</Text>
              <Text style={styles.emptyText}>Create a demo reservation to see it here.</Text>
              <Pressable style={styles.secondaryButton} onPress={() => setView('form')}>
                <Text style={styles.secondaryButtonText}>Make a reservation</Text>
              </Pressable>
            </View>
          ) : (
            reservations.map((reservation) => (
              <View key={reservation.id} style={styles.reservationCard}>
                <View style={styles.reservationCardHeader}>
                  <View>
                    <Text style={styles.reservationDate}>{formatDate(reservation.date)}</Text>
                    <Text style={styles.reservationTime}>{reservation.time} · {reservation.guests} {reservation.guests === 1 ? 'guest' : 'guests'}</Text>
                  </View>
                  <Text style={reservation.status === 'Cancelled' ? styles.statusCancelled : styles.statusDemo}>
                    {reservation.status}
                  </Text>
                </View>

                <View style={styles.reservationDivider} />
                <Text style={styles.reservationName}>{reservation.name}</Text>
                <Text style={styles.reservationSubtext}>{reservation.phone}</Text>
                <Text style={styles.reservationSubtext}>{reservation.email}</Text>
                {reservation.request ? <Text style={styles.reservationRequest}>“{reservation.request}”</Text> : null}
                <Text style={styles.reservationReference}>{reservation.reference || reservation.id}</Text>

                {reservation.status !== 'Cancelled' ? (
                  <Pressable
                    style={styles.cancelButton}
                    onPress={() => cancelReservation(reservation)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel Reservation</Text>
                  </Pressable>
                ) : null}
              </View>
            ))
          )}
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>Reserve your table</Text>
          <Text style={styles.sectionSubtitle}>Choose a date and time that suits you.</Text>

          <Text style={styles.fieldLabel}>Date</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateList}>
            {dateOptions.map((option) => (
              <Pressable
                key={option.key}
                style={[styles.dateChip, date === option.key && styles.optionChipActive]}
                onPress={() => setDate(option.key)}
              >
                <Text style={[styles.dateDay, date === option.key && styles.optionTextActive]}>{option.day}</Text>
                <Text style={[styles.dateNumber, date === option.key && styles.optionTextActive]}>{option.number}</Text>
                <Text style={[styles.dateMonth, date === option.key && styles.optionTextActive]}>{option.month}</Text>
              </Pressable>
            ))}
          </ScrollView>
          {errors.date ? <Text style={styles.errorText}>{errors.date}</Text> : null}

          <Text style={styles.fieldLabel}>Guests</Text>
          <View style={styles.optionGrid}>
            {Array.from({ length: 8 }, (_, index) => index + 1).map((count) => (
              <Pressable
                key={count}
                style={[styles.optionChip, guests === count && styles.optionChipActive]}
                onPress={() => setGuests(count)}
              >
                <Text style={[styles.optionText, guests === count && styles.optionTextActive]}>{count}</Text>
              </Pressable>
            ))}
          </View>
          {errors.guests ? <Text style={styles.errorText}>{errors.guests}</Text> : null}

          <Text style={styles.fieldLabel}>Available time</Text>
          <View style={styles.optionGrid}>
            {timeSlots.map((slot) => (
              <Pressable
                key={slot}
                style={[styles.timeChip, time === slot && styles.optionChipActive]}
                onPress={() => setTime(slot)}
              >
                <Text style={[styles.optionText, time === slot && styles.optionTextActive]}>{slot}</Text>
              </Pressable>
            ))}
          </View>
          {errors.time ? <Text style={styles.errorText}>{errors.time}</Text> : null}

          <View style={styles.divider} />
          <Text style={styles.fieldLabel}>Customer details</Text>

          <TextInput
            style={[styles.input, errors.name && styles.inputError]}
            placeholder="Full name"
            placeholderTextColor={COLORS.muted}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

          <TextInput
            style={[styles.input, errors.phone && styles.inputError]}
            placeholder="Phone number"
            placeholderTextColor={COLORS.muted}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
          {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Email address"
            placeholderTextColor={COLORS.muted}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

          <TextInput
            style={[styles.input, styles.requestInput]}
            placeholder="Special request (optional)"
            placeholderTextColor={COLORS.muted}
            value={request}
            onChangeText={setRequest}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.demoNotice}>Demo only — details remain on this device and are not sent to a restaurant.</Text>

          <Pressable style={styles.primaryButton} onPress={confirmReservation} disabled={submitting}>
            <Text style={styles.primaryButtonText}>
              {submitting ? 'SUBMITTING...' : 'CONFIRM DEMO RESERVATION'}
            </Text>
          </Pressable>
          {submitError ? <Text style={styles.errorText}>{submitError}</Text> : null}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  screenHeader: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  logo: {
    color: COLORS.cream,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
  },
  dot: {
    color: COLORS.amber,
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 4,
    marginTop: 18,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 9,
  },
  segmentActive: {
    backgroundColor: COLORS.amber,
  },
  segmentText: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: COLORS.background,
  },
  formContent: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 35,
  },
  heading: {
    color: COLORS.cream,
    fontSize: 34,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 24,
  },
  fieldLabel: {
    color: COLORS.cream,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 18,
    marginBottom: 10,
  },
  dateList: {
    paddingRight: 4,
  },
  dateChip: {
    width: 70,
    height: 92,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#45443F',
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  dateDay: {
    color: COLORS.muted,
    fontSize: 10,
  },
  dateNumber: {
    color: COLORS.cream,
    fontSize: 23,
    fontWeight: '800',
    marginVertical: 2,
  },
  dateMonth: {
    color: COLORS.muted,
    fontSize: 10,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  optionChip: {
    minWidth: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#45443F',
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  timeChip: {
    minWidth: 82,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#45443F',
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 8,
  },
  optionChipActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  optionText: {
    color: COLORS.cream,
    fontSize: 12,
    fontWeight: '700',
  },
  optionTextActive: {
    color: COLORS.background,
  },
  divider: {
    height: 1,
    backgroundColor: '#45443F',
    marginTop: 20,
  },
  input: {
    height: 52,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    color: COLORS.cream,
    paddingHorizontal: 15,
    marginBottom: 8,
  },
  inputError: {
    borderWidth: 1,
    borderColor: '#D66A5F',
  },
  requestInput: {
    height: 90,
    paddingTop: 14,
  },
  errorText: {
    color: '#E79282',
    fontSize: 11,
    marginTop: 2,
    marginBottom: 6,
  },
  demoNotice: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
    marginVertical: 12,
  },
  primaryButton: {
    height: 54,
    borderRadius: 12,
    backgroundColor: COLORS.amber,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    color: COLORS.background,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  confirmationContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 45,
    paddingBottom: 35,
  },
  confirmationIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.amber,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  confirmationIconText: {
    color: COLORS.background,
    fontSize: 30,
    fontWeight: '800',
  },
  confirmationEyebrow: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  confirmationTitle: {
    color: COLORS.cream,
    fontSize: 26,
    fontWeight: '800',
    marginTop: 8,
  },
  confirmationNote: {
    color: COLORS.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 20,
  },
  confirmationCard: {
    width: '100%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
  },
  referenceLabel: {
    color: COLORS.muted,
    fontSize: 9,
    letterSpacing: 1.5,
  },
  reference: {
    color: COLORS.amber,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 5,
  },
  confirmationDivider: {
    height: 1,
    backgroundColor: '#45443F',
    marginVertical: 14,
  },
  detailLabel: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 8,
  },
  detailValue: {
    color: COLORS.cream,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 3,
  },
  detailSubValue: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  reservationList: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 35,
  },
  reservationCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  reservationCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  reservationDate: {
    color: COLORS.cream,
    fontSize: 16,
    fontWeight: '800',
  },
  reservationTime: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 5,
  },
  statusDemo: {
    color: COLORS.amber,
    backgroundColor: '#443B30',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    overflow: 'hidden',
    fontSize: 9,
    fontWeight: '800',
  },
  statusCancelled: {
    color: '#E79282',
    backgroundColor: '#46312F',
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 5,
    overflow: 'hidden',
    fontSize: 9,
    fontWeight: '800',
  },
  reservationDivider: {
    height: 1,
    backgroundColor: '#45443F',
    marginVertical: 12,
  },
  reservationName: {
    color: COLORS.cream,
    fontSize: 14,
    fontWeight: '700',
  },
  reservationSubtext: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },
  reservationRequest: {
    color: COLORS.cream,
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 10,
  },
  reservationReference: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 12,
  },
  cancelButton: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#8B5B54',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  cancelButtonText: {
    color: '#E79282',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 110,
  },
  emptyIcon: {
    color: COLORS.amber,
    fontSize: 42,
    marginBottom: 12,
  },
  emptyTitle: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: '800',
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 7,
  },
  secondaryButton: {
    borderRadius: 10,
    backgroundColor: COLORS.amber,
    paddingHorizontal: 18,
    paddingVertical: 12,
    marginTop: 18,
  },
  secondaryButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '800',
  },
});
