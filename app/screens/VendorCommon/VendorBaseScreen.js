import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { AuthActions } from '@/actions';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView, Text, Icon, Header } from '@/components';
import { useTheme } from '@/config';
import { useNavigation } from '@react-navigation/native';
import VendorSliderMenu from './VendorSliderMenu';

const VendorBaseScreen = (props) => {
  const {
    title,
    renderTitle,
    renderRight,
    activeItem,
    onSelect,
    children
  } = props;
  const { colors } = useTheme();
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const [isMenuVisible, setIsMenuVisible] = useState(false);

  const handleMenuSelect = (itemId) => {
    if (onSelect) {
      onSelect(itemId);
    }

    switch (itemId) {
      case 'vendor_dashboard':
        navigation.navigate('VendorHome');
        break;
      case 'vendor_projects':
        // navigation.navigate('VendorProjects');
        break;
      case 'vendor_received':
        navigation.navigate('VendorMaterials', { type: 'received' });
        break;
      case 'vendor_returned':
        navigation.navigate('VendorMaterials', { type: 'returned' });
        break;
      case 'vendor_requests':
        navigation.navigate('VendorMaterials', { type: 'requests' });
        break;
      case 'vendor_finance_summary':
        navigation.navigate('VendorTransactions', { type: 'summary' });
        break;
      case 'vendor_transactions':
        navigation.navigate('VendorTransactions', { type: 'all' });
        break;
      case 'logout':
        dispatch(AuthActions.logout());
        navigation.reset({
          index: 0,
          routes: [{ name: 'SignIn' }],
        });
        break;
      default:
        break;
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <Header
        title={title}
        renderTitle={renderTitle}
        renderLeft={() => {
          if (props.showBackButton) {
            return (
              <TouchableOpacity onPress={props.onBackPress || (() => navigation.goBack())} style={styles.menuButton}>
                <Icon name="arrow-left" size={20} color={colors.text} enableRTL={true} />
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity onPress={() => setIsMenuVisible(true)} style={styles.menuButton}>
              <Icon name="bars" size={24} color={colors.text} solid />
            </TouchableOpacity>
          );
        }}
        renderRight={renderRight}
        style={styles.header}
      />

      <View style={{ flex: 1 }}>
        {children}
      </View>

      <VendorSliderMenu
        isVisible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
        onSelect={handleMenuSelect}
        activeItem={activeItem}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  menuButton: {
    padding: 10,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    borderBottomWidth: 0,
    backgroundColor: 'transparent',
  }
});

export default VendorBaseScreen;
