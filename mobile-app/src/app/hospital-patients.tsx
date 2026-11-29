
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
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../constants/theme-context';

type Priority = 'Critical' | 'High' | 'Normal';
type PatientStatus =
  | 'Awaiting Treatment'
  | 'Under Treatment'
  | 'Admitted'
  | 'Discharged';

type Patient = {
  id: string;
  name: string;
  age: number;
  gender: string;
  emergency: string;
  arrival: string;
  priority: Priority;
  status: PatientStatus;
  bed: string;
};

const initialPatients: Patient[] = [
  {
    id: 'PT-1001',
    name: 'Patient A',
    age: 34,
    gender: 'Male',
    emergency: 'Road Traffic Accident',
    arrival: '09:15 AM',
    priority: 'Critical',
    status: 'Under Treatment',
    bed: 'Emergency-01',
  },
  {
    id: 'PT-1002',
    name: 'Patient B',
    age: 58,
    gender: 'Female',
    emergency: 'Cardiac Emergency',
    arrival: '09:32 AM',
    priority: 'Critical',
    status: 'Awaiting Treatment',
    bed: 'Not assigned',
  },
  {
    id: 'PT-1003',
    name: 'Patient C',
    age: 27,
    gender: 'Male',
    emergency: 'Breathing Difficulty',
    arrival: '10:05 AM',
    priority: 'High',
    status: 'Under Treatment',
    bed: 'ICU-04',
  },
  {
    id: 'PT-1004',
    name: 'Patient D',
    age: 42,
    gender: 'Female',
    emergency: 'Minor Injury',
    arrival: '10:20 AM',
    priority: 'Normal',
    status: 'Admitted',
    bed: 'General-12',
  },
  {
    id: 'PT-1005',
    name: 'Patient E',
    age: 19,
    gender: 'Male',
    emergency: 'Fracture',
    arrival: '10:45 AM',
    priority: 'High',
    status: 'Discharged',
    bed: '—',
  },
];

const statuses: PatientStatus[] = [
  'Awaiting Treatment',
  'Under Treatment',
  'Admitted',
  'Discharged',
];

const filters = [
  'All',
  'Active',
  'Awaiting Treatment',
  'Under Treatment',
  'Admitted',
  'Discharged',
];

const ACCENTS = {
  teal: '#168FA1',
  red: '#E0525C',
  amber: '#D58A2F',
  blue: '#477CF5',
  green: '#20A58A',
  grey: '#8792A5',
};

type GlassCardProps = {
  children: React.ReactNode;
  isDark: boolean;
  style?: object;
  contentStyle?: object;
};

function GlassCard({
  children,
  isDark,
  style,
  contentStyle,
}: GlassCardProps) {
  return (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 32 : 48}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: isDark
                ? 'rgba(27,48,64,0.80)'
                : 'rgba(255,255,255,0.78)',
              borderColor: isDark
                ? 'rgba(125,165,190,0.18)'
                : 'rgba(255,255,255,0.88)',
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );
}

