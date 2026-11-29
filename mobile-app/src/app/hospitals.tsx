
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

type FilterType = 'All' | 'Emergency' | '24/7';

type Hospital = {
  id: string;
  name: string;
  type: string;
  distance: string;
  rating: string;
  beds: string;
  emergency: boolean;
  open24: boolean;
  specialties: string[];
  color: string;
};

const hospitals: Hospital[] = [
  {
    id: '1',
    name: 'City General Hospital',
    type: 'Multi-speciality',
    distance: '2.4 km',
    rating: '4.8',
    beds: 'Available',
    emergency: true,
    open24: true,
    specialties: ['Emergency', 'Cardiology', 'ICU'],
    color: '#168FA1',
  },
  {
    id: '2',
    name: 'Sunrise Medical Centre',
    type: 'Multi-speciality',
    distance: '3.8 km',
    rating: '4.6',
    beds: 'Available',
    emergency: true,
    open24: true,
    specialties: ['Emergency', 'Orthopaedics', 'Trauma'],
    color: '#20A58A',
  },
  {
    id: '3',
    name: 'Green Valley Hospital',
    type: 'General Hospital',
    distance: '5.1 km',
    rating: '4.5',
    beds: 'Limited',
    emergency: false,
    open24: false,
    specialties: ['General Medicine', 'Paediatrics'],
    color: '#477CF5',
  },
  {
    id: '4',
    name: 'LifeCare Medical Institute',
    type: 'Speciality Hospital',
    distance: '6.2 km',
    rating: '4.7',
    beds: 'Available',
    emergency: true,
    open24: true,
    specialties: ['Emergency', 'Neurology', 'Surgery'],
    color: '#D58A2F',
  },
];

