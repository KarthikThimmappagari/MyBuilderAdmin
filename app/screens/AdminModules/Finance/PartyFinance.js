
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
  Alert,
  Dimensions
} from 'react-native';
import { Text, Icon, TextInput } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

// Modern Color Palette
const P = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  primary: '#2C3E50',
  accent: '#E74C3C', // Red (Money Out)
  text: '#2C3E50',
  subText: '#64748B',
  border: '#E2E8F0',
  success: '#10B981', // Green (Money In)
  warning: '#F59E0B',
  info: '#3B82F6',
  purple: '#8B5CF6',
  cardShadow: 'rgba(0,0,0,0.05)',
};

const PartyFinance = () => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [summary, setSummary] = useState(null);
  const [parties, setParties] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const API_URL = 'https://buildncraft.in/api/admin/party_finance';

  useFocusEffect(
    React.useCallback(() => {
      fetchFinanceData();
    }, [])
  );

  const fetchFinanceData = async () => {
    setLoading(true);
    try {
      const response = await fetch(API_URL);
      const result = await response.json();
      if (result.status) {
        setSummary(result.summary);
        setParties(result.data || []);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to fetch party finance records');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFinanceData();
  };

  const filteredParties = parties.filter(p => {
    const query = searchQuery.toLowerCase();
    return p.party_name?.toLowerCase().includes(query) ||
      p.phone?.toLowerCase().includes(query) ||
      p.party_type?.toLowerCase().includes(query);
  });

  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '₹0';
    return '₹' + Math.abs(amount).toLocaleString();
  };

  const renderSummary = () => {
    if (!summary) return null;
    return (
      <View style={styles.analyticsShelf}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20 }}>
          <AnalyticCard
            label="Inflow"
            count={formatCurrency(summary.overall_in)}
            icon="arrow-down"
            color={P.success}
            bg={P.success + '15'}
          />
          <AnalyticCard
            label="Outflow"
            count={formatCurrency(summary.overall_out)}
            icon="arrow-up"
            color={P.accent}
            bg={P.accent + '15'}
          />
          <AnalyticCard
            label="Balance"
            count={formatCurrency(summary.overall_balance)}
            icon="wallet"
            color={summary.overall_balance >= 0 ? P.success : P.accent}
            bg={summary.overall_balance >= 0 ? P.success + '15' : P.accent + '15'}
          />
          <AnalyticCard
            label="GRN Processed"
            count={formatCurrency(summary.overall_grn)}
            icon="boxes"
            color={P.info}
            bg={P.info + '15'}
          />
        </ScrollView>
      </View>
    );
  };

  const renderPartyItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.partyCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('PartyFinanceDetails', { party: item })}
      >
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text body1 bold style={{ color: P.text }}>{item.party_name}</Text>
            <Text overline bold style={{ color: P.subText, marginTop: 4 }}>
              {item.party_type?.toUpperCase()} • {item.phone}
            </Text>
          </View>
          <View style={[styles.balanceBadge, { backgroundColor: item.balance >= 0 ? P.success + '10' : P.accent + '10' }]}>
            <Text caption2 bold style={{ color: item.balance >= 0 ? P.success : P.accent }}>
              {item.balance >= 0 ? '+' : '-'}{formatCurrency(item.balance)}
            </Text>
          </View>
        </View>

        <View style={styles.cardStats}>
          <View style={styles.statItem}>
            <Text overline style={{ color: P.subText }}>TOTAL IN</Text>
            <Text body2 bold style={{ color: P.success }}>{formatCurrency(item.total_in)}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text overline style={{ color: P.subText }}>TOTAL OUT</Text>
            <Text body2 bold style={{ color: P.accent }}>{formatCurrency(item.total_out)}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text overline style={{ color: P.subText }}>GRN</Text>
            <Text body2 bold style={{ color: P.info }}>{formatCurrency(item.total_grn)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <AdminBaseScreen
      activeItem="party_finance"
      renderTitle={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text title2 bold style={{ color: P.text }}>Party Finance</Text>
            <Text caption1 style={{ color: P.subText }}>Financial overview per partner</Text>
          </View>
        </View>

        {renderSummary()}

        <View style={styles.searchContainer}>
          <View style={styles.searchWrapper}>
            <Icon name="search" size={16} color={P.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by party name or type..."
              placeholderTextColor={P.subText}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {loading && !refreshing ? (
          <ActivityIndicator color={P.primary} style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={filteredParties}
            renderItem={renderPartyItem}
            keyExtractor={(item) => item.party_id.toString()}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Icon name="user-friends" size={50} color={P.border} />
                <Text body2 style={{ color: P.subText, marginTop: 15 }}>No party records found.</Text>
              </View>
            }
          />
        )}
      </View>
    </AdminBaseScreen>
  );
};

const AnalyticCard = ({ label, count, color, bg, icon }) => (
  <View style={styles.anaCard}>
    <View style={[styles.cardIconWrap, { backgroundColor: bg }]}>
      <Icon name={icon} size={14} color={color} />
    </View>
    <View style={{ marginLeft: 12 }}>
      <Text title3 bold style={{ color: P.text }}>{count}</Text>
      <Text overline bold style={{ color: P.subText }}>{label.toUpperCase()}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 15,
  },
  analyticsShelf: {
    paddingVertical: 15, marginBottom: 10
  },
  anaCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 18, padding: 15, marginRight: 12, minWidth: 160,
    elevation: 3, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 10
  },
  cardIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  searchContainer: { paddingHorizontal: 20, marginBottom: 15 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: P.border,
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  partyCard: {
    backgroundColor: '#FFF', borderRadius: 20, padding: 16, marginBottom: 12,
    borderWidth: 1, borderColor: P.border, elevation: 2,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  balanceBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  cardStats: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', padding: 12, borderRadius: 15
  },
  statItem: { flex: 1, alignItems: 'center' },
  statDivider: { width: 1, height: 20, backgroundColor: P.border },
  emptyWrap: { alignItems: 'center', marginTop: 80, opacity: 0.5 }
});

export default PartyFinance;
