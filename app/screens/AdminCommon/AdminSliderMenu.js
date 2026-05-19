import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions, ScrollView, Animated } from 'react-native';
import Modal from 'react-native-modal';
import { useTheme } from '@/config';
import Icon from 'react-native-vector-icons/FontAwesome5'; // Using FA5 for icons
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { Images } from '@/config/images';
import { Platform } from 'react-native';
const { width, height } = Dimensions.get('window');

const AdminSliderMenu = ({ isVisible, onClose, onSelect, activeItem }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  // Get Permissions from Redux
  const { user } = useSelector((state) => state.auth);
  const { permissions } = useSelector((state) => state.role);
  const userRolePermissions = user ? permissions[user?.role_id] : null;

  // Full Menu Definition
  const allMenuGroups = [
    {
      title: 'Main',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: 'chart-pie' },
        { id: 'projects', label: 'Projects', icon: 'building' },
        { id: 'Crm', label: 'CRM', icon: 'user-tie' },
        { id: 'referrals', label: 'Referrals', icon: 'bullhorn' },
        { id: 'todo', label: 'To-do', icon: 'check-square' },
        { id: 'tasks', label: 'Tasks', icon: 'tasks' },
        { id: 'calendar', label: 'Calendar', icon: 'calendar-alt' },
      ]
    },
    {
      title: 'Finance',
      items: [
        { id: 'finance', label: 'Finance', icon: 'coins' },
        { id: 'party_finance', label: 'Party Finance', icon: 'hand-holding-usd' },
        { id: 'expenses', label: 'Expenses', icon: 'file-invoice-dollar' },
        { id: 'reports', label: 'Reports', icon: 'chart-bar' },
      ]
    },
    {
      title: 'Organization',
      items: [
        { id: 'delete_requests', label: 'Delete Requests', icon: 'user-times' },
        { id: 'roles', label: 'Roles & Access', icon: 'users' },
        // { id: 'settings', label: 'Company Settings', icon: 'cog' },
      ]
    },
    {
      title: 'Resources',
      items: [
        // { id: 'assets', label: 'My Assets', icon: 'toolbox' },
        // { id: 'library', label: 'Master Library', icon: 'layer-group' },
        { id: 'library', label: 'Library', icon: 'book' },
        // { id: 'blogs', label: 'Blogs', icon: 'blog' },
        // { id: 'business_card', label: 'Business Card', icon: 'credit-card' },
      ]
    },
    {
      title: 'System',
      items: [
        { id: 'settings', label: 'Settings', icon: 'sliders-h' },


        // { id: 'backup', label: 'Backups', icon: 'save' },
        // { id: 'support', label: 'Support', icon: 'question-circle' },
        // { id: 'feedback', label: 'Feedback', icon: 'comment-alt' },
      ]
    }
  ];

  // Filter Menu Groups based on Permissions
  const menuGroups = allMenuGroups.map(group => {
    // 1. Super Admin (ID 10) sees everything
    if (user?.role_id == 10) {
      return group;
    }

    // 2. If user has role permissions: filter items.
    if (userRolePermissions && userRolePermissions.module_permissions) {
      const allowedItems = group.items.filter(item => {
        // Roles & Access is ONLY for Super Admin (Role 10)
        if (item.id === 'roles') return false;

        const normalizedId = item.id.toLowerCase();
        let checkId = normalizedId;
        
        // Mapping for specific keys from API
        if (checkId === 'crm') checkId = 'crm';
        if (checkId === 'delete_requests') checkId = 'deletion_requests';
        if (checkId === 'party_finance') checkId = 'party';
        
        // Check if module view permission is true
        return userRolePermissions.module_permissions[checkId]?.view === true;
      });
      return { ...group, items: allowedItems };
    }

    return group;
  }).filter(group => group.items.length > 0);

  const renderMenuItem = (item) => {
    const isActive = activeItem === item.id;
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isActive && styles.menuItemActive,
          item.isSubItem && { marginLeft: 25, opacity: 0.9 }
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
            color={isActive ? '#2C3E50' : '#7F8C8D'}
            solid={false} // Outline style mostly
            style={{ opacity: isActive ? 1 : 0.8 }}
          />
        </View>
        <Text style={[styles.menuText, isActive && styles.menuTextActive]}>
          {item.label}
        </Text>
        {isActive && <View style={styles.activeIndicator} />}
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
      <View style={[styles.menuContainer, { paddingBottom: insets.bottom }]}>
        <View style={[styles.safeArea, { paddingTop: Platform.OS === 'ios' ? insets.top : 0 }]}>

          {/* Header Area */}
          <View style={styles.header}>
            <View style={styles.logoPlaceholder}>
              {/* <Icon name="building" size={24} color="#2C3E50" /> */}
              <Image source={Images.logo_main} style={styles.logo} />
            </View>
            <View>
              <Text style={styles.appName}>BuildNCraft</Text>
              <Text style={styles.appSpace}>Admin Console</Text>
            </View>
          </View>

          {/* Menu Items */}
          <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollContainer}>
            {menuGroups.map((group, index) => (
              <View key={index} style={styles.menuGroup}>
                <Text style={styles.groupTitle}>{group.title}</Text>
                {group.items.map(renderMenuItem)}
              </View>
            ))}

            {/* Logout specialized item */}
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

          {/* Footer */}
          {/* <View style={styles.footer}>
            <View style={styles.userCard}>
              <View style={styles.avatar}>
                <Text style={{ color: 'white', fontWeight: 'bold' }}>AJ</Text>
              </View>
              <View style={{ marginLeft: 10 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: '#2C3E50' }}>Admin User</Text>
                <Text style={{ fontSize: 12, color: '#95A5A6' }}>admin@bnc.com</Text>
              </View>
            </View>
            <Text style={styles.versionText}>v14.7.8</Text>
          </View> */}

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    margin: 0,
    justifyContent: 'flex-start',
  },
  menuContainer: {
    width: width * 0.80,
    flex: 1, // Full height
    height: Platform.OS === 'ios' ? height : '100%', // Use screen height on iOS
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: '#F0F2F5',
  },
  safeArea: {
    flex: 1,
  },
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
  appName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    letterSpacing: 0.5,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  appSpace: {
    fontSize: 12,
    color: '#95A5A6',
    fontWeight: '500',
  },
  scrollContainer: {
    flex: 1,
    paddingVertical: 20,
  },
  menuGroup: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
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
  menuItemActive: {
    backgroundColor: '#F5F7FA', // Soft tint
  },
  iconContainer: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconContainerActive: {
    // scale: 1.1 ? No transform in simple styles without Animated
  },
  menuText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#546E7A', // Slate gray
  },
  menuTextActive: {
    color: '#2C3E50', // Darker slate
    fontWeight: '600',
  },
  activeIndicator: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    backgroundColor: '#2C3E50',
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#34495E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  versionText: {
    fontSize: 11,
    color: '#BDC3C7',
    textAlign: 'center',
  }
});

export default AdminSliderMenu;