export default function HospitalsScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const colors = {
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8297A8' : '#8194A5',
    card: isDark ? 'rgba(27,48,64,0.72)' : 'rgba(255,255,255,0.55)',
    border: isDark ? 'rgba(151,184,201,0.20)' : 'rgba(255,255,255,0.75)',
    input: isDark ? 'rgba(23,42,57,0.88)' : 'rgba(255,255,255,0.72)',
    selected: isDark ? '#35A9B8' : '#087F91',
    tag: isDark ? 'rgba(53,169,184,0.15)' : 'rgba(8,127,145,0.09)',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#C6D9E7', '#DCEAF3', '#EAF2F7'];

  const filteredHospitals = useMemo(() => {
    return hospitals.filter((hospital) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        hospital.name.toLowerCase().includes(query) ||
        hospital.type.toLowerCase().includes(query) ||
        hospital.specialties.some((specialty) =>
          specialty.toLowerCase().includes(query)
        );

      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Emergency' && hospital.emergency) ||
        (activeFilter === '24/7' && hospital.open24);

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  const showHospitalDetails = (hospital: Hospital) => {
    Alert.alert(
      hospital.name,
      `${hospital.type}\n\nDistance: ${hospital.distance}\nRating: ${hospital.rating}/5\nBed status: ${hospital.beds}\n\nFacilities:\n${hospital.specialties.join(', ')}\n\nThis is sample hospital information. Live hospital data is not connected.`,
      [{ text: 'Close' }]
    );
  };

  const GlassCard = ({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: object;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 34 : 48}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const renderHospitalCard = (hospital: Hospital) => (
    <Pressable
      key={hospital.id}
      onPress={() => showHospitalDetails(hospital)}
      style={({ pressed }) => [
        styles.hospitalCard,
        { opacity: pressed ? 0.92 : 1 },
      ]}
    >
      <GlassCard>
        <View style={styles.cardTop}>
          <View
            style={[
              styles.hospitalIcon,
              { backgroundColor: `${hospital.color}19` },
            ]}
          >
            <Ionicons
              name="business-outline"
              size={27}
              color={hospital.color}
            />
          </View>

          <View style={styles.hospitalMain}>
            <Text
              style={[styles.hospitalName, { color: colors.text }]}
              numberOfLines={2}
            >
              {hospital.name}
            </Text>

            <Text style={[styles.hospitalType, { color: colors.secondary }]}>
              {hospital.type}
            </Text>

            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color="#E6A23C" />
              <Text style={[styles.ratingText, { color: colors.text }]}>
                {hospital.rating}
              </Text>
              <View style={styles.ratingDivider} />
              <Ionicons
                name="location-outline"
                size={13}
                color={colors.secondary}
              />
              <Text style={[styles.distanceText, { color: colors.secondary }]}>
                {hospital.distance}
              </Text>
            </View>
          </View>

          <View style={styles.chevronCircle}>
            <Ionicons
              name="chevron-forward"
              size={17}
              color={colors.secondary}
            />
          </View>
        </View>

        <View
          style={[
            styles.cardDivider,
            { backgroundColor: colors.border },
          ]}
        />

        <View style={styles.statusRow}>
          <View style={styles.statusItem}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: hospital.emergency ? '#20A58A' : '#D58A2F',
                },
              ]}
            />
            <Text style={[styles.statusText, { color: colors.secondary }]}>
              {hospital.emergency ? 'Emergency care' : 'Routine care'}
            </Text>
          </View>

          <View style={styles.statusItem}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: hospital.open24 ? '#20A58A' : '#D58A2F',
                },
              ]}
            />
            <Text style={[styles.statusText, { color: colors.secondary }]}>
              {hospital.open24 ? 'Open 24/7' : 'Limited hours'}
            </Text>
          </View>
        </View>

        <View style={styles.specialtyContainer}>
          {hospital.specialties.map((specialty) => (
            <View
              key={specialty}
              style={[
                styles.specialtyTag,
                { backgroundColor: colors.tag },
              ]}
            >
              <Text
                style={[
                  styles.specialtyText,
                  { color: colors.selected },
                ]}
              >
                {specialty}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.cardBottom}>
          <View style={styles.bedStatus}>
            <Ionicons
              name="bed-outline"
              size={17}
              color={hospital.beds === 'Available' ? '#20A58A' : '#D58A2F'}
            />
            <Text
              style={[
                styles.bedText,
                {
                  color: hospital.beds === 'Available' ? '#20A58A' : '#D58A2F',
                },
              ]}
            >
              {hospital.beds} beds
            </Text>
          </View>

          <Text style={[styles.detailsLink, { color: colors.selected }]}>
            View details
          </Text>
        </View>
      </GlassCard>
    </Pressable>
  );

  return (
    <LinearGradient
      colors={backgroundColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.backgroundOrbOne} />
      <View style={styles.backgroundOrbTwo} />

      {/* Header */}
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

        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Hospital Directory
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
            Find medical assistance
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
            size={21}
            color={isDark ? '#FFD166' : colors.text}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Intro */}
        <View style={styles.intro}>
          <View style={styles.eyebrow}>
            <Ionicons
              name="medical-outline"
              size={14}
              color={colors.selected}
            />
            <Text style={[styles.eyebrowText, { color: colors.selected }]}>
              MEDIRESQ DIRECTORY
            </Text>
          </View>

          <Text style={[styles.introTitle, { color: colors.text }]}>
            Find the right care.
          </Text>

          <Text style={[styles.introSubtitle, { color: colors.secondary }]}>
            Explore nearby hospitals, emergency services and medical facilities.
          </Text>
        </View>

        {/* Search */}
        <View
          style={[
            styles.searchContainer,
            {
              backgroundColor: colors.input,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={21}
            color={colors.secondary}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search hospital or specialty..."
            placeholderTextColor={colors.muted}
            style={[styles.searchInput, { color: colors.text }]}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.secondary}
              />
            </Pressable>
          )}
        </View>

        {/* Filters */}
        <View style={styles.filterSection}>
          <Text style={[styles.filterHeading, { color: colors.text }]}>
            Browse hospitals
          </Text>

          <View style={styles.filterRow}>
            {(['All', 'Emergency', '24/7'] as FilterType[]).map((filter) => {
              const selected = activeFilter === filter;

              return (
                <Pressable
                  key={filter}
                  onPress={() => setActiveFilter(filter)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selected
                        ? colors.selected
                        : colors.card,
                      borderColor: selected
                        ? colors.selected
                        : colors.border,
                    },
                  ]}
                >
                  {filter === 'Emergency' && (
                    <Ionicons
                      name="alert-circle-outline"
                      size={15}
                      color={selected ? '#FFFFFF' : colors.secondary}
                    />
                  )}

                  {filter === '24/7' && (
                    <Ionicons
                      name="time-outline"
                      size={15}
                      color={selected ? '#FFFFFF' : colors.secondary}
                    />
                  )}

                  <Text
                    style={[
                      styles.filterText,
                      {
                        color: selected ? '#FFFFFF' : colors.secondary,
                      },
                    ]}
                  >
                    {filter}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Results */}
        <View style={styles.resultsHeader}>
          <View>
            <Text style={[styles.resultsTitle, { color: colors.text }]}>
              Hospitals
            </Text>
            <Text style={[styles.resultsSubtitle, { color: colors.secondary }]}>
              Available facilities
            </Text>
          </View>

          <View
            style={[
              styles.resultsCountPill,
              { backgroundColor: colors.tag },
            ]}
          >
            <Text style={[styles.resultsCount, { color: colors.selected }]}>
              {filteredHospitals.length} results
            </Text>
          </View>
        </View>

        {filteredHospitals.length > 0 ? (
          filteredHospitals.map(renderHospitalCard)
        ) : (
          <GlassCard style={styles.emptyState}>
            <View
              style={[
                styles.emptyIcon,
                { backgroundColor: colors.tag },
              ]}
            >
              <Ionicons
                name="search-outline"
                size={30}
                color={colors.selected}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No hospitals found
            </Text>

            <Text style={[styles.emptySubtitle, { color: colors.secondary }]}>
              Try another hospital name or specialty.
            </Text>

            <Pressable
              onPress={() => {
                setSearch('');
                setActiveFilter('All');
              }}
              style={[
                styles.clearButton,
                { backgroundColor: colors.selected },
              ]}
            >
              <Text style={styles.clearButtonText}>Clear filters</Text>
            </Pressable>
          </GlassCard>
        )}

        {/* Demo Notice */}
        <View style={styles.demoNotice}>
          <Ionicons
            name="information-circle-outline"
            size={18}
            color={colors.secondary}
          />
          <Text style={[styles.demoText, { color: colors.secondary }]}>
            Sample hospital information. Live locations, ratings and bed
            availability are not connected.
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  backgroundOrbOne: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(53,169,184,0.09)',
    top: 130,
    right: -125,
  },

  backgroundOrbTwo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(71,124,245,0.07)',
    bottom: 90,
    left: -115,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 15,
    gap: 12,
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
  },

  headerSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 14,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  intro: {
    marginBottom: 21,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },

  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  introTitle: {
    fontSize: 29,
    fontWeight: '800',
    letterSpacing: -0.8,
  },

  introSubtitle: {
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  searchContainer: {
    minHeight: 55,
    borderRadius: 17,
    borderWidth: 1,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 13,
    paddingVertical: 13,
  },

  filterSection: {
    marginTop: 25,
  },

  filterHeading: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 12,
  },

  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 14,
    borderWidth: 1,
  },

  filterText: {
    fontSize: 12,
    fontWeight: '700',
  },

  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 14,
  },

  resultsTitle: {
    fontSize: 20,
    fontWeight: '800',
  },

  resultsSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  resultsCountPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },

  resultsCount: {
    fontSize: 11,
    fontWeight: '800',
  },

  hospitalCard: {
    width: '100%',
    marginBottom: 14,
  },

  glassWrapper: {
    width: '100%',
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
  },

  glassContent: {
    width: '100%',
    padding: 16,
    borderRadius: 21,
    borderWidth: 1,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  hospitalIcon: {
    width: 51,
    height: 51,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  hospitalMain: {
    flex: 1,
    minWidth: 0,
  },

  hospitalName: {
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 20,
  },

  hospitalType: {
    fontSize: 11,
    marginTop: 4,
  },

  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
    gap: 5,
  },

  ratingText: {
    fontSize: 11,
    fontWeight: '800',
  },

  ratingDivider: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#8C9EAC',
    marginHorizontal: 3,
  },

  distanceText: {
    fontSize: 11,
    fontWeight: '600',
  },

  chevronCircle: {
    width: 29,
    height: 29,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(130,155,170,0.10)',
    flexShrink: 0,
  },

  cardDivider: {
    height: 1,
    marginVertical: 14,
  },

  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },

  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },

  specialtyContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 14,
  },

  specialtyTag: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
  },

  specialtyText: {
    fontSize: 10,
    fontWeight: '700',
  },

  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    gap: 8,
  },

  bedStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  bedText: {
    fontSize: 11,
    fontWeight: '800',
  },

  detailsLink: {
    fontSize: 11,
    fontWeight: '800',
  },

  emptyState: {
    minHeight: 240,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },

  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
  },

  clearButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 16,
  },

  clearButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  demoNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 15,
    paddingHorizontal: 3,
  },

  demoText: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
    lineHeight: 18,
  },
});