export default function HospitalPatientsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useAppTheme();

  const [patients, setPatients] = useState(initialPatients);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? '#1B3040' : '#F1F6FA',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    border: isDark ? '#304758' : '#C4D3DF',
    primary: isDark ? '#35A9B8' : '#087F91',
    input: isDark ? '#172A39' : '#EFF5F9',
  };

  const criticalCount = patients.filter(
    (p) => p.priority === 'Critical' && p.status !== 'Discharged'
  ).length;

  const activeCount = patients.filter(
    (p) =>
      p.status === 'Under Treatment' ||
      p.status === 'Awaiting Treatment'
  ).length;

  const admittedCount = patients.filter(
    (p) => p.status === 'Admitted'
  ).length;

  const filteredPatients = useMemo(() => {
    return patients.filter((patient) => {
      const searchTerm = search.toLowerCase().trim();

      const matchesSearch =
        patient.name.toLowerCase().includes(searchTerm) ||
        patient.id.toLowerCase().includes(searchTerm) ||
        patient.emergency.toLowerCase().includes(searchTerm);

      const matchesFilter =
        activeFilter === 'All' ||
        (activeFilter === 'Active' &&
          patient.status !== 'Discharged') ||
        patient.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [patients, search, activeFilter]);

  const getPriorityColor = (priority: Priority) => {
    if (priority === 'Critical') return ACCENTS.red;
    if (priority === 'High') return ACCENTS.amber;
    return ACCENTS.green;
  };

  const getStatusColor = (status: PatientStatus) => {
    if (status === 'Awaiting Treatment') return ACCENTS.amber;
    if (status === 'Under Treatment') return ACCENTS.blue;
    if (status === 'Admitted') return ACCENTS.green;
    return ACCENTS.grey;
  };

  const updatePatient = (
    id: string,
    changes: Partial<Patient>
  ) => {
    setPatients((previous) =>
      previous.map((patient) =>
        patient.id === id
          ? { ...patient, ...changes }
          : patient
      )
    );
  };

  const showPatientDetails = (patient: Patient) => {
    Alert.alert(
      patient.name,
      `Patient ID: ${patient.id}\nAge: ${patient.age}\nGender: ${patient.gender}\nEmergency: ${patient.emergency}\nArrival: ${patient.arrival}\nPriority: ${patient.priority}\nStatus: ${patient.status}\nBed: ${patient.bed}`,
      [{ text: 'Close' }]
    );
  };

  const changeStatus = (patient: Patient) => {
    const options = statuses.map((status) => ({
      text: status,
      onPress: () => {
        updatePatient(patient.id, { status });
        Alert.alert(
          'Status Updated',
          `${patient.id} is now marked as ${status}.`
        );
      },
    }));

    Alert.alert(
      'Update Patient Status',
      `Select a new status for ${patient.id}`,
      [
        ...options,
        { text: 'Cancel', style: 'cancel' as const },
      ]
    );
  };

  const changePriority = (patient: Patient) => {
    Alert.alert(
      'Update Triage Priority',
      `Select priority for ${patient.id}`,
      [
        {
          text: 'Critical',
          onPress: () =>
            updatePatient(patient.id, { priority: 'Critical' }),
        },
        {
          text: 'High',
          onPress: () =>
            updatePatient(patient.id, { priority: 'High' }),
        },
        {
          text: 'Normal',
          onPress: () =>
            updatePatient(patient.id, { priority: 'Normal' }),
        },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const summaryItems = [
    {
      label: 'Total Patients',
      value: patients.length,
      color: colors.primary,
      icon: 'people-outline' as const,
    },
    {
      label: 'Critical Cases',
      value: criticalCount,
      color: ACCENTS.red,
      icon: 'alert-circle-outline' as const,
    },
    {
      label: 'Active Cases',
      value: activeCount,
      color: ACCENTS.blue,
      icon: 'pulse-outline' as const,
    },
    {
      label: 'Admitted',
      value: admittedCount,
      color: ACCENTS.green,
      icon: 'bed-outline' as const,
    },
  ];

  const renderPatient = (patient: Patient) => {
    const priorityColor = getPriorityColor(patient.priority);
    const statusColor = getStatusColor(patient.status);

    return (
      <GlassCard
        key={patient.id}
        isDark={isDark}
        style={styles.patientCard}
        contentStyle={styles.patientContent}
      >
        {/* Patient heading */}
        <Pressable
          onPress={() => showPatientDetails(patient)}
          style={styles.patientHeader}
        >
          <View
            style={[
              styles.patientAvatar,
              { backgroundColor: `${priorityColor}20` },
            ]}
          >
            <Ionicons
              name="person"
              size={23}
              color={priorityColor}
            />
          </View>

          <View style={styles.patientMain}>
            <Text
              style={[styles.patientName, { color: colors.text }]}
            >
              {patient.name}
            </Text>
            <Text
              style={[styles.patientId, { color: colors.secondary }]}
            >
              {patient.id}
            </Text>
          </View>

          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: `${priorityColor}18` },
            ]}
          >
            <View
              style={[
                styles.priorityDot,
                { backgroundColor: priorityColor },
              ]}
            />
            <Text
              style={[styles.priorityText, { color: priorityColor }]}
            >
              {patient.priority}
            </Text>
          </View>
        </Pressable>

        <View
          style={[
            styles.patientDivider,
            { backgroundColor: colors.border },
          ]}
        />

        {/* Patient information */}
        <View style={styles.infoContainer}>
          <View style={styles.infoRow}>
            <Ionicons
              name="medical-outline"
              size={18}
              color={colors.secondary}
            />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Emergency</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>
                {patient.emergency}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="person-outline"
              size={18}
              color={colors.secondary}
            />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Patient details</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>
                {patient.age} years · {patient.gender}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color={colors.secondary}
            />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Arrival time</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>
                {patient.arrival}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="bed-outline"
              size={18}
              color={colors.secondary}
            />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoLabel}>Bed allocation</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>
                {patient.bed}
              </Text>
            </View>
          </View>
        </View>

        {/* Treatment status */}
        <View
          style={[
            styles.statusContainer,
            { borderTopColor: colors.border },
          ]}
        >
          <Text style={[styles.statusLabel, { color: colors.secondary }]}>
            Treatment Status
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}18` },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: statusColor },
              ]}
            />
            <Text
              style={[styles.statusText, { color: statusColor }]}
            >
              {patient.status}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <Pressable
            onPress={() => changePriority(patient)}
            style={[
              styles.secondaryButton,
              { borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="flag-outline"
              size={17}
              color={colors.text}
            />
            <Text
              style={[
                styles.secondaryButtonText,
                { color: colors.text },
              ]}
            >
              Triage
            </Text>
          </Pressable>

          <Pressable
            onPress={() => changeStatus(patient)}
            style={styles.primaryButton}
          >
            <LinearGradient
              colors={['#168F91', '#087F91']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryGradient}
            >
              <Ionicons
                name="create-outline"
                size={17}
                color="#FFFFFF"
              />
              <Text style={styles.primaryButtonText}>
                Update Status
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </GlassCard>
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Background decoration */}
      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          { backgroundColor: isDark ? '#087F9130' : '#FFFFFF55' },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          { backgroundColor: isDark ? '#35A9B820' : '#168FA120' },
        ]}
      />

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 12) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 25,
          },
        ]}
      >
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
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Patient Management
            </Text>
            <Text
              style={[styles.headerSubtitle, { color: colors.secondary }]}
            >
              Emergency patient records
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
              color={colors.text}
            />
          </Pressable>
        </View>

        {/* Overview */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              OVERVIEW
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Patient Summary
            </Text>
          </View>

          <View style={styles.demoBadge}>
            <View style={styles.demoDot} />
            <Text style={styles.demoBadgeText}>DEMO</Text>
          </View>
        </View>

        {/* 2 x 2 summary grid */}
        <View style={styles.summaryGrid}>
          {summaryItems.map((item) => (
            <GlassCard
              key={item.label}
              isDark={isDark}
              style={styles.summaryCard}
              contentStyle={styles.summaryContent}
            >
              <View style={styles.summaryTop}>
                <View
                  style={[
                    styles.summaryIcon,
                    { backgroundColor: `${item.color}20` },
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={item.color}
                  />
                </View>

                <Text
                  style={[styles.summaryNumber, { color: item.color }]}
                >
                  {item.value}
                </Text>
              </View>

              <Text
                style={[styles.summaryLabel, { color: colors.secondary }]}
              >
                {item.label}
              </Text>
            </GlassCard>
          ))}
        </View>

        {/* Demo notice */}
        <GlassCard
          isDark={isDark}
          style={styles.noticeCard}
          contentStyle={styles.noticeContent}
        >
          <View style={styles.noticeIcon}>
            <Ionicons
              name="information-circle-outline"
              size={22}
              color={colors.primary}
            />
          </View>

          <View style={styles.noticeTextContainer}>
            <Text style={[styles.noticeTitle, { color: colors.text }]}>
              Demonstration Records
            </Text>
            <Text
              style={[styles.noticeText, { color: colors.secondary }]}
            >
              Sample patient records only. Do not use these records for real
              medical decisions.
            </Text>
          </View>
        </GlassCard>

        {/* Search */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.secondary}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search patient, ID or emergency..."
            placeholderTextColor={colors.secondary}
            style={[styles.searchInput, { color: colors.text }]}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons
                name="close-circle"
                size={19}
                color={colors.secondary}
              />
            </Pressable>
          )}
        </View>

        {/* Filters */}
        <View style={styles.filterHeading}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              RECORDS
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Patient Records
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          {filters.map((filter) => {
            const selected = activeFilter === filter;

            return (
              <Pressable
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[
                  styles.filterButton,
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
        </ScrollView>

        {/* Results count */}
        <View style={styles.resultRow}>
          <Text style={[styles.resultCount, { color: colors.secondary }]}>
            Showing {filteredPatients.length} patient record(s)
          </Text>

          {(search.length > 0 || activeFilter !== 'All') && (
            <Pressable
              onPress={() => {
                setSearch('');
                setActiveFilter('All');
              }}
            >
              <Text style={[styles.clearFilters, { color: colors.primary }]}>
                Clear filters
              </Text>
            </Pressable>
          )}
        </View>

        {/* Patient cards */}
        {filteredPatients.length > 0 ? (
          <View style={styles.patientList}>
            {filteredPatients.map(renderPatient)}
          </View>
        ) : (
          <GlassCard isDark={isDark} style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="file-tray-outline"
                size={35}
                color={colors.primary}
              />
            </View>

            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No patients found
            </Text>

            <Text
              style={[styles.emptySubtitle, { color: colors.secondary }]}
            >
              Try changing your search or filter.
            </Text>
          </GlassCard>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={[styles.footerText, { color: colors.secondary }]}>
            MediResQ Hospital Portal
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.secondary }]}>
            Patient Management · Demo Version
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    width: '100%',
    paddingHorizontal: 19,
    alignItems: 'stretch',
  },

  backgroundOrb: {
    position: 'absolute',
    borderRadius: 999,
  },

  orbOne: {
    width: 230,
    height: 230,
    top: 100,
    right: -130,
  },

  orbTwo: {
    width: 190,
    height: 190,
    top: 540,
    left: -120,
  },

  // Glass card structure
  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    minWidth: 0,
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
    overflow: 'hidden',
  },

  glassContent: {
    width: '100%',
    minWidth: 0,
    borderWidth: 1,
    borderRadius: 21,
  },

  // Header
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 27,
  },

  headerButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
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
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 12,
    marginTop: 4,
  },

  // Section headings
  sectionHeading: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 5,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: '900',
  },

  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(22,143,161,0.12)',
  },

  demoDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: ACCENTS.green,
  },

  demoBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#168A79',
    letterSpacing: 0.8,
  },

  // Summary grid: two equal columns
  summaryGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  summaryCard: {
    width: '48.5%',
    flexGrow: 0,
    flexShrink: 0,
  },

  summaryContent: {
    padding: 15,
    minHeight: 112,
    justifyContent: 'space-between',
  },

  summaryTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryIcon: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryNumber: {
    fontSize: 27,
    fontWeight: '900',
  },

  summaryLabel: {
    fontSize: 12,
    fontWeight: '800',
    marginTop: 12,
  },

  // Notice
  noticeCard: {
    marginTop: 19,
  },

  noticeContent: {
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  noticeIcon: {
    width: 40,
    height: 40,
    flexShrink: 0,
    borderRadius: 13,
    backgroundColor: 'rgba(22,143,161,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  noticeTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  noticeTitle: {
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 5,
  },

  noticeText: {
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '600',
  },

  // Search
  searchBox: {
    width: '100%',
    minHeight: 53,
    borderWidth: 1,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
    marginTop: 25,
    marginBottom: 27,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    height: 51,
    fontSize: 12,
  },

  // Filters
  filterHeading: {
    width: '100%',
    marginBottom: 14,
  },

  filterList: {
    gap: 9,
    paddingRight: 5,
    paddingBottom: 5,
  },

  filterButton: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 13,
  },

  filterText: {
    fontSize: 11,
    fontWeight: '800',
  },

  resultRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginVertical: 15,
  },

  resultCount: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
    fontWeight: '700',
  },

  clearFilters: {
    fontSize: 11,
    fontWeight: '900',
  },

  // Patient cards
  patientList: {
    width: '100%',
    alignItems: 'stretch',
  },

  patientCard: {
    marginBottom: 15,
  },

  patientContent: {
    padding: 16,
  },

  patientHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  patientAvatar: {
    width: 46,
    height: 46,
    flexShrink: 0,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  patientMain: {
    flex: 1,
    minWidth: 0,
  },

  patientName: {
    fontSize: 15,
    fontWeight: '900',
  },

  patientId: {
    fontSize: 11,
    marginTop: 4,
  },

  priorityBadge: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
  },

  priorityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  priorityText: {
    fontSize: 10,
    fontWeight: '900',
  },

  patientDivider: {
    height: 1,
    marginVertical: 15,
  },

  // Information rows
  infoContainer: {
    width: '100%',
    gap: 15,
  },

  infoRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },

  infoTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  infoLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8799A8',
    marginBottom: 3,
  },

  infoText: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '700',
  },

  // Treatment status
  statusContainer: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 17,
    paddingTop: 14,
    borderTopWidth: 1,
  },

  statusLabel: {
    fontSize: 11,
    fontWeight: '800',
  },

  statusBadge: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
  },

  statusText: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '900',
  },

  // Action buttons
  actions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginTop: 17,
  },

  secondaryButton: {
    flex: 0.85,
    minWidth: 0,
    height: 46,
    borderWidth: 1,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  secondaryButtonText: {
    fontSize: 12,
    fontWeight: '800',
  },

  primaryButton: {
    flex: 1.4,
    minWidth: 0,
    height: 46,
    borderRadius: 13,
    overflow: 'hidden',
  },

  primaryGradient: {
    width: '100%',
    height: '100%',
    paddingHorizontal: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    flexShrink: 1,
  },

  // Empty state
  emptyCard: {
    marginTop: 5,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: 'rgba(22,143,161,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 25,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 13,
  },

  emptySubtitle: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 26,
  },

  // Footer
  footer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },

  footerLine: {
    width: 45,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#168FA1',
    marginBottom: 13,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '900',
  },

  footerSubtext: {
    fontSize: 10,
    marginTop: 4,
  },
});
