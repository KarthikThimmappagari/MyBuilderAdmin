
import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Alert
} from 'react-native';
import { Text, Icon, TextInput } from '@/components';
import { useTheme } from '@/config';
import AdminBaseScreen from '@/screens/AdminCommon/AdminBaseScreen';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const { width } = Dimensions.get('window');

const P = {
  bg: '#F5F7FA',
  surface: '#FFFFFF',
  primary: '#2C3E50',
  accent: '#E74C3C',
  text: '#2C3E50',
  subText: '#7F8C8D',
  border: '#E0E6ED',
  success: '#27AE60',
  info: '#3498DB',
  teal: '#16A085',
  purple: '#8E44AD',
  cardShadow: 'rgba(0,0,0,0.05)',
};

const LIBRARY_TABS = [
  { id: 'materials', label: 'Materials', icon: 'cube', color: '#3498DB', api: 'material_library.php' },
  { id: 'categories', label: 'Categories', icon: 'tags', color: '#E67E22', api: 'material_categories.php' },
  { id: 'parties', label: 'Parties', icon: 'users', color: '#1ABC9C', api: 'parties.php' },
  { id: 'units', label: 'Units', icon: 'ruler-combined', color: '#9B59B6', api: 'units.php' },
];

const AdminLibrary = () => {
  const navigation = useNavigation();
  const [activeTab, setActiveTab] = useState('materials');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    materials: [],
    categories: [],
    parties: [],
    units: []
  });
  const [partiesSummary, setPartiesSummary] = useState(null);

  const BASE_URL = 'https://buildncraft.in/api/admin/';

  useFocusEffect(
    React.useCallback(() => {
      fetchLibraryData();
    }, [activeTab])
  );

  const fetchLibraryData = async () => {
    setLoading(true);
    const tabInfo = LIBRARY_TABS.find(t => t.id === activeTab);
    try {
      const response = await fetch(`${BASE_URL}${tabInfo.api}`);
      const result = await response.json();
      if (result.status) {
        setData(prev => ({
          ...prev,
          [activeTab]: result[activeTab] || result.categories || result.parties || result.units || []
        }));
        if (activeTab === 'parties' && result.summary) {
          setPartiesSummary(result.summary);
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const renderPartiesSummary = () => {
    if (!partiesSummary) return null;
    const stats = [
      { label: 'Total', count: partiesSummary.total, icon: 'users', color: P.primary },
      { label: 'Vendors', count: partiesSummary.vendors, icon: 'store', color: P.info },
      { label: 'Clients', count: partiesSummary.clients, icon: 'user-tie', color: P.success },
      { label: 'Labour', count: partiesSummary.labour, icon: 'hard-hat', color: P.accent },
      { label: 'Staff', count: partiesSummary.staff, icon: 'user-check', color: P.purple },
    ];

    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 20 }}>
        {stats.map((s, idx) => (
          <View key={idx} style={[styles.statBadge, { borderLeftColor: s.color }]}>
            <Text caption2 bold style={{ color: P.subText }}>{s.label.toUpperCase()}</Text>
            <Text body1 bold style={{ color: P.text, marginTop: 4 }}>{s.count}</Text>
          </View>
        ))}
      </ScrollView>
    );
  };

  const handleDelete = async (itemId) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to remove this entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const tabInfo = LIBRARY_TABS.find(t => t.id === activeTab);
            try {
              const response = await fetch(`${BASE_URL}${tabInfo.api}?id=${itemId}`, {
                method: 'DELETE'
              });
              const result = await response.json();
              if (result.status) {
                Alert.alert('Deleted', 'Entry removed successfully');
                fetchLibraryData();
              } else {
                Alert.alert('Error', result.message);
              }
            } catch (error) {
              Alert.alert('Error', 'Delete failed');
            }
          }
        }
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLibraryData();
  };

  const getFilteredData = () => {
    const list = data[activeTab] || [];
    if (!searchQuery) return list;
    const query = searchQuery.toLowerCase();

    return list.filter(item => {
      if (activeTab === 'materials') {
        return item.material_name?.toLowerCase().includes(query) || item.category_name?.toLowerCase().includes(query);
      }
      if (activeTab === 'categories') {
        return item.material_category_name?.toLowerCase().includes(query);
      }
      if (activeTab === 'parties') {
        return item.party_name?.toLowerCase().includes(query) || item.phone?.toLowerCase().includes(query);
      }
      if (activeTab === 'units') {
        return item.unit_name?.toLowerCase().includes(query);
      }
      return false;
    });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text title2 bold style={{ color: P.text }}>Master Library</Text>
        <Text caption1 style={{ color: P.subText }}>Manage your company resources</Text>
      </View>
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() => {
          if (activeTab === 'parties') {
            navigation.navigate('PartyEntry');
          } else {
            navigation.navigate('LibraryEntry', { type: activeTab });
          }
        }}
      >
        <Icon name="plus" size={14} color="#FFF" />
        <Text caption1 bold style={{ color: '#FFF', marginLeft: 6 }}>New Entry</Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabWrapper}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabContainer}
      >
        {LIBRARY_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabItem,
                isActive && { backgroundColor: tab.color, borderColor: tab.color }
              ]}
              onPress={() => {
                setSearchQuery('');
                setActiveTab(tab.id);
              }}
            >
              <Icon
                name={tab.icon}
                size={14}
                color={isActive ? '#FFF' : P.subText}
              />
              <Text
                caption2
                bold={isActive}
                style={{
                  color: isActive ? '#FFF' : P.subText,
                  marginLeft: 8
                }}
              >
                {tab.label.toUpperCase()}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchWrapper}>
        <Icon name="search" size={16} color={P.subText} />
        <TextInput
          style={styles.searchInput}
          placeholder={`Search ${activeTab}...`}
          placeholderTextColor={P.subText}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    const tabColor = LIBRARY_TABS.find(t => t.id === activeTab).color;

    const handlePress = () => {
      if (activeTab === 'parties') {
        navigation.navigate('PartyDetails', { party: item });
      } else {
        navigation.navigate('LibraryEntry', { type: activeTab, item });
      }
    };

    return (
      <TouchableOpacity style={styles.itemCard} onPress={handlePress} activeOpacity={0.8}>
        <View style={styles.itemContent}>
          <View style={[styles.itemIcon, { backgroundColor: tabColor + '10' }]}>
            <Icon name={LIBRARY_TABS.find(t => t.id === activeTab).icon} size={18} color={tabColor} />
          </View>
          <View style={{ flex: 1, marginLeft: 15 }}>
            <Text body1 bold style={{ color: P.text }}>
              {item.material_name || item.material_category_name || item.party_name || item.unit_name}
            </Text>
            {activeTab === 'materials' && (
              <Text overline bold style={{ color: P.subText, marginTop: 4 }}>
                {item.category_name?.toUpperCase()} • {item.unit} • GST {item.gst}%
              </Text>
            )}
            {activeTab === 'parties' && (
              <Text overline bold style={{ color: P.subText, marginTop: 4 }}>
                {item.party_type_name?.toUpperCase()} • {item.phone}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity style={styles.miniAction} onPress={(e) => {
            e.stopPropagation();
            if (activeTab === 'parties') {
              navigation.navigate('PartyEntry', { item });
            } else {
              navigation.navigate('LibraryEntry', { type: activeTab, item });
            }
          }}>
            <Icon name="edit" size={14} color={P.info} />
          </TouchableOpacity>
          <TouchableOpacity style={[styles.miniAction, { marginLeft: 10 }]} onPress={(e) => {
            e.stopPropagation();
            handleDelete(item.id);
          }}>
            <Icon name="trash-alt" size={14} color={P.accent} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <AdminBaseScreen
      activeItem="library"
      renderTitle={() => null}
      style={{ backgroundColor: P.bg }}
    >
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1 }}>
        {renderHeader()}
        {renderTabs()}
        {renderSearchBar()}

        {loading && !refreshing ? (
          <ActivityIndicator color={P.primary} style={{ marginTop: 50 }} />
        ) : (
          <View style={{ flex: 1 }}>
            {activeTab === 'parties' && renderPartiesSummary()}
            <FlatList
              data={getFilteredData()}
              renderItem={renderItem}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
              ListEmptyComponent={
                <View style={styles.emptyWrap}>
                  <Icon name="folder-open" size={50} color={P.border} />
                  <Text body2 style={{ color: P.subText, marginTop: 15 }}>No entries found in {activeTab}</Text>
                </View>
              }
            />
          </View>
        )}
      </View>
    </AdminBaseScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 15, paddingBottom: 20,
  },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: P.primary,
    paddingHorizontal: 15, paddingVertical: 10, borderRadius: 25, elevation: 3
  },
  tabWrapper: { marginBottom: 15 },
  tabContainer: { paddingHorizontal: 20 },
  tabItem: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 20, backgroundColor: '#FFF', borderWidth: 1, borderColor: P.border, marginRight: 10,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2
  },
  searchContainer: { paddingHorizontal: 20, marginBottom: 20 },
  searchWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF',
    borderRadius: 15, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: P.border,
  },
  searchInput: { flex: 1, marginLeft: 10, color: P.text, fontSize: 14, paddingVertical: 0 },
  itemCard: {
    backgroundColor: '#FFF', borderRadius: 18, padding: 15, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1, borderColor: P.border, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.02, shadowRadius: 10
  },
  itemContent: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  itemIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemActions: { flexDirection: 'row', alignItems: 'center' },
  miniAction: { width: 32, height: 32, borderRadius: 10, backgroundColor: '#F8FAFC', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: P.border },
  emptyWrap: { alignItems: 'center', marginTop: 100, opacity: 0.5 },
  statBadge: { backgroundColor: '#FFF', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12, marginRight: 10, borderLeftWidth: 4, elevation: 2, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
});

export default AdminLibrary;
