
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../constants/theme-context';

type RequestStatus = 'Pending' | 'Accepted' | 'Declined';

type AmbulanceRequest = {
  id: string;
  patient: string;
  emergency: string;
  location: string;
  eta: string;
  priority: 'Critical' | 'High' | 'Normal';
  ambulance: string;
  status: RequestStatus;
};

const initialRequests: AmbulanceRequest[] = [
  {
    id: 'MRQ-2048',
    patient: 'Patient A',
    emergency: 'Road Traffic Accident',
    location: 'Model Town, Phagwara',
    eta: '5 min',
    priority: 'Critical',
    ambulance: 'PB-08-AB-2048',
    status: 'Pending',
  },
  {
    id: 'MRQ-2051',
    patient: 'Patient B',
    emergency: 'Cardiac Emergency',
    location: 'Bus Stand, Phagwara',
    eta: '8 min',
    priority: 'High',
    ambulance: 'PB-08-CD-2051',
    status: 'Pending',
  },
  {
    id: 'MRQ-2055',
    patient: 'Patient C',
    emergency: 'Breathing Difficulty',
    location: 'Urban Estate, Phagwara',
    eta: '12 min',
    priority: 'High',
    ambulance: 'PB-08-EF-2055',
    status: 'Accepted',
  },
  {
    id: 'MRQ-2060',
    patient: 'Patient D',
    emergency: 'Minor Injury',
    location: 'GT Road, Phagwara',
    eta: '15 min',
    priority: 'Normal',
    ambulance: 'PB-08-GH-2060',
    status: 'Declined',
  },
];

