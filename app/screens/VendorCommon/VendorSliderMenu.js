import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions, ScrollView } from 'react-native';
import Modal from 'react-native-modal';
import { useTheme } from '@/config';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { Images } from '@/config/images';

const { width } = Dimensions.get('window');

const VendorSliderMenu = ({ isVisible, onClose, onSelect, activeItem }) => {
  const { colors } = useTheme();
  const { user } = useSelector((state) => state.auth);

  const menuGroups = [
    {
      title: 'Business Overview',
      items: [
        { id: 'vendor_dashboard', label: 'Dashboard', icon: 'chart-pie' },
        // { id: 'vendor_projects', label: 'My Projects', icon: 'building' },
      ]
    },
    {
      title: 'Materials & Supply',
      items: [
        { id: 'vendor_received', label: 'Materials Received', icon: 'dolly' },
        { id: 'vendor_returned', label: 'Returned Items', icon: 'undo-alt' },
        { id: 'vendor_requests', label: 'Material Requests', icon: 'clipboard-list' },
      ]
    },
    {
      title: 'Finance',
      items: [
        { id: 'vendor_finance_summary', label: 'Financial Summary', icon: 'coins' },
        // { id: 'vendor_transactions', label: 'Transactions', icon: 'exchange-alt' },
      ]
    }
  ];

  const renderMenuItem = (item) => {
    const isActive = activeItem === item.id;
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isActive && styles.menuItemActive,
        ]}
        onPress={() => {
          onSelect(item.id);
          onClose();
        }}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
          <Icon
            name={item.icon}
            size={16}
            color={isActive ? '#3498DB' : '#7F8C8D'}
          />
        </View>
        <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
          {item.label}
        </Text>
        {isActive && <View style={[styles.activeIndicator, { backgroundColor: '#3498DB' }]} />}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      isVisible={isVisible}
      onBackdropPress={onClose}
      onSwipeComplete={onClose}
      swipeDirection="left"
      animationIn="slideInLeft"
      animationOut="slideOutLeft"
      style={styles.modal}
      useNativeDriver
      hideModalContentWhileAnimating
    >
      <View style={styles.menuContainer}>
        <SafeAreaView edges={['top', 'bottom', 'left']} style={styles.safeArea}>
          <View style={styles.header}>
            <View style={styles.logoPlaceholder}>
              <Image source={Images.logo_main} style={styles.logo} />
            </View>
            <View>
              <Text style={styles.appName}>BuildNCraft</Text>
              <Text style={styles.appSpace}>Vendor Portal</Text>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContainer}>
            {menuGroups.map((group, index) => (
              <View key={index} style={styles.menuGroup}>
                <Text style={styles.groupTitle}>{group.title}</Text>
                {group.items.map(renderMenuItem)}
              </View>
            ))}

            <View style={[styles.menuGroup, { marginTop: 20, borderTopWidth: 1, borderTopColor: '#F0F2F5', paddingTop: 20 }]}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  onSelect('logout');
                  onClose();
                }}
              >
                <View style={styles.iconContainer}>
                  <Icon name="power-off" size={16} color="#E74C3C" />
                </View>
                <Text style={[styles.menuText, { color: '#E74C3C' }]}>Logout</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <View style={styles.userCard}>
              <View style={[styles.avatar, { backgroundColor: '#3498DB' }]}>
                <Text style={{ color: 'white', fontWeight: 'bold' }}>
                  {(user?.party_name || user?.first_name || 'V').charAt(0)}
                </Text>
              </View>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text numberOfLines={1} style={{ fontSize: 14, fontWeight: '600', color: '#2C3E50' }}>
                  {user?.party_name || user?.first_name || 'Vendor User'}
                </Text>
                <Text numberOfLines={1} style={{ fontSize: 12, color: '#95A5A6' }}>
                  {user?.party_type || 'Material Supplier'}
                </Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: { margin: 0, justifyContent: 'flex-start' },
  menuContainer: {
    width: width * 0.80,
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#F0F2F5',
  },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F2F5',
  },
  logoPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logo: { width: 40, height: 40, resizeMode: 'contain' },
  appName: { fontSize: 18, fontWeight: '700', color: '#2C3E50' },
  appSpace: { fontSize: 12, color: '#95A5A6', fontWeight: '500' },
  scrollContainer: { flex: 1, paddingVertical: 20 },
  menuGroup: { marginBottom: 24, paddingHorizontal: 16 },
  groupTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B0BEC5',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingHorizontal: 12,
    letterSpacing: 1,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 4,
  },
  menuItemActive: { backgroundColor: '#F0F7FF' },
  iconContainer: { width: 24, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuText: { fontSize: 15, fontWeight: '500', color: '#546E7A' },
  menuTextActive: { color: '#3498DB', fontWeight: '600' },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#F0F2F5' },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default VendorSliderMenu;
