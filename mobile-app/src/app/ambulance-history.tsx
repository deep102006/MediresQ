
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

type Trip = {
  id: string;
  type: string;
  pickup: string;
  hospital: string;
  date: string;
  time: string;
  status: 'Completed' | 'Cancelled';
  priority: 'High' | 'Medium';
};

const sampleTrips: Trip[] = [
  {
    id: 'MRQ-1021',
    type: 'Medical Emergency',
    pickup: 'Model Town, Phagwara',
    hospital: 'City Hospital',
    date: '28 Nov 2026',
    time: '10:35 AM',
    status: 'Completed',
    priority: 'High',
  },
  {
    id: 'MRQ-1018',
    type: 'Road Accident',
    pickup: 'Lovely Professional University',
    hospital: 'Civil Hospital, Phagwara',
    date: '26 Nov 2026',
    time: '04:20 PM',
    status: 'Completed',
    priority: 'High',
  },
  {
    id: 'MRQ-1015',
    type: 'Medical Assistance',
    pickup: 'G.T. Road, Phagwara',
    hospital: 'City Hospital',
    date: '24 Nov 2026',
    time: '11:15 AM',
    status: 'Completed',
    priority: 'Medium',
  },
  {
    id: 'MRQ-1012',
    type: 'Emergency Transport',
    pickup: 'Urban Estate, Phagwara',
    hospital: 'Civil Hospital',
    date: '21 Nov 2026',
    time: '08:45 PM',
    status: 'Cancelled',
    priority: 'Medium',
  },
  {
    id: 'MRQ-1009',
    type: 'Medical Emergency',
    pickup: 'Hoshiarpur Road, Phagwara',
    hospital: 'City Hospital',
    date: '19 Nov 2026',
    time: '02:10 PM',
    status: 'Completed',
    priority: 'High',
  },
];

type Filter = 'All' | 'Completed' | 'Cancelled';

