import React, { useRef, useState, useMemo, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text as RNText,
} from 'react-native';
import { useTheme } from '@/config';
import { Header, SafeAreaView, Icon, TextInput } from '@/components';
import Text from '@/components/Text';
import { BaseColor, BaseStyle } from '@/config';
import { shadow } from 'react-native-paper';
import { useSelector } from 'react-redux';
import { err } from 'react-native-svg/lib/typescript/xml';

const API_URL = 'https://buildncraft.in/api/refer_friend.php'; // ← set your API

const VerticalCard = ({ icon, title, subtitle, colors, styles }) => (
  <View style={[styles.card, { backgroundColor: colors.card }]}>
    <View style={styles.cardLeft}>
      <View style={[styles.iconCircle, { backgroundColor: colors.divider }]}>
        <Icon name={icon} size={20} color={colors.primary} />
      </View>
    </View>

    <View style={styles.cardRight}>
      <Text headline style={{ color: colors.text, fontWeight: '700' }}>{title}</Text>
      {subtitle ? (
        <Text body2 style={{ color: colors.textSecondary, marginTop: 8, lineHeight: 20 }}>{subtitle}</Text>
      ) : null}
    </View>
  </View>
);

const ReferralProgram = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => getStyles(colors), [colors]);

  const scrollRef = useRef(null);
  const [positions, setPositions] = useState([]); // store y offsets for sections
  const [currentIndex, setCurrentIndex] = useState(0);
  const auth = useSelector((state) => state.auth);
  const [userData] = useState(auth);
  const [friendDetails, setFriendDetails] = useState({
    name: '',
    phone: '',
    email: '',
    location: 'Hyderabad',
  });
  const [userDetails, setUserDetails] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [referalData, setReferallData] = useState([])


  useEffect(() => {
    getAllReferrals()

  }, [])
  // Save layout Y offsets for sections
  const registerPosition = (index) => (evt) => {
    const { y } = evt.nativeEvent.layout;
    setPositions((prev) => {
      const copy = [...prev];
      copy[index] = y;
      return copy;
    });
  };

  const scrollToIndex = (i) => {
    if (!scrollRef.current || positions.length === 0) return;
    const y = positions[i] ?? 0;
    scrollRef.current.scrollTo({ x: 0, y, animated: true });
    setCurrentIndex(i);
  };

  const sections = [
    'introSteps',
    'tiersHeading',
    'tierCards',
    'formHeading',
    'formCard',
  ];

  const onFloatingPress = () => {
    const last = sections.length - 1;
    if (currentIndex < last) {
      const next = currentIndex + 1;
      scrollToIndex(next);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    // local validation
    // if (friendDetails.name === "" || friendDetails.phone === "" || friendDetails.location === "") {
    //   Alert.alert('Error', 'Please fill all friend fields');
    //   return;
    // }
    // if (!userDetails.name || !userDetails.phone) {
    //   Alert.alert('Error', 'Please fill all your details');
    //   return;
    // }

    try {
      setLoading(true);
      const payload = {
        "friend_name": friendDetails.name,
        "friend_phone": friendDetails.phone,
        "friend_email": friendDetails.email,
        "friend_location": friendDetails.location,
        "your_name": userData.user.first_name || userData.user.last_name,
        "your_phone": userData.user.phone,
      }


      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      console.log("data", data);

      if (!res.ok) {
        const msg = data?.errors?.[0]?.msg || data?.error || 'Submission failed';
        Alert.alert('Error', msg);
        return;
      }
      Alert.alert('Success', data.message || 'Referral submitted successfully!');
      getAllReferrals()
      // setFriendDetails({ name: '', phone: '', email: '', location: '' });
      setUserDetails({ name: '', phone: '' });
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Unable to submit. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  const getAllReferrals = async () => {
    try {
      const response = await fetch('https://buildncraft.in/api/get_referrals.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          // 'Authorization': `Bearer ${userData.token}`,
          // 'your_phone': userData.user.phone, // or pass phone in header
        },
        body:
          JSON.stringify({
            your_phone: userData.user.phone,
          })

      });

      if (!response.ok) {
        throw new Error(`Failed to fetch referrals: ${response.status}`);
      }
      // console.log("response", response);


      const data = await response.json();
      console.log("data", data);

      if (data.status === 'success') {
        setReferallData(data.data)
        // console.log("getAllReferralsData", data);
      }
      return data;
    } catch (error) {
      console.log("getAllReferrals error:", error);
      throw error;
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <Header
        title="Refer & Earn"
        renderLeft={() => <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />}
        onPressLeft={() => navigation.goBack()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      // keyboardVerticalOffset={90}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
          onScroll={(e) => {
            const y = e.nativeEvent.contentOffset.y;
            // determine current index by comparing to positions
            if (positions.length === 0) return;
            let idx = 0;
            for (let i = 0; i < positions.length; i++) {
              const start = positions[i];
              const end = positions[i + 1] ?? Infinity;
              if (y >= start - 20 && y < end - 20) {
                idx = i;
                break;
              }
            }
            if (idx !== currentIndex) setCurrentIndex(idx);
          }}
          scrollEventThrottle={16}
        >


          <View style={{ paddingHorizontal: 18, marginBottom: 12 }}>
            <TouchableOpacity
              style={[styles.sendButton, { backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }]}
              onPress={() => navigation.navigate('ReferralList', { referalData })}
              disabled={referalData.length === 0}
            >
              <Text body1 whiteColor bold>
                {referalData.length === 0 ? 'No referrals yet' : `View ${referalData.length} Referral${referalData.length > 1 ? 's' : ''}`}
              </Text>
            </TouchableOpacity>
            <Text caption2 style={{ color: colors.textSecondary, marginTop: 8, textAlign: 'center' }}>
              Tap to view detailed referral cards
            </Text>
          </View>

          {/* 1. Steps vertically in cards */}
          <View onLayout={registerPosition(0)} style={styles.sectionWrap}>
            <Text headline style={[styles.mainHeading, { color: colors.primary }]}>Refer a Friend in 3 Easy Steps</Text>

            <View style={{ marginTop: 18 }}>
              <VerticalCard
                icon="file"
                title="Refer"
                subtitle="Sign up by filling out this form with your and your friend's details."
                colors={colors}
                styles={styles}
              />
              <VerticalCard
                icon="coffee"
                title="Relax"
                subtitle="Our team will contact your friend and initiate the process."
                colors={colors}
                styles={styles}
              />
              <VerticalCard
                icon="gift"
                title="Rewards"
                subtitle="Get real money in your account when your friend starts a project with us!"
                colors={colors}
                styles={styles}
              />
            </View>
          </View>

          {/* 2. Big heading then tiers */}
          <View onLayout={registerPosition(1)} style={[styles.sectionWrap, { marginTop: 26 }]}>
            <Text headline style={[styles.mainHeading, { color: colors.primary }]}>More Referrals, More Money!</Text>
          </View>

          <View onLayout={registerPosition(2)} style={{ paddingHorizontal: 10 }}>
            <View style={[styles.tierCard, { backgroundColor: colors.card }]}>
              <View style={styles.tierLeft}>
                <View style={[styles.coin, { backgroundColor: colors.divider }]}>
                  <Icon name="rupee-sign" size={18} color={BaseColor.warningYellow || '#E4A800'} />
                </View>
              </View>
              <View style={styles.tierRight}>
                <Text headline style={{ fontWeight: '700', color: colors.text }}>1st Referral</Text>
                <Text body2 style={{ color: colors.textSecondary, marginTop: 6 }}>Earn 0.5% of the Project Value*</Text>
              </View>
            </View>

            <View style={[styles.tierCard, { backgroundColor: colors.card }]}>
              <View style={styles.tierLeft}>
                <View style={[styles.coin, { backgroundColor: colors.divider }]}>
                  <Icon name="coins" size={18} color={BaseColor.warningYellow || '#E4A800'} />
                </View>
              </View>
              <View style={styles.tierRight}>
                <Text headline style={{ fontWeight: '700', color: colors.text }}>2nd Referral</Text>
                <Text body2 style={{ color: colors.textSecondary, marginTop: 6 }}>Earn 0.75% of the Project Value*</Text>
              </View>
            </View>

            <View style={[styles.tierCard, { backgroundColor: colors.card }]}>
              <View style={styles.tierLeft}>
                <View style={[styles.coin, { backgroundColor: colors.divider }]}>
                  <Icon name="coins" size={18} color={BaseColor.warningYellow || '#E4A800'} />
                </View>
              </View>
              <View style={styles.tierRight}>
                <Text headline style={{ fontWeight: '700', color: colors.text }}>3+ Referrals</Text>
                <Text body2 style={{ color: colors.textSecondary, marginTop: 6 }}>Earn 1% of the Project Value*</Text>
              </View>
            </View>
          </View>

          {/* 3. Form heading */}
          {/* <View onLayout={registerPosition(3)} style={[styles.sectionWrap, { marginTop: 26 }]}>
            <Text headline style={[styles.mainHeading, { color: colors.primary }]}>Fill in your details</Text>
          </View> */}

          {/* 4. Form card */}
          <View onLayout={registerPosition(4)} style={{ paddingHorizontal: 18, paddingBottom: 40 }}>
            <Text headline style={[styles.mainHeading, { color: colors.primary, marginBottom: 16, marginTop: 16 }]}>Add Your Friend's Details</Text>

            <View style={[styles.formCard, { backgroundColor: colors.card }]}>
              {/* <Text headline style={{ color: colors.primary, marginBottom: 16 }}></Text> */}

              <View style={styles.inputGroup}>
                <Text caption1 bold style={[styles.inputLabel, { color: colors.textSecondary }]}>NAME</Text>
                <TextInput
                  style={[BaseStyle.textInput, { backgroundColor: colors.divider }]}
                  placeholder="Vivek.."
                  placeholderTextColor={colors.placeholder}
                  value={friendDetails.name}
                  onChangeText={(t) => setFriendDetails(prev => ({ ...prev, name: t }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text caption1 style={[styles.inputLabel, { color: colors.textSecondary }]}>PHONE NUMBER</Text>
                <TextInput
                  style={[BaseStyle.textInput, { backgroundColor: colors.divider }]}
                  placeholder="9876543210"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="phone-pad"
                  value={friendDetails.phone}
                  onChangeText={(t) => setFriendDetails(prev => ({ ...prev, phone: t }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text caption1 style={[styles.inputLabel, { color: colors.textSecondary }]}>EMAIL</Text>
                <TextInput
                  style={[BaseStyle.textInput, { backgroundColor: colors.divider }]}
                  placeholder="example@gmail.com"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={friendDetails.email}
                  onChangeText={(t) => setFriendDetails(prev => ({ ...prev, email: t }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text caption1 style={[styles.inputLabel, { color: colors.textSecondary }]}>LOCATION</Text>
                <TextInput
                  style={[BaseStyle.textInput, , { backgroundColor: colors.divider }]}
                  placeholder="Hyderabad"
                  placeholderTextColor={colors.placeholder}
                  value={friendDetails.location}


                  onChangeText={(t) => setFriendDetails(prev => ({ ...prev, location: t }))}
                />
                {/* <Text overline style={{ color: colors.accentDark }} > ⓘ service available only  for  Hyderabad </Text> */}
              </View>

              {/* <View style={{ height: 8 }} /> */}
              {/* 
              <Text title2 style={{ color: colors.primary, marginBottom: 12 }}>Share Your Details</Text>

              <View style={styles.inputGroup}>
                <Text caption1 style={[styles.inputLabel, { color: colors.textSecondary }]}>NAME</Text>
                <TextInput
                  style={[BaseStyle.textInput, styles.input]}
                  placeholder="Your name"
                  placeholderTextColor={colors.placeholder}
                  value={userDetails.name}
                  onChangeText={(t) => setUserDetails(prev => ({ ...prev, name: t }))}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text caption1 style={[styles.inputLabel, { color: colors.textSecondary }]}>PHONE NUMBER</Text>
                <TextInput
                  style={[BaseStyle.textInput, styles.input]}
                  placeholder="9876543210"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="phone-pad"
                  value={userDetails.phone}
                  onChangeText={(t) => setUserDetails(prev => ({ ...prev, phone: t }))}
                />
              </View> */}

              <TouchableOpacity
                style={[styles.sendButton, { backgroundColor: colors.primary }]}
                onPress={handleSubmit}
                disabled={loading}
              >
                <Text body1 whiteColor bold >{loading ? 'Sending...' : 'Send Message'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView >
  );
};

function getStyles(colors) {
  return StyleSheet.create({
    safeArea: { flex: 1 },
    scrollContainer: {
      paddingTop: 12,
      paddingBottom: 80,
    },
    sectionWrap: {
      paddingHorizontal: 10,
      marginBottom: 6,
    },
    mainHeading: {
      textAlign: 'center',
      // color now passed in where used
      // fontWeight: '800',
      // fontSize: 22,
    },

    // Vertical card (left icon, right text)
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      padding: 16,
      borderRadius: 10,
      marginVertical: 10,
      marginHorizontal: 6,
      shadowOffset: 0,
      shadowOpacity: 0.2,
      // ...BaseStyle.card,
      // borderWidth: 0.4

    },
    cardLeft: {
      width: 60,
      alignItems: 'center',
      paddingTop: 4,

    },
    iconCircle: {
      width: 48,
      height: 48,
      borderRadius: 24,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 0,
    },
    cardRight: {
      flex: 1,
      paddingLeft: 12,
    },

    // tier card
    tierCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 18,
      borderRadius: 10,
      marginVertical: 10,
      ...BaseStyle.card,
      shadowOpacity: 0.1,
      shadowOffset: 0
    },
    tierLeft: {
      width: 56,
      alignItems: 'center',
      justifyContent: 'center',
    },
    coin: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: '#FFF6E0',
      alignItems: 'center',
      justifyContent: 'center',
    },
    tierRight: {
      flex: 1,
      paddingLeft: 12,
    },

    // form styles
    formCard: {
      borderRadius: 12,
      padding: 18,
      marginVertical: 6,
      ...BaseStyle.card,
    },
    inputGroup: {
      marginBottom: 14,
    },
    inputLabel: {
      // color controlled where used
      marginBottom: 8,
      // fontWeight: '700',
      letterSpacing: 0.6,
    },
    input: {
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 14,
      backgroundColor: colors.devider,
    },
    sendButton: {
      marginTop: 8,
      paddingVertical: 14,
      borderRadius: 10,
      alignItems: 'center',
    },


    // floating button
    floatingButton: {
      position: 'absolute',
      right: 18,
      bottom: 22,
      width: 56,
      height: 56,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      elevation: 8,
      shadowColor: '#000',
      shadowOpacity: 0.12,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
    },
  });
}

export default ReferralProgram;
