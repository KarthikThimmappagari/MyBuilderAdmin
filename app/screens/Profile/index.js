import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, TouchableOpacity, View, Linking, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { BaseStyle, useTheme, Images } from '@/config';
import { UserData } from '@/data';
import { Button, Icon, ProfileDetail, ProfilePerformance, SafeAreaView, Tag, Text, Header } from '@/components';
import { AuthActions } from '@/actions';
import styles from './styles';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { authentication, logout } = AuthActions;

const Profile = (props) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { navigation } = props;
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const auth = useSelector((state) => state.auth);
  const [userData] = useState(auth);
  const login = auth.isAuthenticated; // Changed from auth.login.success to auth.isAuthenticated

  /**
   * @description Simple logout with Redux
   */
  const onLogOut = async () => {
    setLogoutLoading(true);
    await dispatch(logout()); // wait for local state to be cleared

    // navigate to SignIn and reset stack so user can't go back
    navigation.reset({
      index: 0,
      routes: [{ name: 'SignIn' }],
    });

    setLogoutLoading(false);
  };


  const onLogIn = () => {
    navigation.navigate('SignIn');
  };

  const styleItem = {
    ...styles.profileItem,
    borderBottomColor: colors.border,
  };

  useEffect(() => {
    console.log("Auth state changed:", auth.isAuthenticated);

    // If user is not authenticated, navigate to SignIn
    if (!auth.isAuthenticated) {
      console.log("User not authenticated, navigating to SignIn");
      navigation.navigate('SignIn');
    }
  }, [auth.isAuthenticated, navigation]);

  // Show loading indicator during logout
  if (logoutLoading) {
    return (
      <SafeAreaView style={[BaseStyle.safeAreaView, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text body1 style={{ marginTop: 16 }}>Signing out...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
      <Header
        title="Settings"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />
      <View style={[BaseStyle.container, { flex: 1 }]}>
        <View style={{ flex: 1 }}>
          <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false}>
            {login && auth.user && (
              <ProfileDetail
                image={Images.man}
                textFirst={`${auth.user.first_name || ''} ${auth.user.last_name || ''}`}
                point={auth.point || '0'}
                textSecond={auth.address || ''}
                textThird={auth.id || ''}
                onPress={() => { }}
              />
            )}

            <View style={{ width: '100%', marginTop: 20 }}>
              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={() => {
                    navigation.navigate('ProfileEdit');
                  }}
                >
                  <Text body1>{t('edit_profile')}</Text>
                  <Icon
                    name="angle-right"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={() => {
                    navigation.navigate('ChangePassword');
                  }}
                >
                  <Text body1>{t('change_password')}</Text>
                  <Icon
                    name="angle-right"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={() => {
                    Linking.openURL('https://buildncraft.in/terms_and_conditions');
                  }}
                >
                  <Text body1>{t('Terms & Conditions')}</Text>
                  <Icon
                    name="angle-right"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={async () => {
                    const { NotificationService } = require('@/services');
                    const granted = await NotificationService.requestUserPermission();
                    if (granted) {
                      alert('Notification permission granted!');
                      // Re-register token just in case
                      const token = await NotificationService.getFcmToken();
                      const user = auth.user;
                      const userId = user.id || user.user_id;
                      if (token && userId) {
                        NotificationService.registerDeviceToken(userId, token);
                      }
                    } else {
                      alert('Permission denied. Please enable notifications in system settings.');
                    }
                  }}
                >
                  <Text body1>Enable Push Notifications</Text>
                  <Icon
                    name="bell"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={() => {
                    Linking.openURL('https://buildncraft.in/privacy_policy');
                  }}
                >
                  <Text body1>{t('Privacy Policy')}</Text>
                  <Icon
                    name="angle-right"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={async () => {
                    const { NotificationService } = require('@/services');
                    const Clipboard = require('@react-native-clipboard/clipboard').default;
                    const token = await NotificationService.getFcmToken();
                    if (token) {
                      Clipboard.setString(token);
                      console.log('====================================');
                      console.log('FCM TOKEN COPIED TO CLIPBOARD:', token);
                      console.log('====================================');
                      alert('Token copied to clipboard and logged to console.');
                    } else {
                      alert('Failed to get FCM token. Check console for errors.');
                    }
                  }}
                >
                  <Text body1>Copy FCM Device Token</Text>
                  <Icon
                    name="copy"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}

              {login && (
                <TouchableOpacity
                  style={styleItem}
                  onPress={() => {
                    Linking.openURL('https://buildncraft.in/cancellation_policy');
                  }}
                >
                  <Text body1>{t('Cancellation Policy')}</Text>
                  <Icon
                    name="angle-right"
                    size={18}
                    color={colors.text}
                    style={{ marginLeft: 5 }}
                    enableRTL={true}
                  />
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </View>

      <View style={{ padding: 10 }}>
        {login ? (
          <Button
            full
            loading={logoutLoading}
            onPress={onLogOut}
            disabled={logoutLoading}
          >
            {logoutLoading ? 'Signing Out...' : t('sign_out')}
          </Button>
        ) : (
          <Button full onPress={onLogIn}>
            {t('sign_in')}
          </Button>
        )}
      </View>
    </SafeAreaView>
  );
};

export default Profile;