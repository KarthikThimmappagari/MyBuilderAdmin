import React, { useState, useEffect } from 'react';
import { ScrollView, View, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { useTheme } from '@/config';
import { Text, Icon } from '@/components';
import VendorBaseScreen from '@/screens/VendorCommon/VendorBaseScreen';
import { useSelector } from 'react-redux';
import moment from 'moment';

const { width } = Dimensions.get('window');

const P = {
  bg: '#F8FAFC',
  primary: '#3498DB',
  accent: '#2980B9',
  card: '#FFFFFF',
  text: '#1E293B',
  secondaryText: '#64748B',
  border: '#E2E8F0',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  info: '#3B82F6',
};

const VendorDashboard = ({ navigation }) => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const partyId = user?.party_id || user?.id;
      const response = await fetch(`https://buildncraft.in/api/vendor/dashboard.php?party_id=${partyId}`);
      const result = await response.json();
      if (result.status) {
        setData(result);
      }
    } catch (error) {
      console.error("Vendor Dashboard Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const formatCurrency = (val) => {
    const num = parseFloat(val) || 0;
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <View style={styles.statCard}>
      <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
        <Icon name={icon} size={18} color={color} />
      </View>
      <View style={{ marginTop: 12 }}>
        <Text title3 bold style={{ color: P.text }}>{value}</Text>
        <Text overline bold style={{ color: P.secondaryText, marginTop: 4 }}>{title.toUpperCase()}</Text>
        {subtitle && <Text caption2 style={{ color: P.secondaryText, marginTop: 2 }}>{subtitle}</Text>}
      </View>
    </View>
  );

  if (loading && !data) {
    return (
      <VendorBaseScreen title="Vendor Dashboard">
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={P.primary} />
          <Text caption1 style={{ marginTop: 10 }}>Loading Portal...</Text>
        </View>
      </VendorBaseScreen>
    );
  }

  const stats = data?.statistics || {};

  return (
    <VendorBaseScreen
      title="Vendor Dashboard"
      activeItem="vendor_dashboard"
      renderRight={() => (
        <TouchableOpacity style={styles.profileBtn} onPress={() => {
          // navigation.navigate('Profile')

        }}>
          <Icon name="user-circle" size={24} color={P.secondaryText} />
        </TouchableOpacity>
      )}
    >
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.welcomeSection}>
          <Text caption1 bold style={{ color: P.primary, letterSpacing: 1, marginBottom: 5 }}>WELCOME BACK</Text>
          <Text title2 bold style={{ color: P.text }}>{user?.first_name || data?.vendor?.party_name || user?.party_name || 'Vendor'}</Text>
          <Text caption1 style={{ color: P.secondaryText, marginTop: 4 }}>
            {user?.role_name || user?.role || 'Vendor Partner'} • {moment().format('dddd, Do MMMM YYYY')}
          </Text>
        </View>

        <View style={styles.grid}>
          <StatCard
            title="Materials Supplied"
            value={stats.materials_supplied?.total_grn_count || 0}
            subtitle={formatCurrency(stats.materials_supplied?.total_grn_value)}
            icon="truck-loading"
            color={P.info}
          />
          <StatCard
            title="Returns"
            value={stats.materials_returned?.total_returns || 0}
            subtitle={`${stats.materials_returned?.total_return_qty || 0} items`}
            icon="undo"
            color={P.danger}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text headline bold style={{ color: P.text }}>Financial Overview</Text>
        </View>

        <View style={styles.financeCard}>
          <View style={styles.financeRow}>
            <View>
              <Text caption1 style={{ color: P.secondaryText }}>Total Billed</Text>
              <Text title3 bold style={{ color: P.text }}>{formatCurrency(stats.finance?.total_grn_value)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text caption1 style={{ color: P.secondaryText }}>Total Paid</Text>
              <Text title3 bold style={{ color: P.success }}>{formatCurrency(stats.finance?.total_paid_to_vendor)}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.financeRow}>
            <Text headline bold style={{ color: P.text }}>Outstanding</Text>
            <Text headline bold style={{ color: stats.finance?.outstanding_balance > 0 ? P.danger : P.success }}>
              {formatCurrency(stats.finance?.outstanding_balance)}
            </Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text headline bold style={{ color: P.text }}>Material Requests</Text>
        </View>

        <View style={styles.requestOverview}>
          <View style={styles.requestStat}>
            <Text title2 bold style={{ color: P.warning }}>{stats.material_requests?.pending || 0}</Text>
            <Text overline bold style={{ color: P.secondaryText }}>PENDING</Text>
          </View>
          <View style={styles.reqDivider} />
          <View style={styles.requestStat}>
            <Text title2 bold style={{ color: P.success }}>{stats.material_requests?.approved || 0}</Text>
            <Text overline bold style={{ color: P.secondaryText }}>APPROVED</Text>
          </View>
          <View style={styles.reqDivider} />
          <View style={styles.requestStat}>
            <Text title2 bold style={{ color: P.info }}>{stats.material_requests?.received || 0}</Text>
            <Text overline bold style={{ color: P.secondaryText }}>RECEIVED</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text headline bold style={{ color: P.text }}>My Projects</Text>
          <TouchableOpacity onPress={() => navigation.navigate('VendorProjects')}>
            <Text caption1 bold style={{ color: P.primary }}>View All</Text>
          </TouchableOpacity>
        </View>

        {data?.projects?.map((proj, idx) => (
          <TouchableOpacity key={idx} style={styles.projectItem} activeOpacity={0.7}>
            <View style={styles.projectIcon}>
              <Icon name="building" size={16} color={P.primary} />
            </View>
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text body2 bold style={{ color: P.text }}>{proj.name}</Text>
              <Text caption2 style={{ color: P.secondaryText }}>Status: {proj.status?.toUpperCase()}</Text>
            </View>
            <Icon name="chevron-right" size={12} color={P.border} />
          </TouchableOpacity>
        ))}

      </ScrollView>
    </VendorBaseScreen>
  );
};

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  welcomeSection: { marginBottom: 25 },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: {
    width: '48%',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: P.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5
  },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, marginTop: 10 },
  financeCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: P.border,
    marginBottom: 20
  },
  financeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  divider: { height: 1, backgroundColor: P.border, marginVertical: 15 },
  requestOverview: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: P.border,
    justifyContent: 'space-around',
    marginBottom: 20
  },
  requestStat: { alignItems: 'center' },
  reqDivider: { width: 1, height: '60%', backgroundColor: P.border },
  projectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: P.border
  },
  projectIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F0F7FF',
    alignItems: 'center',
    justifyContent: 'center'
  },
  profileBtn: { marginRight: 15 }
});

export default VendorDashboard;
