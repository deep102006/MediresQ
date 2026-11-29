
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

type FilterType = 'All' | 'Ambulance' | 'SOS';

type ActivityItem = {
  id: string;
  type: 'Ambulance' | 'SOS';
  title: string;
  description: string;
  date: string;
  time: string;
  status: 'Completed' | 'In Progress' | 'Cancelled';
  reference: string;
  location: string;
};

const demoActivities: ActivityItem[] = [
  {
    id: '1',
    type: 'Ambulance',
    title: 'Ambulance Request',
    description: 'Basic Life Support',
    date: '28 Nov 2026',
    time: '10:35 AM',
    status: 'Completed',
    reference: 'MRQ-AMB-001',
    location: 'Demo pickup location',
  },
  {
    id: '2',
    type: 'SOS',
    title: 'Emergency SOS',
    description: 'Emergency assistance demonstration',
    date: '25 Nov 2026',
    time: '04:20 PM',
    status: 'Cancelled',
    reference: 'MRQ-SOS-002',
    location: 'Demo location',
  },
  {
    id: '3',
    type: 'Ambulance',
    title: 'Ambulance Request',
    description: 'Advanced Life Support',
    date: '21 Nov 2026',
    time: '08:15 PM',
    status: 'In Progress',
    reference: 'MRQ-AMB-003',
    location: 'Demo pickup location',
  },
];

