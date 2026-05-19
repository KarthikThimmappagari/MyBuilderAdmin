// src/screens/ReferralList.jsx
import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';

import { useTheme } from '@/config';
import { Header, SafeAreaView, Icon } from '@/components';
import Text from '@/components/Text';
import { BaseStyle } from '@/config';

const GET_URL = 'https://buildncraft.in/api/get_referrals.php';

/* ===================== INFO ROW ===================== */
const InfoRow = ({ label, value, colors }) => (
  <View style={styles.infoRow}>
    <Text caption1 style={{ color: colors.textSecondary, flex: 1 }}>
      {label}
    </Text>
    <Text caption1 style={{ color: colors.text, flex: 1.3, fontWeight: '600' }}>
      {value || '—'}
    </Text>
  </View>
);

/* ===================== STATUS BADGE ===================== */
const StatusBadge = ({ status, colors }) => {
  const normalized = (status || '').toLowerCase();
  const bg =
    normalized === 'approved'
      ? '#4CAF50'
      : normalized === 'pending'
        ? '#FF9800'
        : colors.notification;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text caption2 whiteColor>
        {(status || 'unknown').toUpperCase()}
      </Text>
    </View>
  );
};

/* ===================== REFERRAL CARD ===================== */
const ReferralCard = ({ item, colors }) => {
  const [open, setOpen] = useState(false);

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((prev) => !prev);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      {/* ===== HEADER (ALWAYS VISIBLE) ===== */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleToggle}
        style={styles.cardHeader}
      >
        <View style={styles.leftIcon}>
          <View style={[styles.iconCircle, { backgroundColor: colors.divider }]}>
            <Icon name="user" size={18} color={colors.primary} />
          </View>
        </View>

        <View style={styles.headerBody}>
          <Text headline style={{ color: colors.text, fontWeight: '700' }}>
            {item.friend_name || '—'}
          </Text>
          {/* <Text body2 style={{ color: colors.textSecondary, marginTop: 4 }}>
            {item.friend_phone || '—'}
          </Text> */}
          <Text body2 style={{ color: colors.textSecondary, marginTop: 4 }}>
            {item.lead_ref_no || '—'}
          </Text>

        </View>

        <View style={styles.rightAction}>
          <StatusBadge status={item.reward_status || item.lead_status} colors={colors} />
          <Icon
            name={open ? 'angle-up' : 'angle-down'}
            size={18}
            color={colors.textSecondary}
            style={{ marginTop: 6 }}
          />
        </View>
      </TouchableOpacity>

      {/* ===== DROPDOWN CONTENT ===== */}
      {open && (
        <View style={[styles.dropdown, { borderTopColor: colors.divider }]}>
          {/* <InfoRow label="Referral No" value={item.lead_ref_no} colors={colors} /> */}

          <InfoRow label="Mobile No" value={item.friend_phone
          } colors={colors} />
          <InfoRow label="Email" value={item.friend_email} colors={colors} />
          <InfoRow label="Location" value={item.friend_location} colors={colors} />
          <InfoRow label="Lead Status" value={item.lead_status} colors={colors} />
          <InfoRow label="Reward Status" value={item.reward_status} colors={colors} />
          <InfoRow
            label="Reward Amount"
            value={item.reward_amount ? `₹ ${item.reward_amount}` : '—'}
            colors={colors}
          />
          <InfoRow label="Reward Percentage" value={item.reward_percentage} colors={colors} />

          {/* <InfoRow label="Created At" value={item.created_at} colors={colors} /> */}
          {/* <InfoRow label="Project Budget" value={item.project_budget} colors={colors} /> */}

          {item.approved_at && (
            <InfoRow label="Approved At" value={item.approved_at} colors={colors} />
          )}
          {item.paid_at && (
            <InfoRow label="Paid At" value={item.paid_at} colors={colors} />
          )}
        </View>
      )}
    </View>
  );
};

/* ===================== MAIN SCREEN ===================== */
export default function ReferralList({ navigation, route }) {
  const { colors } = useTheme();
  const [data, setData] = useState(route?.params?.referalData ?? []);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
      UIManager.setLayoutAnimationEnabledExperimental(true);
    }
    if ((!data || data.length === 0) && route?.params?.referalData == null) {
      fetchReferrals();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReferrals = async () => {
    try {
      setLoading(true);
      const res = await fetch(GET_URL);
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const json = await res.json();

      if (json.status === 'success') {
        setData(json.data || []);
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to fetch referrals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <Header
        title="Your Referrals"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL />
        )}
        onPressLeft={() => navigation.goBack()}

      />

      <View style={{ paddingHorizontal: 20, marginBottom: 12 }}>
        <View style={[styles.noticeCard, { backgroundColor: colors.card, borderColor: colors.divider }]}>
          <View style={styles.noticeIcon}>
            <Icon name="info-circle" size={16} color={colors.primary} />
          </View>
          <View style={styles.noticeTextWrap}>
            <Text body2 style={{ color: colors.text, fontWeight: '700' }}>
              Rewards are credited after successful conversion
            </Text>
            <Text caption1 style={{ color: colors.textSecondary, marginTop: 4, lineHeight: 18 }}>
              Reward amount and status appear once your referral starts a project and is verified.
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >

        {data && data.length > 0 ? (
          data.map(item => (
            <ReferralCard
              key={item.referral_id ?? item.friend_phone}
              item={item}
              colors={colors}
            />
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <Text body2 style={{ color: colors.textSecondary, textAlign: 'center' }}>
              {loading ? 'Loading referrals...' : 'No referrals to show yet.'}
            </Text>

            <TouchableOpacity
              style={[styles.refreshButton, { backgroundColor: colors.primary }]}
              onPress={fetchReferrals}
            >
              <Text body1 whiteColor bold>
                {loading ? 'Refreshing...' : 'Refresh'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* ===================== STYLES ===================== */
const styles = StyleSheet.create({
  safeArea: { flex: 1 },

  container: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 28,
  },

  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    ...BaseStyle.card,
  },
  noticeIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  noticeTextWrap: {
    flex: 1,
  },
  card: {
    borderRadius: 16,
    marginBottom: 12,
    ...BaseStyle.card,
  },

  cardHeader: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
  },

  leftIcon: {
    width: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerBody: {
    flex: 1,
    paddingLeft: 12,
  },

  rightAction: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },

  dropdown: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4,
    borderTopWidth: 1,
  },

  infoRow: {
    flexDirection: 'row',
    marginTop: 10,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 6,
  },

  emptyWrap: {
    padding: 20,
    alignItems: 'center',
  },

  refreshButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
});
