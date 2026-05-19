
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ActivityIndicator,
  FlatList,
  RefreshControl,
  Alert
} from 'react-native';
import { Text, Icon, TextInput } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';
import { useSelector } from 'react-redux';

// Modern Color Palette
const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50', // Navy
  accent: '#E74C3C', // Red (Money Out)
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60', // Green (Money In)
  warning: '#F39C12',
  info: '#3498DB',
  purple: '#8E44AD',
  teal: '#16A085',
  balanceCard: '#1E293B',
};

const AdminFinance = () => {
  const navigation = useNavigation();
  const { user } = useSelector((state) => state.auth);
  const { permissions: rolesPermissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? rolesPermissions[user?.role_id] : null;

  const isSuperAdmin = user?.role_id == 10;

  const checkPerm = (module, action = 'view') => {
    if (isSuperAdmin) return true;
    if (!userRolePermissions) return true;

    const modulePerms = userRolePermissions.module_permissions?.[module];
    if (modulePerms && modulePerms[action]) {
      return true;
    }
    return false;
  };

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All');

  const API_URL = 'https://buildncraft.in/api/admin/finance.php';

  useEffect(() => {
    fetchFinanceData();
  }, []);

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setSummary(result.summary);
        setTransactions(result.transactions || []);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch financial records');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFinanceData();
  };

  const filteredTransactions = transactions.filter(t => {
    const query = searchQuery.toLowerCase();
    const inSearch = t.party_name?.toLowerCase().includes(query) ||
      t.notes?.toLowerCase().includes(query) ||
      t.type?.toLowerCase().includes(query);
    const inFilter = filterType === 'All' ||
      (filterType === 'In' && (t.type?.toLowerCase() === 'payment in' || t.type?.toLowerCase() === 'Schedule Payment' || t.is_credit === true)) ||
      (filterType === 'Out' && (t.type?.toLowerCase() === 'payment out' || t.is_credit === false));
    return inSearch && inFilter;
  });

  const renderSummary = () => {
    if (!summary) return null;
    return (
      <View style={styles.analyticsShelf}>
        <View style={styles.shelfHeader}>
          <Text headline bold style={{ color: P.text }}>Cash Flow Summary</Text>
          <Text caption2 style={{ color: P.subText }}>Last updated today</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <AnalyticCard
            label="Net Balance"
            count={`₹${(summary.total_balance / 100000).toFixed(1)}L`}
            icon="wallet"
            color={P.primary}
            bg="#F1F5F9"
            fullCount={`₹${summary.total_balance.toLocaleString()}`}
          />
          <AnalyticCard
            label="Total In"
            count={`₹${(summary.total_in / 100000).toFixed(1)}L`}
            icon="arrow-down"
            color={P.success}
            bg={P.success + '15'}
          />
          <AnalyticCard
            label="Total Out"
            count={`₹${(summary.total_out / 100000).toFixed(1)}L`}
            icon="arrow-up"
            color={P.accent}
            bg={P.accent + '15'}
          />
          <AnalyticCard
            label="Transactions"
            count={summary.total_transactions}
            icon="exchange-alt"
            color={P.purple}
            bg="#F3E5F5"
          />
        </ScrollView>
      </View>
    );
  };

  const renderTransaction = ({ item }) => {
    const isOut = item.type?.toLowerCase().includes('out');
    return (
      <View style={styles.transCard}>
        <View style={styles.transLeft}>
          <View style={[styles.typeIcon, { backgroundColor: isOut ? P.accent + '15' : P.success + '15' }]}>
            <Icon name={isOut ? 'arrow-up' : 'arrow-down'} size={14} color={isOut ? P.accent : P.success} />
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text body2 bold style={{ color: P.text }}>{item.party_name}</Text>
            <Text overline bold style={{ color: P.subText, marginTop: 2 }}>
              {item.type.toUpperCase()} • {moment(item.payment_date).format('DD MMM, YYYY')}
            </Text>
          </View>
        </View>
        <View style={styles.transRight}>
          <Text title3 bold style={{ color: isOut ? P.accent : P.success }}>
            {isOut ? '-' : '+'}₹{item.amount.toLocaleString()}
          </Text>
          <View style={styles.statusRow}>
            <Icon
              name={item.status === 'cash' ? 'money-bill-wave' : 'university'}
              size={10}
              color={P.subText}
            />
            <Text overline style={{ color: P.subText, marginLeft: 5 }}>{item.status?.replace('_', ' ').toUpperCase()}</Text>
          </View>
        </View>
        {item.notes ? (
          <View style={styles.noteLine}>
            <Text caption2 italic style={{ color: P.subText }}>{item.notes}</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <AdminBaseScreen
      title="Finance"
      renderTitle={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text title2 bold style={{ color: P.text }}>Finance</Text>
            <Text caption1 style={{ color: P.subText }}>Company accounts & ledger</Text>
          </View>
          {/* {checkPerm('finance', 'add') && (
            <TouchableOpacity style={styles.exportBtn} onPress={() => Alert.alert('Add', 'Add transaction coming soon')}>
              <Icon name="plus" size={14} color="#FFF" />
              <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>Add</Text>
            </TouchableOpacity>
          )} */}
        </View>
        {renderSummary()}

        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Icon name="search" size={16} color={P.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by party, notes or ID..."
              placeholderTextColor={P.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <View style={styles.filterBar}>
            {['All', 'In', 'Out'].map(type => (
              <TouchableOpacity
                key={type}
                onPress={() => setFilterType(type)}
                style={[styles.filterTab, filterType === type && styles.filterTabActive]}
              >
                <Text overline bold style={{ color: filterType === type ? '#FFF' : P.subText }}>{type.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item, index) => `${item.transaction_id || ''}-${index}`}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Icon name="file-invoice-dollar" size={50} color={P.border} />
              <Text body2 style={{ color: P.subText, marginTop: 15 }}>No transactions found.</Text>
            </View>
          }
        />
      </View>
    </AdminBaseScreen>
  );
};

// --- Helpers ---

const AnalyticCard = ({ label, count, color, bg, icon, fullCount }) => (
  <View style={styles.anaCard}>
    <View style={styles.anaIconRow}>
      <View style={[styles.cardIconWrap, { backgroundColor: bg }]}>
        <Icon name={icon} size={14} color={color} />
      </View>
      <Text title3 bold style={{ color: P.text }}>{count}</Text>
    </View>
    <View style={{ marginTop: 10 }}>
      <Text overline bold style={{ color: P.subText }}>{label.toUpperCase()}</Text>
      {fullCount && <Text caption2 style={{ color: P.subText, fontSize: 9 }}>{fullCount}</Text>}
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20,
  },
  exportBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary,
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, elevation: 3
  },
  analyticsShelf: {
    backgroundColor: '#FFF', paddingVertical: 20, borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    marginBottom: 10, shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3
  },
  shelfHeader: { paddingHorizontal: 20, marginBottom: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  anaCard: {
    minWidth: 150, backgroundColor: '#FFF', borderRadius: 18, padding: 12, marginRight: 12, height: 85,
    borderWidth: 1, borderColor: P.border, justifyContent: 'center'
  },
  anaIconRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardIconWrap: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  searchContainer: { paddingHorizontal: 20, marginBottom: 15 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: P.border,
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  filterBar: { flexDirection: 'row', marginTop: 12 },
  filterTab: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: P.border, marginRight: 10 },
  filterTabActive: { backgroundColor: P.primary, borderColor: P.primary },
  transCard: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: P.border, elevation: 1
  },
  transLeft: { flexDirection: 'row', alignItems: 'center' },
  typeIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  transRight: { position: 'absolute', right: 16, top: 16, alignItems: 'flex-end' },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  noteLine: { marginTop: 15, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F5F7FA' },
  emptyWrap: { alignItems: 'center', marginTop: 80, opacity: 0.5 }
});

export default AdminFinance;
