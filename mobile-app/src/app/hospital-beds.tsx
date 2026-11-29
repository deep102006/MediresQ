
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

type BedDepartment = {
  id: string;
  name: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  total: number;
  occupied: number;
};

export default function HospitalBedsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useAppTheme();

  const [departments, setDepartments] = useState<BedDepartment[]>([
    {
      id: 'general',
      name: 'General Ward',
      description: 'Standard patient accommodation',
      icon: 'bed-outline',
      color: '#3985C9',
      total: 70,
      occupied: 52,
    },
    {
      id: 'icu',
      name: 'ICU',
      description: 'Intensive care unit',
      icon: 'heart-outline',
      color: '#E0525C',
      total: 20,
      occupied: 16,
    },
    {
      id: 'emergency',
      name: 'Emergency Ward',
      description: 'Emergency patient beds',
      icon: 'medical-outline',
      color: '#D4862C',
      total: 20,
      occupied: 18,
    },
    {
      id: 'private',
      name: 'Private Ward',
      description: 'Private patient rooms',
      icon: 'home-outline',
      color: '#8061C9',
      total: 10,
      occupied: 4,
    },
  ]);

  const c = {
    text: isDark ? '#F3F8FC' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8196A8' : '#8296A8',
    card: isDark
      ? 'rgba(27,48,64,0.86)'
      : 'rgba(255,255,255,0.68)',
    border: isDark
      ? 'rgba(255,255,255,0.13)'
      : 'rgba(255,255,255,0.85)',
    background: isDark ? '#101D29' : '#C6D9E7',
    teal: '#087F91',
  };

  const totalBeds = departments.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const occupiedBeds = departments.reduce(
    (sum, item) => sum + item.occupied,
    0
  );

  const availableBeds = totalBeds - occupiedBeds;

  const occupancy =
    totalBeds > 0
      ? Math.round((occupiedBeds / totalBeds) * 100)
      : 0;

  const updateBeds = (id: string, change: number) => {
    setDepartments((previous) =>
      previous.map((department) => {
        if (department.id !== id) return department;

        const nextOccupied = department.occupied + change;

        if (
          nextOccupied < 0 ||
          nextOccupied > department.total
        ) {
          Alert.alert(
            'Cannot update beds',
            nextOccupied < 0
              ? 'There are no occupied beds left to free.'
              : 'All beds in this department are already occupied.'
          );

          return department;
        }

        return {
          ...department,
          occupied: nextOccupied,
        };
      })
    );
  };

  const updateCapacity = (id: string, change: number) => {
    setDepartments((previous) =>
      previous.map((department) => {
        if (department.id !== id) return department;

        const nextTotal = department.total + change;

        if (nextTotal < department.occupied) {
          Alert.alert(
            'Cannot reduce capacity',
            'Total beds cannot be lower than occupied beds.'
          );

          return department;
        }

        if (nextTotal < 1 || nextTotal > 500) {
          Alert.alert(
            'Capacity limit',
            'Department capacity must be between 1 and 500.'
          );

          return department;
        }

        return {
          ...department,
          total: nextTotal,
        };
      })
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
        intensity={isDark ? 27 : 42}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: c.card,
              borderColor: c.border,
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const renderDepartment = (department: BedDepartment) => {
    const available = department.total - department.occupied;

    const occupiedPercentage = Math.round(
      (department.occupied / department.total) * 100
    );

    return (
      <GlassCard
        key={department.id}
        style={styles.departmentWrapper}
        contentStyle={styles.departmentCard}
      >
        {/* DEPARTMENT HEADER */}
        <View style={styles.departmentHeader}>
          <View
            style={[
              styles.departmentIcon,
              {
                backgroundColor: department.color + '20',
              },
            ]}
          >
            <Ionicons
              name={department.icon}
              size={24}
              color={department.color}
            />
          </View>

          <View style={styles.departmentInfo}>
            <Text
              style={[styles.departmentName, { color: c.text }]}
              numberOfLines={1}
            >
              {department.name}
            </Text>

            <Text
              style={[
                styles.departmentDescription,
                { color: c.secondary },
              ]}
              numberOfLines={2}
            >
              {department.description}
            </Text>
          </View>

          <View
            style={[
              styles.availabilityBadge,
              {
                backgroundColor:
                  available > 0 ? '#168A5B20' : '#E0525C20',
              },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    available > 0 ? '#168A5B' : '#E0525C',
                },
              ]}
            />

            <Text
              style={[
                styles.availabilityText,
                {
                  color: available > 0 ? '#168A5B' : '#E0525C',
                },
              ]}
            >
              {available > 0 ? 'Available' : 'Full'}
            </Text>
          </View>
        </View>

        {/* BED STATISTICS */}
        <View style={styles.departmentStats}>
          <View style={styles.statItem}>
            <Text style={[styles.bigNumber, { color: '#168A5B' }]}>
              {available}
            </Text>
            <Text style={[styles.numberLabel, { color: c.secondary }]}>
              Available
            </Text>
          </View>

          <View
            style={[
              styles.statDivider,
              { backgroundColor: c.border },
            ]}
          />

          <View style={styles.statItem}>
            <Text style={[styles.bigNumber, { color: '#D4862C' }]}>
              {department.occupied}
            </Text>
            <Text style={[styles.numberLabel, { color: c.secondary }]}>
              Occupied
            </Text>
          </View>

          <View
            style={[
              styles.statDivider,
              { backgroundColor: c.border },
            ]}
          />

          <View style={styles.statItem}>
            <Text style={[styles.bigNumber, { color: c.text }]}>
              {department.total}
            </Text>
            <Text style={[styles.numberLabel, { color: c.secondary }]}>
              Total
            </Text>
          </View>
        </View>

        {/* OCCUPANCY */}
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { color: c.secondary }]}>
            Occupancy
          </Text>

          <Text
            style={[
              styles.progressValue,
              { color: department.color },
            ]}
          >
            {occupiedPercentage}%
          </Text>
        </View>

        <View
          style={[
            styles.progressTrack,
            {
              backgroundColor: isDark ? '#304758' : '#D8E5EC',
            },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${occupiedPercentage}%`,
                backgroundColor: department.color,
              },
            ]}
          />
        </View>

        {/* UPDATE OCCUPANCY */}
        <View
          style={[
            styles.controlsDivider,
            { backgroundColor: c.border },
          ]}
        />

        <Text style={[styles.controlHeading, { color: c.text }]}>
          Update occupancy
        </Text>

        <Text
          style={[
            styles.controlDescription,
            { color: c.secondary },
          ]}
        >
          Mark a bed as:
        </Text>

        <View style={styles.controlButtons}>
          <Pressable
            onPress={() => updateBeds(department.id, -1)}
            style={styles.freeButton}
          >
            <Ionicons name="remove-circle-outline" size={18} color="#168A5B" />
            <Text style={styles.freeButtonText}>Free a bed</Text>
          </Pressable>

          <Pressable
            onPress={() => updateBeds(department.id, 1)}
            style={styles.occupyButton}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.occupyButtonText}>Occupy a bed</Text>
          </Pressable>
        </View>

        {/* CAPACITY */}
        <View
          style={[
            styles.capacityRow,
            { borderTopColor: c.border },
          ]}
        >
          <View style={styles.capacityInfo}>
            <Text style={[styles.capacityLabel, { color: c.text }]}>
              Total capacity
            </Text>

            <Text
              style={[
                styles.capacityHint,
                { color: c.secondary },
              ]}
            >
              Adjust department beds
            </Text>
          </View>

          <View style={styles.capacityControls}>
            <Pressable
              onPress={() => updateCapacity(department.id, -1)}
              style={[
                styles.capacityButton,
                { backgroundColor: c.background },
              ]}
            >
              <Ionicons name="remove" size={18} color={c.text} />
            </Pressable>

            <Text style={[styles.capacityValue, { color: c.text }]}>
              {department.total}
            </Text>

            <Pressable
              onPress={() => updateCapacity(department.id, 1)}
              style={[
                styles.capacityButton,
                { backgroundColor: c.background },
              ]}
            >
              <Ionicons name="add" size={18} color={c.text} />
            </Pressable>
          </View>
        </View>
      </GlassCard>
    );
  };

  return (
    <LinearGradient
      colors={
        isDark
          ? ['#101D29', '#142635', '#172A39']
          : ['#DCEAF3', '#C6D9E7', '#D5E6F0']
      }
      style={styles.container}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      {/* BACKGROUND DECORATION */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          styles.orbOne,
          {
            backgroundColor: isDark ? '#087F91' : '#A6DFE5',
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.orb,
          styles.orbTwo,
          {
            backgroundColor: isDark ? '#6952A5' : '#C7B9E9',
          },
        ]}
      />

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: insets.top + 14,
            paddingBottom: insets.bottom + 35,
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.headerButton}
          >
            <BlurView
              intensity={35}
              tint={isDark ? 'dark' : 'light'}
              style={styles.headerButtonInner}
            >
              <Ionicons name="arrow-back" size={21} color={c.text} />
            </BlurView>
          </Pressable>

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: c.text }]}>
              Bed Management
            </Text>
            <Text
              style={[
                styles.headerSubtitle,
                { color: c.secondary },
              ]}
            >
              Hospital capacity overview
            </Text>
          </View>

          <Pressable
            onPress={toggleTheme}
            style={styles.headerButton}
          >
            <BlurView
              intensity={35}
              tint={isDark ? 'dark' : 'light'}
              style={styles.headerButtonInner}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={21}
                color={c.text}
              />
            </BlurView>
          </Pressable>
        </View>

        {/* SUMMARY CARD */}
        <LinearGradient
          colors={
            isDark
              ? ['#087F91', '#15536D']
              : ['#087F91', '#15536D']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.summaryCard}
        >
          <View style={styles.summaryTop}>
            <View style={styles.summaryInfo}>
              <Text style={styles.summaryLabel}>
                TOTAL BED CAPACITY
              </Text>

              <Text style={styles.summaryValue}>
                {totalBeds}
              </Text>

              <Text style={styles.summaryCaption}>
                Across all departments
              </Text>
            </View>

            <View style={styles.summaryIcon}>
              <Ionicons name="bed" size={30} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.summaryDivider} />

          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryStatValue}>
                {availableBeds}
              </Text>
              <Text style={styles.summaryStatLabel}>
                Available
              </Text>
            </View>

            <View style={styles.summaryStat}>
              <Text style={styles.summaryStatValue}>
                {occupiedBeds}
              </Text>
              <Text style={styles.summaryStatLabel}>
                Occupied
              </Text>
            </View>

            <View style={styles.summaryStat}>
              <Text style={styles.summaryStatValue}>
                {occupancy}%
              </Text>
              <Text style={styles.summaryStatLabel}>
                Occupancy
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* INFORMATION NOTICE */}
        <GlassCard contentStyle={styles.noticeContent}>
          <View style={styles.noticeIcon}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color="#3985C9"
            />
          </View>

          <Text style={[styles.noticeText, { color: c.secondary }]}>
            Demo mode: Changes update this screen locally and are not
            saved to a server.
          </Text>
        </GlassCard>

        {/* DEPARTMENT SECTION */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionInfo}>
            <Text style={[styles.sectionTitle, { color: c.text }]}>
              Departments
            </Text>

            <Text
              style={[
                styles.sectionSubtitle,
                { color: c.secondary },
              ]}
            >
              Manage occupancy and capacity
            </Text>
          </View>

          <View style={styles.departmentCount}>
            <Text style={styles.departmentCountText}>
              {departments.length} Units
            </Text>
          </View>
        </View>

        {/* DEPARTMENT CARDS */}
        <View style={styles.departmentList}>
          {departments.map(renderDepartment)}
        </View>

        {/* ADD DEPARTMENT */}
        <Pressable
          onPress={() =>
            Alert.alert(
              'Bed Management',
              'Additional departments can be configured after backend integration.'
            )
          }
          style={styles.addDepartmentButton}
        >
          <Ionicons
            name="add-circle-outline"
            size={21}
            color="#087F91"
          />
          <Text style={styles.addDepartmentText}>
            Add Department
          </Text>
        </Pressable>

        <Text style={[styles.footerText, { color: c.secondary }]}>
          MediResQ · Hospital Bed Management · Demo Version
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    width: '100%',
    paddingHorizontal: 19,
    flexGrow: 1,
    alignItems: 'stretch',
  },

  orb: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 120,
    opacity: 0.13,
  },

  orbOne: {
    top: 180,
    right: -120,
  },

  orbTwo: {
    top: 650,
    left: -145,
  },

  /* HEADER */

  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 24,
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  headerButtonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  /* SUMMARY */

  summaryCard: {
    width: '100%',
    borderRadius: 24,
    padding: 20,
    elevation: 5,
    shadowColor: '#087F91',
    shadowOpacity: 0.2,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 5 },
  },

  summaryTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  summaryInfo: {
    flex: 1,
    minWidth: 0,
  },

  summaryLabel: {
    color: '#D9F2F4',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.3,
  },

  summaryValue: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '900',
    marginTop: 5,
  },

  summaryCaption: {
    color: '#D9F2F4',
    fontSize: 11,
    marginTop: 2,
  },

  summaryIcon: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.17)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  summaryDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.28)',
    marginVertical: 19,
  },

  summaryStats: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  summaryStat: {
    flex: 1,
    minWidth: 0,
  },

  summaryStatValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },

  summaryStatLabel: {
    color: '#D9F2F4',
    fontSize: 11,
    marginTop: 4,
  },

  /* GLASS CARD SYSTEM */

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    minWidth: 0,
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
    alignSelf: 'stretch',
  },

  glassContent: {
    width: '100%',
    alignSelf: 'stretch',
    minWidth: 0,
    borderRadius: 21,
    borderWidth: 1,
  },

  /* NOTICE */

  noticeContent: {
    marginTop: 16,
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  noticeIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#3985C920',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  noticeText: {
    flex: 1,
    minWidth: 0,
    fontSize: 11,
    lineHeight: 17,
    fontWeight: '600',
  },

  /* SECTION HEADER */

  sectionHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 27,
    marginBottom: 15,
  },

  sectionInfo: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '900',
  },

  sectionSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  departmentCount: {
    backgroundColor: 'rgba(8,127,145,0.12)',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
  },

  departmentCountText: {
    color: '#087F91',
    fontSize: 11,
    fontWeight: '900',
  },

  /* DEPARTMENT LIST */

  departmentList: {
    width: '100%',
    alignSelf: 'stretch',
    gap: 14,
  },

  departmentWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    flexGrow: 0,
    flexShrink: 0,
  },

  departmentCard: {
    width: '100%',
    padding: 16,
  },

  departmentHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  departmentIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  departmentInfo: {
    flex: 1,
    minWidth: 0,
  },

  departmentName: {
    fontSize: 14,
    fontWeight: '900',
  },

  departmentDescription: {
    fontSize: 10,
    marginTop: 4,
    lineHeight: 14,
  },

  availabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 0,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  availabilityText: {
    fontSize: 10,
    fontWeight: '900',
  },

  /* DEPARTMENT STATISTICS */

  departmentStats: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 21,
  },

  statItem: {
    flex: 1,
    alignItems: 'center',
    minWidth: 0,
  },

  bigNumber: {
    fontSize: 23,
    fontWeight: '900',
  },

  numberLabel: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '700',
  },

  statDivider: {
    width: 1,
    height: 34,
    marginHorizontal: 5,
  },

  /* OCCUPANCY */

  progressHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
  },

  progressLabel: {
    fontSize: 11,
    fontWeight: '700',
  },

  progressValue: {
    fontSize: 12,
    fontWeight: '900',
  },

  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 10,
  },

  controlsDivider: {
    width: '100%',
    height: 1,
    marginVertical: 17,
  },

  controlHeading: {
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 5,
  },

  controlDescription: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 11,
  },

  /* BED CONTROLS */

  controlButtons: {
    width: '100%',
    flexDirection: 'row',
    gap: 9,
  },

  freeButton: {
    flex: 1,
    minWidth: 0,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#168A5B20',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 5,
  },

  freeButtonText: {
    color: '#168A5B',
    fontSize: 11,
    fontWeight: '900',
  },

  occupyButton: {
    flex: 1,
    minWidth: 0,
    height: 43,
    borderRadius: 12,
    backgroundColor: '#087F91',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 5,
  },

  occupyButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },

  /* CAPACITY */

  capacityRow: {
    width: '100%',
    borderTopWidth: 1,
    marginTop: 17,
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  capacityInfo: {
    flex: 1,
    minWidth: 0,
  },

  capacityLabel: {
    fontSize: 12,
    fontWeight: '800',
  },

  capacityHint: {
    fontSize: 10,
    marginTop: 3,
  },

  capacityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    flexShrink: 0,
  },

  capacityButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  capacityValue: {
    fontSize: 15,
    fontWeight: '900',
    minWidth: 25,
    textAlign: 'center',
  },

  /* ADD DEPARTMENT */

  addDepartmentButton: {
    width: '100%',
    height: 51,
    borderRadius: 15,
    borderWidth: 1.5,
    borderColor: '#087F9150',
    borderStyle: 'dashed',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    marginTop: 18,
  },

  addDepartmentText: {
    color: '#087F91',
    fontSize: 13,
    fontWeight: '900',
  },

  footerText: {
    width: '100%',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 23,
  },
});
