import { useState } from 'react';
import { ScrollView, View, Alert, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Header, Icon, SafeAreaView, TextInput, Image } from '@/components';
import { BaseColor, BaseStyle, useTheme, Images } from '@/config';
import styles from './styles';

const successInit = {
  name: true,
  email: true,
  address: true,
  mobile: true,
};

const SignUp = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(successInit);

  // Get screen dimensions for responsive design
  const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

  // Email validation function
  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Mobile validation function
  const isValidMobile = (mobile) => {
    const mobileRegex = /^[0-9]{10}$/;
    return mobileRegex.test(mobile);
  };

  // Handle mobile number change with real-time validation
  const handleMobileChange = (text) => {
    // Only allow numeric characters
    if (text === '' || /^[0-9]+$/.test(text)) {
      setMobile(text);
      // Update validation state in real-time
      if (text.length > 0) {
        setSuccess(prev => ({
          ...prev,
          mobile: text.length === 10
        }));
      } else {
        setSuccess(prev => ({ ...prev, mobile: true }));
      }
    }
  };

  const onSignUp = async () => {
    // Validation checks
    const isNameValid = name.trim() !== '';
    const isEmailValid = email.trim() !== '' && isValidEmail(email);
    const isAddressValid = address.trim() !== '';
    const isMobileValid = mobile.trim() !== '' && isValidMobile(mobile);

    setSuccess({
      name: isNameValid,
      email: isEmailValid,
      address: isAddressValid,
      mobile: isMobileValid,
    });

    if (!isNameValid || !isEmailValid || !isAddressValid || !isMobileValid) {
      Alert.alert(
        'Validation Error',
        'Please check your inputs:\n' +
        (!isNameValid ? '• Name is required\n' : '') +
        (!isEmailValid ? '• Valid email is required\n' : '') +
        (!isAddressValid ? '• Address is required\n' : '') +
        (!isMobileValid ? '• Valid 10-digit mobile number is required' : ''),
        [{ text: 'OK' }]
      );
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: name.trim(),
        email: email.trim(),
        mobile: mobile.trim(),
        address: address.trim(),
        signupDate: new Date().toISOString(),
      };

      const response = await fetch('https://buildncraft.in/api/register.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      const result = await response.json();

      if (response.ok) {
        // Success case
        Alert.alert(
          'Registration Successful!',
          `A verification email has been sent to ${email}. Please check your inbox and verify your email address to continue.`,
          [
            {
              text: 'Continue to Sign In',
              onPress: () => navigation.navigate('SignIn', {
                registeredEmail: email,
                message: 'Please check your email for verification instructions'
              })
            }
          ]
        );

        // Clear form
        setName('');
        setEmail('');
        setMobile('');
        setAddress('');
        setSuccess(successInit);

      } else {
        // Error case
        throw new Error(result.message || 'Registration failed');
      }

    } catch (error) {
      console.error('Signup error:', error);
      Alert.alert(
        'Registration Failed',
        error.message || 'Unable to complete registration. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
      <Header
        title={t('sign_up')}
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />;
        }}
        onPressLeft={() => {
          navigation.goBack();
        }}
      />

      {/* Logo Container with proper styling */}
      <View style={styles.logoContainer}>
        <Image
          source={Images.logoLogin}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contain}>
          <TextInput
            style={[
              BaseStyle.textInput,
              // styles.textInput,
              !success.name && { borderColor: colors.primary }
            ]}
            onChangeText={(text) => setName(text)}
            autoCorrect={false}
            placeholder={t('name')}
            placeholderTextColor="#000"
            value={name}
            editable={!loading}
          />

          <TextInput
            style={[
              BaseStyle.textInput,
              styles.textInput,
              !success.email && { borderColor: colors.primary }
            ]}
            onChangeText={(text) => setEmail(text)}
            autoCorrect={false}
            placeholder={t('email')}
            keyboardType="email-address"
            placeholderTextColor="#000"
            value={email}
            autoCapitalize="none"
            editable={!loading}
          />

          <TextInput
            style={[
              BaseStyle.textInput,
              styles.textInput,
              !success.address && { borderColor: colors.primary }
            ]}
            onChangeText={(text) => setAddress(text)}
            autoCorrect={false}
            placeholder={t('address')}
            placeholderTextColor="#000"
            value={address}
            editable={!loading}
          />

          <TextInput
            style={[
              BaseStyle.textInput,
              styles.textInput,
              !success.mobile && {
                borderColor: colors.primary,
                borderWidth: 2
              }
            ]}
            onChangeText={handleMobileChange}
            autoCorrect={false}
            placeholder={t('Mobile Number')}
            placeholderTextColor="#000"
            value={mobile}
            keyboardType="numeric"
            maxLength={10}
            editable={!loading}
          />

          <View style={styles.buttonContainer}>
            <Button
              full
              style={styles.button}
              loading={loading}
              onPress={onSignUp}
              disabled={loading}
            >
              {loading ? t('registering') : t('sign_up')}
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default SignUp;
