import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, FlatList, RefreshControl } from 'react-native';
import { useTheme } from '@/config';
import { Text, Icon } from '@/components';
import VendorBaseScreen from '@/screens/VendorCommon/VendorBaseScreen';
import { useSelector } from 'react-redux';
import moment from 'moment';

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

const VendorTransactions = ({ route }) => {
  const { type = 'summary' } = route.params || {};
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const partyId = user?.party_id || user?.id;
      const response = await fetch(`https://buildncraft.in/api/vendor/transactions.php?party_id=${partyId}&type=${type}`);
      const result = await response.json();
      if (result.status) {
        setData(result);
      }
    } catch (error) {
      console.error("Vendor Transactions Fetch Error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [type]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const formatCurrency = (val) => {
    const num = parseFloat(val) || 0;
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const renderSummaryCard = () => {
    if (!data?.finance) return null;
    const f = data.finance;
    return (
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.financeCard}>
          <Text overline bold style={{ color: P.secondaryText, marginBottom: 15, letterSpacing: 1 }}>FINANCIAL SUMMARY</Text>

          <View style={styles.summaryRow}>
            <Text body1 style={{ color: P.text }}>Total Material Value (GRN)</Text>
            <Text title3 bold style={{ color: P.text }}>{formatCurrency(f.total_grn_value)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text body1 style={{ color: P.text }}>Debit Notes Applied</Text>
            <Text title3 bold style={{ color: P.danger }}>{formatCurrency(f.debit_notes)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text headline bold style={{ color: P.text }}>Net Payable</Text>
            <Text headline bold style={{ color: P.info }}>{formatCurrency(f.total_grn_value - f.debit_notes)}</Text>
          </View>
        </View>

        <View style={[styles.financeCard, { borderColor: P.success }]}>
          <Text overline bold style={{ color: P.success, marginBottom: 15, letterSpacing: 1 }}>PAYMENTS RECEIVED</Text>

          <View style={styles.summaryRow}>
            <Text body1 style={{ color: P.text }}>Cash Payments</Text>
            <Text title3 bold style={{ color: P.text }}>{formatCurrency(f.payments_out?.cash)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text body1 style={{ color: P.text }}>Bank/Account Transfers</Text>
            <Text title3 bold style={{ color: P.text }}>{formatCurrency(f.payments_out?.account)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text headline bold style={{ color: P.success }}>Total Paid to You</Text>
            <Text headline bold style={{ color: P.success }}>{formatCurrency(f.payments_out?.total)}</Text>
          </View>
        </View>

        <View style={[styles.financeCard]}>
          <View style={styles.summaryRow}>
            <View>
              <Text headline bold style={{ color: P.text }}>Remaining Balance</Text>
              <Text caption2 style={{ color: P.secondaryText }}>Outstanding amount due</Text>
            </View>
            <Text title2 bold style={{ color: f.outstanding_balance > 0 ? P.danger : P.success }}>{formatCurrency(f.outstanding_balance)}</Text>
          </View>
        </View>
      </ScrollView>
    );
  };

  const renderTransactionItem = ({ item }) => (
    <View style={styles.transCard}>
      <View style={styles.transIconBox}>
        <Icon
          name={item.type === 'payment' ? 'hand-holding-usd' : 'file-invoice'}
          size={14}
          color={item.type === 'payment' ? P.success : P.info}
        />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <View style={styles.transHeader}>
          <Text body1 bold style={{ color: P.text }}>{item.description || item.type?.toUpperCase()}</Text>
          <Text body1 bold style={{ color: item.amount > 0 ? P.success : P.text }}>
            {formatCurrency(Math.abs(item.amount))}
          </Text>
        </View>
        <View style={styles.transFooter}>
          <Text caption2 style={{ color: P.secondaryText }}>{moment(item.date).format('DD MMM YYYY, hh:mm A')}</Text>
          <Text caption2 bold style={{ color: P.secondaryText }}>#{item.reference_no}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <VendorBaseScreen
      title={type === 'summary' ? 'Financial Summary' : 'Transactions'}
      activeItem={type === 'summary' ? 'vendor_finance_summary' : 'vendor_transactions'}
      showBackButton={true}
    >
      {type === 'summary' ? (
        loading ? <ActivityIndicator size="large" color={P.primary} style={{ marginTop: 100 }} /> : renderSummaryCard()
      ) : (
        <FlatList
          data={data?.data || []}
          renderItem={renderTransactionItem}
          keyExtractor={(item, index) => index.toString()}
          contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            !loading && (
              <View style={styles.emptyContainer}>
                <Icon name="history" size={50} color={P.border} />
                <Text body1 style={{ color: P.secondaryText, marginTop: 15 }}>No transactions found</Text>
              </View>
            )
          }
          ListFooterComponent={loading && <ActivityIndicator size="small" color={P.primary} />}
        />
      )}
    </VendorBaseScreen>
  );
};

const styles = StyleSheet.create({
  financeCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: P.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  divider: { height: 1, backgroundColor: P.border, marginVertical: 15 },
  transCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: P.border
  },
  transIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: P.border
  },
  transHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  transFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }
});

export default VendorTransactions;
