import React, { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AuthActions, RoleActions } from '@/actions';
import { View, StyleSheet, TouchableOpacity, Platform, AppState } from 'react-native';
import { SafeAreaView, Text, Icon, Header } from '@/components';
import { useTheme } from '@/config';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AdminSliderMenu from './AdminSliderMenu';
import ComingSoon from './ComingSoon';

const AdminBaseScreen = (props) => {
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
  const { user } = useSelector((state) => state.auth);
  
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const [comingSoonTitle, setComingSoonTitle] = useState(null);

  // Refresh permissions on screen focus
  useFocusEffect(
    useCallback(() => {
      if (user?.role_id) {
        dispatch(RoleActions.getPermissions(user.role_id));
      }
    }, [user?.role_id])
  );

  // Refresh permissions when app comes from background
  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState === 'active' && user?.role_id) {
        dispatch(RoleActions.getPermissions(user.role_id));
      }
    });
    return () => subscription.remove();
  }, [user?.role_id]);

  const handleMenuSelect = (itemId) => {
    if (onSelect) {
      onSelect(itemId);
    }

    switch (itemId) {
      case 'home':
        navigation.navigate('EHome');
        break;
      case 'dashboard':
        navigation.navigate('EHome');
        break;
      case 'projects':
        navigation.navigate('Projects');
        break;
      case 'Crm':
        navigation.navigate('CRM');
        break;
      case 'referrals':
        navigation.navigate('Referrals');
        break;
      case 'todo':
        navigation.navigate('AdminToDo');
        break;
      case 'tasks':
        navigation.navigate('AdminTasks');
        break;
      case 'calendar':
        navigation.navigate('AdminCalendar');
        break;
      case 'finance':
        navigation.navigate('AdminFinance');
        break;
      case 'party_finance':
        navigation.navigate('AdminPartyFinance');
        break;
      case 'expenses':
        navigation.navigate('AdminExpenses');
        break;
      case 'reports':
        navigation.navigate('AdminReports');
        break;
      case 'roles':
        navigation.navigate('AdminRoles');
        break;
      case 'payroll':
        navigation.navigate('AdminPayroll');
        break;
      case 'delete_requests':
        navigation.navigate('AdminDeleteRequests');
        break;
      case 'settings':
        navigation.navigate('AdminSettings');
        break;
      case 'app_settings':
        navigation.navigate('AdminAppSettings');
        break;
      case 'assets':
        navigation.navigate('AdminAssets');
        break;
      case 'library':
        navigation.navigate('AdminLibrary');
        break;
      case 'library_new':
        navigation.navigate('AdminLibraryNew');
        break;
      case 'blogs':
        navigation.navigate('AdminBlogs');
        break;
      case 'business_card':
        navigation.navigate('AdminBusinessCard');
        break;
      case 'backup':
        navigation.navigate('AdminBackups');
        break;
      case 'support':
        navigation.navigate('AdminSupport');
        break;
      case 'feedback':
        navigation.navigate('AdminFeedback');
        break;
      case 'logout':
        // Dispatch logout action to clear storage and state
        (async () => {
          await dispatch(AuthActions.logout());

          // Reset navigation stack to SignIn
          navigation.reset({
            index: 0,
            routes: [{ name: 'SignIn' }],
          });
        })();
        break;
      default:
        // Handle other items or keep ComingSoon for unknown IDs
        setComingSoonTitle(null);
        break;
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={Platform.OS === 'ios' ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']}
    >
      <Header
        title={comingSoonTitle || title}
        renderTitle={comingSoonTitle ? null : renderTitle}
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
        renderRight={comingSoonTitle ? null : renderRight}
        style={styles.header}
      />

      <View style={{ flex: 1 }}>
        {comingSoonTitle ? (
          <ComingSoon title={comingSoonTitle} />
        ) : (
          children
        )}
      </View>

      <AdminSliderMenu
        isVisible={isMenuVisible}
        onClose={() => setIsMenuVisible(false)}
        onSelect={handleMenuSelect}
        activeItem={activeItem}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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

export default AdminBaseScreen;