export default function AmbulanceHistoryScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? 'rgba(27,48,64,0.78)' : 'rgba(255,255,255,0.57)',
    cardInner: isDark ? 'rgba(27,48,64,0.48)' : 'rgba(255,255,255,0.35)',
    text: isDark ? '#F3F7FA' : '#142635',
    muted: isDark ? '#A9BBC9' : '#52677A',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    primary: isDark ? '#35A9B8' : '#087F91',
  };

  const filteredTrips = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sampleTrips.filter((trip) => {
      const matchesFilter =
        filter === 'All' || trip.status === filter;

      const matchesSearch =
        !query ||
        trip.id.toLowerCase().includes(query) ||
        trip.type.toLowerCase().includes(query) ||
        trip.pickup.toLowerCase().includes(query) ||
        trip.hospital.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [search, filter]);

  const completedCount = sampleTrips.filter(
    (trip) => trip.status === 'Completed'
  ).length;

  const cancelledCount = sampleTrips.filter(
    (trip) => trip.status === 'Cancelled'
  ).length;

  const showTripDetails = (trip: Trip) => {
    Alert.alert(
      `Trip ${trip.id}`,
      `Emergency: ${trip.type}\n\nPickup: ${trip.pickup}\n\nHospital: ${trip.hospital}\n\nDate: ${trip.date}\nTime: ${trip.time}\n\nStatus: ${trip.status}\nPriority: ${trip.priority}\n\nSample trip record.`
    );
  };

  const GlassCard = ({
    children,
    style,
    contentStyle,
  }: {
    children: React.ReactNode;
    style?: object;
    contentStyle?: object;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 35 : 55}
        tint={isDark ? 'dark' : 'light'}
        style={styles.glassBlur}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: colors.cardInner,
              borderColor: colors.border,
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const summaryItems = [
    {
      label: 'Total Trips',
      value: sampleTrips.length,
      icon: 'document-text-outline' as const,
      color: '#477CF5',
      background: isDark ? '#20394A' : '#E7F0FF',
    },
    {
      label: 'Completed',
      value: completedCount,
      icon: 'checkmark-circle-outline' as const,
      color: '#168A5B',
      background: isDark ? '#164D47' : '#E1F7EF',
    },
    {
      label: 'Cancelled',
      value: cancelledCount,
      icon: 'close-circle-outline' as const,
      color: '#E0525C',
      background: isDark ? '#59303A' : '#FFF0F0',
    },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* BACKGROUND */}
      <LinearGradient
        colors={
          isDark
            ? ['#101D29', '#142635', '#172A39']
            : ['#DCEAF3', '#C6D9E7', '#D5E6F0']
        }
        style={StyleSheet.absoluteFill}
      />

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          {
            backgroundColor: isDark
              ? 'rgba(53,169,184,0.10)'
              : 'rgba(8,127,145,0.11)',
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          {
            backgroundColor: isDark
              ? 'rgba(71,124,245,0.10)'
              : 'rgba(71,124,245,0.09)',
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.headerButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={21} color={colors.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Trip History
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.muted }]}>
              Your previous emergency responses
            </Text>
          </View>

          <Pressable
            onPress={toggleTheme}
            style={[
              styles.headerButton,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={20}
              color={colors.text}
            />
          </Pressable>
        </View>

        {/* INTRO */}
        <View style={styles.intro}>
          <Text style={[styles.introTitle, { color: colors.text }]}>
            Response Records
          </Text>
          <Text style={[styles.introSubtitle, { color: colors.muted }]}>
            Review your completed and cancelled trips.
          </Text>
        </View>

        {/* SUMMARY */}
        <View style={styles.summaryRow}>
          {summaryItems.map((item) => (
            <GlassCard key={item.label} style={styles.summaryCard}>
              <View
                style={[
                  styles.summaryIcon,
                  { backgroundColor: item.background },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={item.color}
                />
              </View>

              <Text style={[styles.summaryNumber, { color: colors.text }]}>
                {item.value}
              </Text>

              <Text style={[styles.summaryLabel, { color: colors.muted }]}>
                {item.label}
              </Text>
            </GlassCard>
          ))}
        </View>

        {/* SEARCH */}
        <View style={styles.searchSection}>
          <GlassCard
            style={styles.searchCard}
            contentStyle={styles.searchContent}
          >
            <Ionicons
              name="search-outline"
              size={20}
              color={colors.muted}
            />

            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search ID, location or emergency..."
              placeholderTextColor={colors.muted}
              style={[styles.searchInput, { color: colors.text }]}
            />

            {search.length > 0 && (
              <Pressable onPress={() => setSearch('')}>
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={colors.muted}
                />
              </Pressable>
            )}
          </GlassCard>
        </View>

        {/* FILTERS */}
        <View style={styles.filterSection}>
          {(['All', 'Completed', 'Cancelled'] as Filter[]).map((item) => {
            const selected = filter === item;

            return (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: selected
                      ? colors.primary
                      : colors.card,
                    borderColor: selected
                      ? colors.primary
                      : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: selected ? '#FFFFFF' : colors.muted },
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* RESULTS HEADER */}
        <View style={styles.resultsHeader}>
          <Text style={[styles.resultsTitle, { color: colors.text }]}>
            Previous Trips
          </Text>
          <Text style={[styles.resultsCount, { color: colors.muted }]}>
            {filteredTrips.length} records
          </Text>
        </View>

        {/* TRIP LIST */}
        {filteredTrips.length > 0 ? (
          filteredTrips.map((trip) => (
            <Pressable
              key={trip.id}
              onPress={() => showTripDetails(trip)}
              style={styles.tripCardWrapper}
            >
              <GlassCard style={styles.tripCard}>
                {/* TRIP HEADER */}
                <View style={styles.tripTop}>
                  <View style={styles.tripTypeContainer}>
                    <View style={styles.tripIcon}>
                      <Ionicons
                        name="medkit-outline"
                        size={21}
                        color="#087F91"
                      />
                    </View>

                    <View style={styles.tripHeading}>
                      <Text
                        style={[styles.tripType, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {trip.type}
                      </Text>
                      <Text style={[styles.tripId, { color: colors.muted }]}>
                        {trip.id}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      trip.status === 'Completed'
                        ? styles.completedBadge
                        : styles.cancelledBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        trip.status === 'Completed'
                          ? styles.completedText
                          : styles.cancelledText,
                      ]}
                    >
                      {trip.status}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.tripDivider,
                    { backgroundColor: colors.border },
                  ]}
                />

                {/* PICKUP */}
                <View style={styles.tripLocationRow}>
                  <View style={styles.locationIcon}>
                    <Ionicons
                      name="location-outline"
                      size={17}
                      color="#477CF5"
                    />
                  </View>
                  <View style={styles.locationTextContainer}>
                    <Text style={[styles.locationLabel, { color: colors.muted }]}>
                      PICKUP LOCATION
                    </Text>
                    <Text style={[styles.tripLocation, { color: colors.text }]}>
                      {trip.pickup}
                    </Text>
                  </View>
                </View>

                {/* HOSPITAL */}
                <View style={styles.tripLocationRow}>
                  <View style={styles.locationIcon}>
                    <Ionicons
                      name="business-outline"
                      size={17}
                      color="#168A5B"
                    />
                  </View>
                  <View style={styles.locationTextContainer}>
                    <Text style={[styles.locationLabel, { color: colors.muted }]}>
                      DESTINATION
                    </Text>
                    <Text style={[styles.tripLocation, { color: colors.text }]}>
                      {trip.hospital}
                    </Text>
                  </View>
                </View>

                {/* PRIORITY */}
                <View style={styles.priorityRow}>
                  <Ionicons
                    name="alert-circle-outline"
                    size={15}
                    color={
                      trip.priority === 'High' ? '#E0525C' : '#D58A2F'
                    }
                  />
                  <Text
                    style={[
                      styles.priorityText,
                      {
                        color:
                          trip.priority === 'High' ? '#E0525C' : '#D58A2F',
                      },
                    ]}
                  >
                    {trip.priority} Priority
                  </Text>
                </View>

                {/* FOOTER */}
                <View
                  style={[
                    styles.tripBottom,
                    { borderTopColor: colors.border },
                  ]}
                >
                  <View style={styles.tripDate}>
                    <Ionicons
                      name="calendar-outline"
                      size={14}
                      color={colors.muted}
                    />
                    <Text style={[styles.tripMeta, { color: colors.muted }]}>
                      {trip.date}
                    </Text>
                  </View>

                  <View style={styles.tripDate}>
                    <Ionicons
                      name="time-outline"
                      size={14}
                      color={colors.muted}
                    />
                    <Text style={[styles.tripMeta, { color: colors.muted }]}>
                      {trip.time}
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.muted}
                  />
                </View>
              </GlassCard>
            </Pressable>
          ))
        ) : (
          <GlassCard style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="file-tray-outline"
                size={36}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No trips found
            </Text>

            <Text style={[styles.emptySubtitle, { color: colors.muted }]}>
              Try another search or filter.
            </Text>

            <Pressable
              onPress={() => {
                setSearch('');
                setFilter('All');
              }}
              style={styles.clearButton}
            >
              <Text style={styles.clearButtonText}>Clear Filters</Text>
            </Pressable>
          </GlassCard>
        )}

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.muted }]}>
            MediResQ • Ambulance Personnel Portal
          </Text>
          <Text style={[styles.footerNote, { color: colors.muted }]}>
            Sample trip records • Frontend demonstration
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },

  backgroundOrb: {
    position: 'absolute',
    borderRadius: 999,
  },

  orbOne: {
    width: 310,
    height: 310,
    top: 140,
    right: -170,
  },

  orbTwo: {
    width: 270,
    height: 270,
    top: 650,
    left: -160,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  // GLASS CARD

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },

  glassBlur: {
    width: '100%',
    overflow: 'hidden',
  },

  glassContent: {
    width: '100%',
    padding: 16,
    borderRadius: 19,
    borderWidth: 1,
  },

  // INTRO

  intro: {
    marginTop: 29,
    marginBottom: 20,
  },

  introTitle: {
    fontSize: 25,
    fontWeight: '900',
  },

  introSubtitle: {
    fontSize: 13,
    marginTop: 7,
  },

  // SUMMARY

  summaryRow: {
    flexDirection: 'row',
    gap: 9,
  },

  summaryCard: {
    flex: 1,
    minWidth: 0,
  },

  summaryIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryNumber: {
    fontSize: 23,
    fontWeight: '900',
    marginTop: 10,
  },

  summaryLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
  },

  // SEARCH

  searchSection: {
    marginTop: 25,
  },

  searchCard: {
    borderRadius: 15,
  },

  searchContent: {
    height: 52,
    paddingHorizontal: 14,
    paddingVertical: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    height: '100%',
  },

  // FILTERS

  filterSection: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 17,
  },

  filterChip: {
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 13,
    borderWidth: 1,
  },

  filterText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // RESULTS

  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 29,
    marginBottom: 14,
  },

  resultsTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  resultsCount: {
    fontSize: 11,
    fontWeight: '700',
  },

  // TRIP CARD

  tripCardWrapper: {
    width: '100%',
    marginBottom: 13,
  },

  tripCard: {
    borderRadius: 20,
  },

  tripTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  tripTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flex: 1,
    minWidth: 0,
  },

  tripIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#DCEAF3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tripHeading: {
    flex: 1,
    minWidth: 0,
  },

  tripType: {
    fontSize: 13,
    fontWeight: '900',
  },

  tripId: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    flexShrink: 0,
  },

  completedBadge: {
    backgroundColor: '#E1F7EF',
  },

  cancelledBadge: {
    backgroundColor: '#FFF0F0',
  },

  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },

  completedText: {
    color: '#138B6B',
  },

  cancelledText: {
    color: '#D94D55',
  },

  tripDivider: {
    height: 1,
    marginVertical: 15,
  },

  tripLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 13,
  },

  locationIcon: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  locationLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 3,
  },

  tripLocation: {
    fontSize: 12,
    fontWeight: '700',
  },

  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
    marginBottom: 13,
  },

  priorityText: {
    fontSize: 11,
    fontWeight: '800',
  },

  tripBottom: {
    borderTopWidth: 1,
    paddingTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  tripDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flex: 1,
    minWidth: 0,
  },

  tripMeta: {
    fontSize: 10,
    fontWeight: '600',
  },

  // EMPTY STATE

  emptyCard: {
    padding: 30,
    alignItems: 'center',
    marginTop: 10,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: 'rgba(8,127,145,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    marginTop: 13,
  },

  emptySubtitle: {
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },

  clearButton: {
    backgroundColor: '#087F91',
    paddingHorizontal: 19,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 16,
  },

  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  // FOOTER

  footer: {
    alignItems: 'center',
    marginTop: 25,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '700',
  },

  footerNote: {
    fontSize: 10,
    marginTop: 6,
  },
});