const ACCENTS = {
  teal: '#168FA1',
  green: '#20A58A',
  red: '#E0525C',
  amber: '#D58A2F',
  blue: '#477CF5',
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
                ? 'rgba(27,48,64,0.78)'
                : 'rgba(255,255,255,0.76)',
              borderColor: isDark
                ? 'rgba(125,165,190,0.18)'
                : 'rgba(255,255,255,0.85)',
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

export default function HospitalRequestsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useAppTheme();

  const [requests, setRequests] = useState(initialRequests);
  const [activeFilter, setActiveFilter] = useState('All');

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? '#1B3040' : '#F1F6FA',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    border: isDark ? '#304758' : '#C4D3DF',
    primary: isDark ? '#35A9B8' : '#087F91',
  };

  const pendingCount = requests.filter(
    (item) => item.status === 'Pending'
  ).length;

  const acceptedCount = requests.filter(
    (item) => item.status === 'Accepted'
  ).length;

  const declinedCount = requests.filter(
    (item) => item.status === 'Declined'
  ).length;

  const filteredRequests = requests.filter((item) => {
    if (activeFilter === 'All') return true;
    return item.status === activeFilter;
  });

  const updateRequest = (id: string, status: RequestStatus) => {
    const request = requests.find((item) => item.id === id);

    if (!request || request.status !== 'Pending') return;

    Alert.alert(
      `${status} Request`,
      `Are you sure you want to ${status.toLowerCase()} ${id}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: status,
          style: status === 'Declined' ? 'destructive' : 'default',
          onPress: () => {
            setRequests((previous) =>
              previous.map((item) =>
                item.id === id ? { ...item, status } : item
              )
            );

            Alert.alert(
              'Demo Update',
              `Request ${id} marked as ${status.toLowerCase()}. This change is only stored locally.`
            );
          },
        },
      ]
    );
  };

  const getStatusStyle = (status: RequestStatus) => {
    if (status === 'Accepted') {
      return {
        backgroundColor: 'rgba(32,165,138,0.14)',
        color: ACCENTS.green,
      };
    }

    if (status === 'Declined') {
      return {
        backgroundColor: 'rgba(224,82,92,0.14)',
        color: ACCENTS.red,
      };
    }

    return {
      backgroundColor: 'rgba(213,138,47,0.14)',
      color: ACCENTS.amber,
    };
  };

  const getPriorityStyle = (priority: string) => {
    if (priority === 'Critical') {
      return {
        backgroundColor: 'rgba(224,82,92,0.14)',
        color: ACCENTS.red,
      };
    }

    if (priority === 'High') {
      return {
        backgroundColor: 'rgba(213,138,47,0.14)',
        color: ACCENTS.amber,
      };
    }

    return {
      backgroundColor: 'rgba(71,124,245,0.14)',
      color: ACCENTS.blue,
    };
  };

  const renderRequest = (request: AmbulanceRequest) => {
    const statusStyle = getStatusStyle(request.status);
    const priorityStyle = getPriorityStyle(request.priority);

    return (
      <GlassCard
        key={request.id}
        isDark={isDark}
        style={styles.requestCard}
        contentStyle={styles.requestContent}
      >
        {/* Request heading */}
        <View style={styles.cardHeader}>
          <View style={styles.ambulanceIcon}>
            <Ionicons name="medical" size={23} color={ACCENTS.red} />
          </View>

          <View style={styles.requestHeading}>
            <Text style={[styles.requestId, { color: colors.text }]}>
              {request.id}
            </Text>

            <Text
              style={[styles.emergencyType, { color: colors.secondary }]}
            >
              {request.emergency}
            </Text>
          </View>

          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: priorityStyle.backgroundColor },
            ]}
          >
            <Text
              style={[styles.priorityText, { color: priorityStyle.color }]}
            >
              {request.priority}
            </Text>
          </View>
        </View>

        {/* Status */}
        <View
          style={[
            styles.statusRow,
            {
              borderTopColor: colors.border,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.statusLabel, { color: colors.secondary }]}>
            Request status
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: statusStyle.color }]}>
              {request.status}
            </Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Ionicons
              name="person-outline"
              size={18}
              color={colors.secondary}
            />
            <Text style={[styles.detailText, { color: colors.text }]}>
              {request.patient}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.secondary}
            />
            <Text
              style={[styles.detailText, { color: colors.text }]}
              numberOfLines={2}
            >
              {request.location}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color={colors.secondary}
            />
            <Text style={[styles.detailText, { color: colors.text }]}>
              Estimated arrival: {request.eta}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="car-outline"
              size={18}
              color={colors.secondary}
            />
            <Text style={[styles.detailText, { color: colors.text }]}>
              {request.ambulance}
            </Text>
          </View>
        </View>

        {/* Actions */}
        {request.status === 'Pending' ? (
          <View style={styles.actionRow}>
            <Pressable
              onPress={() => updateRequest(request.id, 'Declined')}
              style={styles.declineButton}
            >
              <Ionicons
                name="close-circle-outline"
                size={18}
                color={ACCENTS.red}
              />
              <Text style={styles.declineText}>Decline</Text>
            </Pressable>

            <Pressable
              onPress={() => updateRequest(request.id, 'Accepted')}
              style={styles.acceptButton}
            >
              <LinearGradient
                colors={['#168F91', '#087F91']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.acceptGradient}
              >
                <Ionicons
                  name="checkmark-circle-outline"
                  size={19}
                  color="#FFFFFF"
                />
                <Text style={styles.acceptText}>Accept Request</Text>
              </LinearGradient>
            </Pressable>
          </View>
        ) : (
          <View
            style={[
              styles.completedNotice,
              { backgroundColor: statusStyle.backgroundColor },
            ]}
          >
            <Ionicons
              name={
                request.status === 'Accepted'
                  ? 'checkmark-circle'
                  : 'close-circle'
              }
              size={19}
              color={statusStyle.color}
            />

            <Text
              style={[styles.completedText, { color: statusStyle.color }]}
            >
              {request.status === 'Accepted'
                ? 'Hospital accepted this request'
                : 'Hospital declined this request'}
            </Text>
          </View>
        )}
      </GlassCard>
    );
  };

  const summaryItems = [
    {
      label: 'Total Requests',
      value: requests.length,
      color: colors.primary,
      icon: 'layers-outline' as const,
    },
    {
      label: 'Pending',
      value: pendingCount,
      color: ACCENTS.amber,
      icon: 'time-outline' as const,
    },
    {
      label: 'Accepted',
      value: acceptedCount,
      color: ACCENTS.green,
      icon: 'checkmark-circle-outline' as const,
    },
    {
      label: 'Declined',
      value: declinedCount,
      color: ACCENTS.red,
      icon: 'close-circle-outline' as const,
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

      {/* Decorative background */}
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
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 12) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 25,
          },
        ]}
        showsVerticalScrollIndicator={false}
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
              Ambulance Requests
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
              Manage incoming emergencies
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

        {/* Summary heading */}
        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              OVERVIEW
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Request Summary
            </Text>
          </View>

          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>DEMO</Text>
          </View>
        </View>

        {/* Summary grid - intentionally 2 columns */}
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
                    size={19}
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
              Demonstration Mode
            </Text>
            <Text style={[styles.noticeDescription, { color: colors.secondary }]}>
              Sample requests only. No real ambulance dispatch is connected.
            </Text>
          </View>
        </GlassCard>

        {/* Filters */}
        <View style={styles.filterSection}>
          <View style={styles.filterHeading}>
            <View>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>
                INBOX
              </Text>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                All Requests
              </Text>
            </View>

            <Text style={[styles.requestCount, { color: colors.secondary }]}>
              {filteredRequests.length} shown
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterList}
          >
            {['All', 'Pending', 'Accepted', 'Declined'].map((filter) => {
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
        </View>

        {/* Request cards */}
        {filteredRequests.length > 0 ? (
          <View style={styles.requestList}>
            {filteredRequests.map(renderRequest)}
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
              No requests found
            </Text>

            <Text style={[styles.emptySubtitle, { color: colors.secondary }]}>
              There are no requests in this category.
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
            Emergency coordination · Demo Version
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
    top: 520,
    left: -120,
  },

  // Glass card wrapper: outer width stays full.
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

  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: 'rgba(22,143,161,0.12)',
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#20A58A',
  },

  liveText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#168A79',
    letterSpacing: 0.8,
  },

  // Summary cards: two columns, two rows.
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  summaryIcon: {
    width: 36,
    height: 36,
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
    width: 39,
    height: 39,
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
    marginBottom: 4,
  },

  noticeDescription: {
    fontSize: 11,
    lineHeight: 17,
  },

  // Filters
  filterSection: {
    width: '100%',
    marginTop: 29,
    marginBottom: 17,
  },

  filterHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  requestCount: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },

  filterList: {
    gap: 9,
    paddingRight: 5,
  },

  filterButton: {
    borderWidth: 1,
    paddingHorizontal: 17,
    paddingVertical: 11,
    borderRadius: 13,
  },

  filterText: {
    fontSize: 12,
    fontWeight: '800',
  },

  // Request cards
  requestList: {
    width: '100%',
    alignItems: 'stretch',
  },

  requestCard: {
    marginBottom: 15,
  },

  requestContent: {
    padding: 16,
  },

  cardHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  ambulanceIcon: {
    width: 45,
    height: 45,
    flexShrink: 0,
    borderRadius: 14,
    backgroundColor: 'rgba(224,82,92,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  requestHeading: {
    flex: 1,
    minWidth: 0,
  },

  requestId: {
    fontSize: 14,
    fontWeight: '900',
  },

  emergencyType: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
    flexShrink: 1,
  },

  priorityBadge: {
    flexShrink: 0,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
  },

  priorityText: {
    fontSize: 10,
    fontWeight: '900',
  },

  statusRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginTop: 16,
  },

  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
  },

  statusBadge: {
    flexShrink: 0,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 10,
  },

  statusText: {
    fontSize: 11,
    fontWeight: '900',
  },

  detailsContainer: {
    width: '100%',
    gap: 13,
    paddingVertical: 17,
  },

  detailRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  detailText: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },

  // Action buttons
  actionRow: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
  },

  declineButton: {
    flex: 0.85,
    minWidth: 0,
    height: 47,
    borderRadius: 13,
    backgroundColor: 'rgba(224,82,92,0.12)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },

  declineText: {
    color: '#D94D59',
    fontSize: 12,
    fontWeight: '900',
  },

  acceptButton: {
    flex: 1.4,
    minWidth: 0,
    height: 47,
    borderRadius: 13,
    overflow: 'hidden',
  },

  acceptGradient: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 7,
  },

  acceptText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    flexShrink: 1,
  },

  completedNotice: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },

  completedText: {
    flexShrink: 1,
    fontSize: 11,
    fontWeight: '800',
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
