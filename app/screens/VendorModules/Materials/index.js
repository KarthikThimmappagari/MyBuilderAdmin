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

const VendorMaterials = ({ route }) => {
  const { type = 'received' } = route.params || {};
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const partyId = user?.party_id || user?.id;
      const response = await fetch(`https://buildncraft.in/api/vendor/materials.php?party_id=${partyId}&type=${type}`);
      const result = await response.json();
      if (result.status) {
        setData(result.data || []);
      }
    } catch (error) {
      console.error("Vendor Materials Fetch Error:", error);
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

  const renderReceivedItem = ({ item }) => {
    // Determine the primary date for the item
    const displayDate = item.received_date || item.return_date || item.created_at;
    const isReturned = type === 'returned';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text caption2 bold style={{ color: P.secondaryText }}>
              {isReturned ? 'RETURN ID' : 'GRN NUMBER'}
            </Text>
            <Text body2 bold style={{ color: P.text }}>{item.grn_no || `#${item.id}`}</Text>
          </View>
          <View style={styles.tag}>
            <Text overline bold style={{ color: P.primary }}>
              {displayDate ? moment(displayDate).format('DD MMM YYYY') : 'N/A'}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Icon name="building" size={12} color={P.secondaryText} />
            <Text caption1 style={styles.infoText}>{item.project_name || 'N/A'}</Text>
          </View>

          <View style={styles.divider} />

          {/* Handle Nested Materials Array or Flat Structure */}
          {item.materials ? (
            item.materials.map((mat, i) => (
              <View key={i} style={styles.materialLine}>
                <View style={{ flex: 1 }}>
                  <Text body2 style={{ color: P.text }}>{mat.material_name}</Text>
                  <Text caption2 style={{ color: P.secondaryText }}>
                    {mat.quantity} {mat.unit} {mat.unit_price ? `@ ₹${parseFloat(mat.unit_price).toFixed(2)}` : ''}
                  </Text>
                </View>
                {mat.line_total && (
                  <Text body2 bold style={{ color: P.text }}>₹{parseFloat(mat.line_total).toLocaleString()}</Text>
                )}
              </View>
            ))
          ) : (
            <View style={styles.materialLine}>
              <View style={{ flex: 1 }}>
                <Text body2 style={{ color: P.text }}>{item.material_name || 'Generic Material'}</Text>
                <Text caption2 style={{ color: P.secondaryText }}>
                  Quantity: {item.quantity || 0} {item.unit || ''}
                </Text>
                {item.return_reason && (
                  <Text caption2 italic style={{ color: P.danger, marginTop: 4 }}>
                    Reason: {item.return_reason}
                  </Text>
                )}
              </View>
            </View>
          )}
        </View>

        {item.grand_total && (
          <View style={styles.cardFooter}>
            <Text body2 bold style={{ color: P.secondaryText }}>Total Amount</Text>
            <Text headline bold style={{ color: P.success }}>₹{parseFloat(item.grand_total).toLocaleString()}</Text>
          </View>
        )}
      </View>
    );
  };

  const renderRequestItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text caption2 bold style={{ color: P.secondaryText }}>REQUEST ID</Text>
          <Text body2 bold style={{ color: P.text }}>#{item.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: item.status === 'pending' ? P.warning + '15' : P.success + '15' }]}>
          <Text overline bold style={{ color: item.status === 'pending' ? P.warning : P.success }}>{item.status?.toUpperCase()}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.infoRow}>
          <Icon name="building" size={12} color={P.secondaryText} />
          <Text caption1 style={styles.infoText}>{item.project_name}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.materialLine}>
          <View style={{ flex: 1 }}>
            <Text body2 style={{ color: P.text }}>{item.material_name}</Text>
            <Text caption2 style={{ color: P.secondaryText }}>Quantity Requested: {item.quantity} {item.unit}</Text>
          </View>
        </View>
      </View>
    </View>
  );

  const getTitle = () => {
    switch (type) {
      case 'received': return 'Materials Received';
      case 'returned': return 'Returned Materials';
      case 'requests': return 'Material Requests';
      default: return 'Materials';
    }
  };

  return (
    <VendorBaseScreen title={getTitle()} activeItem={`vendor_${type}`} showBackButton={true}>
      <FlatList
        data={data}
        renderItem={type === 'requests' ? renderRequestItem : renderReceivedItem}
        keyExtractor={(item, index) => index.toString()}
        contentContainerStyle={{ padding: 20, paddingBottom: 50 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Icon name="box-open" size={50} color={P.border} />
              <Text body1 style={{ color: P.secondaryText, marginTop: 15 }}>No data found</Text>
            </View>
          )
        }
        ListFooterComponent={loading && <ActivityIndicator size="small" color={P.primary} />}
      />
    </VendorBaseScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: P.border,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10
  },
  cardHeader: {
    padding: 15,
    backgroundColor: P.bg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: P.border
  },
  tag: {
    backgroundColor: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: P.border
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  cardBody: { padding: 15 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  infoText: { marginLeft: 8, color: P.secondaryText },
  divider: { height: 1, backgroundColor: P.border, marginVertical: 12 },
  materialLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardFooter: {
    padding: 15,
    backgroundColor: '#FAFAFA',
    borderTopWidth: 1,
    borderTopColor: P.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 }
});

export default VendorMaterials;
