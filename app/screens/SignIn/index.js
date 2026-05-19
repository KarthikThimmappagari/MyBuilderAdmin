import React, { useEffect, useState } from 'react';
import {
  TouchableOpacity,
  View,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  Dimensions,
  StyleSheet,
  ActivityIndicator,
  Linking,
  StatusBar
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { BaseStyle, useTheme } from '@/config';
import { AuthActions } from '@/actions';
import { Button, Text, TextInput, Image, Icon } from '@/components';
import { Images } from '@/config';
import { store } from '@/store';

const { width, height } = Dimensions.get('window');
const { authentication, checkAuthentication } = AuthActions;

const SignIn = (props) => {
  const { navigation } = props;
  const dispatch = useDispatch();
  const { colors } = useTheme();

  const { isAuthenticated, error, user } = useSelector((state) => state.auth);

  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [loader, setLoader] = useState(false);
  const [isRehydrated, setIsRehydrated] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);

  // Modern SaaS Colors
  const P = {
    bg: '#F5F7FA', // Soft gray-blue background
    surface: '#FFFFFF',
    primary: '#be1a08ff', // Brand Red (Logo inspired)
    secondary: '#2C3E50', // Brand Navy
    text: '#2C3E50',
    subText: '#7F8C8D',
    border: '#E0E6ED',
    inputBg: '#FAFAFA',
    focus: '#be1a08ff',
  };

  // Rehydration check
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      if (state._persist?.rehydrated) {
        setIsRehydrated(true);
        unsubscribe();
      }
    });

    if (store.getState()._persist?.rehydrated) {
      setIsRehydrated(true);
    }
  }, []);

  useEffect(() => {
    if (isRehydrated) {
      dispatch(checkAuthentication());
    }
  }, [isRehydrated, dispatch]);

  useEffect(() => {
    if (isAuthenticated && isRehydrated && user) {
      const vendorTypes = [5, 6, 7, 8, 9];
      const partyTypeId = parseInt(user.party_type_id);
      if (vendorTypes.includes(partyTypeId)) {
        navigation.replace('VendorMenu');
      } else {
        navigation.replace('ECommerceMenu');
      }
    }
  }, [isAuthenticated, navigation, user, isRehydrated]);

  const handleLogin = async () => {
    if (!id.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter your login credentials.');
      return;
    }
    setLoader(true);
    try {
      const result = await dispatch(authentication({ phone: id, password }));
      console.log("result--", result);
      if (result?.success) {
        setId('');
        setPassword('');
      } else {
        Alert.alert('Error', result?.message || 'Login failed. Please check your credentials.');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred during login.');
    } finally {
      setLoader(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: P.bg }]}>
      <StatusBar barStyle="dark-content" backgroundColor={P.bg} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Main Card Container */}
          <View style={[styles.card, { backgroundColor: P.surface }]}>

            {/* Brand Header */}
            <View style={styles.header}>
              <Image source={Images.logoLogin} style={styles.logo} resizeMode="contain" />
              <View style={styles.headerText}>
                <Text title3 bold style={{ color: P.text, marginTop: 15, textAlign: 'center' }}>Welcome to BuildNCraft</Text>
                {/* <Text caption1 style={{ color: P.subText, marginTop: 5, textAlign: 'center' }}>Sign in to continue to optimal construction management.</Text> */}
              </View>
            </View>

            {/* Inputs */}
            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text caption2 bold style={{ color: P.secondary, marginBottom: 8, letterSpacing: 0.5 }}>PHONE NUMBER / USER ID</Text>
                <View style={[styles.inputWrapper, { backgroundColor: P.inputBg, borderColor: P.border }]}>
                  <Icon name="user" size={16} color={P.subText} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: P.text }]}
                    onChangeText={setId}
                    value={id}
                    placeholder="Enter your Phone Number"
                    placeholderTextColor="#BDC3C7"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text caption2 bold style={{ color: P.secondary, marginBottom: 8, letterSpacing: 0.5 }}>PASSWORD</Text>
                <View style={[styles.inputWrapper, { backgroundColor: P.inputBg, borderColor: P.border }]}>
                  <Icon name="lock" size={16} color={P.subText} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { color: P.text }]}
                    onChangeText={setPassword}
                    value={password}
                    placeholder="Enter password"
                    placeholderTextColor="#BDC3C7"
                    secureTextEntry={secureTextEntry}
                  />
                  <TouchableOpacity onPress={() => setSecureTextEntry(!secureTextEntry)}>
                    <Icon name={secureTextEntry ? "eye-slash" : "eye"} size={16} color={P.subText} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  onPress={() => Linking.openURL('https://buildncraft.in/admin/forgot-password.php')}
                >
                  <Text caption2 style={{ color: P.primary, fontWeight: '600' }}>Forgot password?</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: P.primary }, loader && { opacity: 0.7 }]}
                onPress={handleLogin}
                disabled={loader}
                activeOpacity={0.8}
              >
                {loader ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text headline bold style={{ color: '#FFF' }}>Sign In</Text>
                )}
              </TouchableOpacity>

              {/* Secure Login Footer */}
              <View style={styles.secureFooter}>
                <Icon name="shield-alt" size={12} color="#27AE60" />
                <Text caption2 style={{ color: P.subText, marginLeft: 6 }}>Secure Admin Portal</Text>
              </View>
            </View>

          </View>

          {/* Footer Copyright */}
          <Text caption2 style={{ color: P.subText, marginTop: 30, textAlign: 'center', opacity: 0.6 }}>
            © 2026 BuildNCraft. v14.7.9
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'transparent'
  },
  card: {
    borderRadius: 16,
    padding: 30,
    paddingVertical: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
    marginBottom: 10
  },
  header: {
    alignItems: 'center',
    marginBottom: 40
  },
  logo: {
    width: 140, // Generous size
    height: 70, // Aspect ratio preservation
    alignSelf: 'center'
  },
  headerText: {
    paddingHorizontal: 10
  },
  form: {
    width: '100%'
  },
  inputGroup: {
    marginBottom: 20
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    height: 50,
  },
  inputIcon: {
    marginRight: 12
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 0
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: 30
  },
  primaryButton: {
    height: 50,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    color: '#7d0000ff',
    shadowColor: "#a80000ff", // Brand shadow tint
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4
  },
  secureFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 25,
    opacity: 0.8
  }
});

export default SignIn;