export default function ActivityScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  const colors = {
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8297A8' : '#8194A5',
    card: isDark ? 'rgba(27,48,64,0.76)' : 'rgba(255,255,255,0.58)',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    selected: isDark ? '#35A9B8' : '#087F91',
    tag: isDark ? 'rgba(53,169,184,0.15)' : 'rgba(8,127,145,0.09)',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#C6D9E7', '#DCEAF3', '#EAF2F7'];

  const filteredActivities = useMemo(() => {
    return activeFilter === 'All'
      ? demoActivities
      : demoActivities.filter((item) => item.type === activeFilter);
  }, [activeFilter]);

  const ambulanceCount = demoActivities.filter(
    (item) => item.type === 'Ambulance'
  ).length;

  const sosCount = demoActivities.filter(
    (item) => item.type === 'SOS'
  ).length;

  const completedCount = demoActivities.filter(
    (item) => item.status === 'Completed'
  ).length;

  const getStatusColor = (status: ActivityItem['status']) => {
    switch (status) {
      case 'Completed':
        return '#20A58A';
      case 'In Progress':
        return '#477CF5';
      case 'Cancelled':
        return '#E0525C';
    }
  };

  const getStatusBackground = (status: ActivityItem['status']) => {
    if (isDark) {
      switch (status) {
        case 'Completed':
          return 'rgba(32,165,138,0.17)';
        case 'In Progress':
          return 'rgba(71,124,245,0.18)';
        case 'Cancelled':
          return 'rgba(224,82,92,0.17)';
      }
    }

    switch (status) {
      case 'Completed':
        return '#E1F7EF';
      case 'In Progress':
        return '#E7F0FF';
      case 'Cancelled':
        return '#FFE9ED';
    }
  };

  const showActivityDetails = (item: ActivityItem) => {
    Alert.alert(
      item.title,
      `Reference: ${item.reference}\n\nType: ${item.type}\nDescription: ${item.description}\nDate: ${item.date}\nTime: ${item.time}\nStatus: ${item.status}\nLocation: ${item.location}\n\nThis is a sample demonstration record, not a real emergency request.`,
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

  const renderHeader = () => (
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

      <View style={styles.headerBrandContainer}>
        <Text style={[styles.headerBrand, { color: colors.text }]}>
          Medi<Text style={{ color: '#168FA1' }}>ResQ</Text>
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
          Your Activity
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
  );

  const renderSummary = () => (
    <View style={styles.summaryContainer}>
      <LinearGradient
        colors={
          isDark
            ? ['#176477', '#16465C', '#173B50']
            : ['#087F91', '#126C83', '#174D6B']
        }
        style={styles.summaryCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.summaryDecorationOne} />
        <View style={styles.summaryDecorationTwo} />

        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.summaryLabel}>Total Activities</Text>
            <Text style={styles.summaryNumber}>
              {demoActivities.length}
            </Text>
            <View style={styles.summaryCaptionRow}>
              <Ionicons
                name="time-outline"
                size={13}
                color="rgba(255,255,255,0.8)"
              />
              <Text style={styles.summaryCaption}>
                Your request overview
              </Text>
            </View>
          </View>

          <View style={styles.summaryIcon}>
            <Ionicons
              name="analytics-outline"
              size={28}
              color="#FFFFFF"
            />
          </View>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryBottom}>
          <View style={styles.summaryStat}>
            <View style={styles.summaryStatIcon}>
              <Ionicons name="medkit-outline" size={15} color="#B8F2E2" />
            </View>
            <Text style={styles.summarySmallLabel}>Ambulance</Text>
            <Text style={styles.summarySmallNumber}>{ambulanceCount}</Text>
          </View>

          <View style={styles.summaryStat}>
            <View style={styles.summaryStatIcon}>
              <Ionicons name="alert-circle-outline" size={15} color="#FFD0D0" />
            </View>
            <Text style={styles.summarySmallLabel}>SOS</Text>
            <Text style={styles.summarySmallNumber}>{sosCount}</Text>
          </View>

          <View style={styles.summaryStat}>
            <View style={styles.summaryStatIcon}>
              <Ionicons name="checkmark-circle-outline" size={15} color="#C6F5D8" />
            </View>
            <Text style={styles.summarySmallLabel}>Completed</Text>
            <Text style={styles.summarySmallNumber}>{completedCount}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  const renderFilters = () => {
    const filters: FilterType[] = ['All', 'Ambulance', 'SOS'];

    return (
      <View style={styles.filterContainer}>
        {filters.map((filter) => {
          const selected = activeFilter === filter;

          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: selected ? colors.selected : colors.card,
                  borderColor: selected ? colors.selected : colors.border,
                },
              ]}
            >
              {filter === 'Ambulance' && (
                <Ionicons
                  name="medkit-outline"
                  size={15}
                  color={selected ? '#FFFFFF' : colors.secondary}
                />
              )}

              {filter === 'SOS' && (
                <Ionicons
                  name="alert-circle-outline"
                  size={15}
                  color={selected ? '#FFFFFF' : colors.secondary}
                />
              )}

              <Text
                style={[
                  styles.filterText,
                  { color: selected ? '#FFFFFF' : colors.secondary },
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  };

  const renderActivityCard = (item: ActivityItem) => {
    const isAmbulance = item.type === 'Ambulance';
    const statusColor = getStatusColor(item.status);

    return (
      <Pressable
        key={item.id}
        onPress={() => showActivityDetails(item)}
        style={({ pressed }) => [
          styles.activityCard,
          { opacity: pressed ? 0.92 : 1 },
        ]}
      >
        <GlassCard>
          <View style={styles.activityTop}>
            <View
              style={[
                styles.activityIcon,
                {
                  backgroundColor: isAmbulance
                    ? 'rgba(32,165,138,0.13)'
                    : 'rgba(224,82,92,0.13)',
                },
              ]}
            >
              <Ionicons
                name={isAmbulance ? 'medkit-outline' : 'warning-outline'}
                size={24}
                color={isAmbulance ? '#20A58A' : '#E0525C'}
              />
            </View>

            <View style={styles.activityInfo}>
              <Text
                style={[styles.activityTitle, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.title}
              </Text>

              <Text
                style={[
                  styles.activityDescription,
                  { color: colors.secondary },
                ]}
              >
                {item.description}
              </Text>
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
              styles.activityDivider,
              { backgroundColor: colors.border },
            ]}
          />

          <View style={styles.activityBottom}>
            <View style={styles.dateContainer}>
              <Ionicons
                name="calendar-outline"
                size={15}
                color={colors.muted}
              />
              <Text style={[styles.dateText, { color: colors.secondary }]}>
                {item.date}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusBackground(item.status) },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: statusColor },
                ]}
              />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {item.status}
              </Text>
            </View>
          </View>

          <View style={styles.referenceRow}>
            <View style={styles.referenceContainer}>
              <Ionicons
                name="document-text-outline"
                size={13}
                color={colors.muted}
              />
              <Text style={[styles.referenceText, { color: colors.muted }]}>
                {item.reference}
              </Text>
            </View>

            <View style={styles.demoTag}>
              <View style={styles.demoDot} />
              <Text style={[styles.demoTagText, { color: colors.muted }]}>
                Demo
              </Text>
            </View>
          </View>

          <View style={styles.timeRow}>
            <Ionicons
              name="time-outline"
              size={13}
              color={colors.muted}
            />
            <Text style={[styles.timeText, { color: colors.muted }]}>
              {item.time}
            </Text>
          </View>
        </GlassCard>
      </Pressable>
    );
  };

  const renderEmptyState = () => (
    <GlassCard style={styles.emptyCard}>
      <View
        style={[
          styles.emptyIcon,
          { backgroundColor: colors.tag },
        ]}
      >
        <Ionicons
          name="clipboard-outline"
          size={32}
          color={colors.selected}
        />
      </View>

      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No activities found
      </Text>

      <Text style={[styles.emptyDescription, { color: colors.secondary }]}>
        There are no records in this category yet.
      </Text>

      <Pressable
        onPress={() => setActiveFilter('All')}
        style={[
          styles.resetButton,
          { backgroundColor: colors.selected },
        ]}
      >
        <Text style={styles.resetButtonText}>View all activities</Text>
      </Pressable>
    </GlassCard>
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

      {renderHeader()}

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.pageHeading}>
          <View style={styles.eyebrow}>
            <Ionicons
              name="pulse-outline"
              size={14}
              color={colors.selected}
            />
            <Text style={[styles.eyebrowText, { color: colors.selected }]}>
              YOUR RECORDS
            </Text>
          </View>

          <Text style={[styles.pageTitle, { color: colors.text }]}>
            My Activity
          </Text>

          <Text style={[styles.pageSubtitle, { color: colors.secondary }]}>
            Track your emergency requests and history.
          </Text>
        </View>

        {renderSummary()}

        <View style={styles.historyHeading}>
          <View>
            <Text style={[styles.historyTitle, { color: colors.text }]}>
              Request History
            </Text>
            <Text style={[styles.historySubtitle, { color: colors.secondary }]}>
              Your recent activity
            </Text>
          </View>

          <View style={[styles.historyCountPill, { backgroundColor: colors.tag }]}>
            <Text style={[styles.historyCount, { color: colors.selected }]}>
              {filteredActivities.length} records
            </Text>
          </View>
        </View>

        {renderFilters()}

        {filteredActivities.length > 0 ? (
          filteredActivities.map(renderActivityCard)
        ) : (
          renderEmptyState()
        )}

        <View style={styles.footerNote}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color={colors.secondary}
          />
          <Text style={[styles.footerText, { color: colors.secondary }]}>
            Activity records shown here are sample data for demonstration.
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
    top: 150,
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
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerBrandContainer: {
    alignItems: 'center',
  },

  headerBrand: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    width: '100%',
    paddingHorizontal: 19,
    paddingTop: 15,
    paddingBottom: 38,
    alignItems: 'stretch',
  },

  pageHeading: {
    marginBottom: 21,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 9,
  },

  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  pageTitle: {
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  pageSubtitle: {
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  summaryContainer: {
    width: '100%',
    marginBottom: 28,
  },

  summaryCard: {
    width: '100%',
    borderRadius: 23,
    padding: 19,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#087F91',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  summaryDecorationOne: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    top: -90,
    right: -30,
  },

  summaryDecorationTwo: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
    bottom: -70,
    right: 60,
  },

  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  summaryLabel: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: 13,
    fontWeight: '600',
  },

  summaryNumber: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
    marginTop: 3,
  },

  summaryCaptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },

  summaryCaption: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 10,
    fontWeight: '600',
  },

  summaryIcon: {
    width: 51,
    height: 51,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.23)',
    marginTop: 18,
    marginBottom: 15,
  },

  summaryBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },

  summaryStat: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
  },

  summaryStatIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 7,
  },

  summarySmallLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.78)',
    fontWeight: '600',
    textAlign: 'center',
  },

  summarySmallNumber: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: '900',
    marginTop: 3,
  },

  historyHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 14,
  },

  historyTitle: {
    fontSize: 20,
    fontWeight: '800',
  },

  historySubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  historyCountPill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },

  historyCount: {
    fontSize: 10,
    fontWeight: '800',
  },

  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 17,
  },

  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 13,
    borderWidth: 1,
  },

  filterText: {
    fontSize: 12,
    fontWeight: '800',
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

  activityCard: {
    width: '100%',
    marginBottom: 13,
  },

  activityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  activityInfo: {
    flex: 1,
    minWidth: 0,
  },

  activityTitle: {
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 19,
  },

  activityDescription: {
    fontSize: 11,
    marginTop: 4,
  },

  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(130,155,170,0.10)',
    flexShrink: 0,
  },

  activityDivider: {
    height: 1,
    marginVertical: 14,
  },

  activityBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },

  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  dateText: {
    fontSize: 11,
    fontWeight: '600',
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },

  referenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 13,
    gap: 8,
  },

  referenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },

  referenceText: {
    fontSize: 10,
    fontWeight: '600',
  },

  demoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  demoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D58A2F',
  },

  demoTagText: {
    fontSize: 10,
    fontWeight: '700',
  },

  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 7,
  },

  timeText: {
    fontSize: 10,
    fontWeight: '600',
  },

  emptyCard: {
    minHeight: 225,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 23,
  },

  emptyIcon: {
    width: 61,
    height: 61,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  emptyDescription: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 7,
  },

  resetButton: {
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
    marginTop: 17,
  },

  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  footerNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 7,
    marginTop: 13,
    paddingHorizontal: 7,
  },

  footerText: {
    fontSize: 11,
    textAlign: 'center',
    flexShrink: 1,
    lineHeight: 18,
  },
});
