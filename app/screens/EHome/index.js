import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  View,
  TouchableOpacity,
  Image,
  BackHandler,
  Alert,
  ActivityIndicator,
  FlatList,
  InteractionManager,
  Linking
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { BaseStyle, BaseColor, Images } from '@/config';
import { SafeAreaView, Text, Icon, Button } from '@/components';
import styles from './styles';
import { useTheme } from '@/config';
import Video from 'react-native-video';
import { Videos } from '../../config/videos';
import { store } from '@/store';

const API_TESTIMONIALS = 'https://buildncraft.in/api/get_testimonials.php';
const API_PROJECTS = 'https://buildncraft.in/api/get_completed_projects_with_images.php';
const API_USER_PROJECTS = 'https://buildncraft.in/api/get_user_projects.php';
const API_COMPANY_DETAILS = 'https://buildncraft.in/api/company_details.php';

const Placeholder = () => (
  <View style={[styles.heroSection, { padding: 20, alignItems: 'center', justifyContent: 'center' }]}>
    {/* <Image source={Images.logo} style={{ width: 100, height: 100, marginBottom: 12 }} resizeMode="contain" /> */}
    <LazyVideo source={Videos.constructionVideo} style={styles.heroVideo} />
    <Text title3 bold style={{ textAlign: 'center' }}>Welcome to Build N Craft</Text>
    {/* <Button> </Button> */}
    <TouchableOpacity style={styles.homeCta} onPress={() => Linking.openURL('https://buildncraft.in/index')} >
      <Text body2 bold whiteColor style={styles.homeCtaText}>Get Started</Text>
    </TouchableOpacity>
    {/* <Text body2 grayColor style={{ marginTop: 8 }}>Loading content — quick preview shown</Text> */}
  </View>
);

const HorizontalCard = React.memo(({ item, onPress }) => (
  <TouchableOpacity style={styles.horizontalCard} onPress={() => onPress?.(item)} activeOpacity={0.8}>
    <View style={styles.horizontalImageContainer}>
      <Image
        source={{ uri: item.cover_image ? `https://buildncraft.in/${item.cover_image}` : Images.logo }}
        style={styles.horizontalCardImage}
        resizeMode="cover"
      />
      <View style={styles.imageOverlay} />
    </View>
    <View style={styles.horizontalCardContent}>
      <Text body1 bold style={styles.cardTitle}>{item.name}</Text>
      <Text caption1 style={styles.cardSubtitle} numberOfLines={2}>{item.location}</Text>
    </View>
  </TouchableOpacity>
));

const TestimonialCard = React.memo(({ t }) => (
  <View style={styles.testimonialCard}>
    <Text body1 italic style={styles.testimonialText}>{t.testimonial}</Text>
    <Text body2 bold style={styles.testimonialAuthor}>- {t.client_name}</Text>
    <Text caption2 style={styles.testimonialDetail}>{t.designation}</Text>
  </View>
));

const LazyVideo = React.memo(({ source, style }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef(null);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <View style={style}>
      {/* {!isLoaded && (
        <View style={[style, { justifyContent: 'center', alignItems: 'center', backgroundColor: '#000' }]}>
          <ActivityIndicator color={BaseColor.whiteColor} />
        </View>
      )} */}

      <Video
        ref={videoRef}
        source={source}
        style={style}
        // paused={!isPlaying}
        muted={true}
        onLoad={handleLoad}
        resizeMode="cover"
        repeat={true}
      />

      {/* {isLoaded && !isPlaying && (
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            marginLeft: -25,
            marginTop: -25,
            backgroundColor: 'rgba(0,0,0,0.7)',
            borderRadius: 25,
            padding: 10,
          }}
          onPress={togglePlay}
        >
          <Icon name="play" size={30} color={BaseColor.whiteColor} />
        </TouchableOpacity>
      )} */}
    </View>
  );
});

const Home = ({ navigation }) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const authState = useSelector(state => state.auth);
  const company = useSelector((state) => state?.company?.data);
  const user = authState?.user || {};

  const [isRehydrated, setIsRehydrated] = useState(false);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [testimonials, setTestimonials] = useState([]);
  const [projects, setProjects] = useState([]);
  const [userProjects, setUserProjects] = useState([]);
  const [companyPhone, setCompanyPhone] = useState(null);

  const scrollY = useRef(new Animated.Value(0)).current;
  const mountedRef = useRef(true);
  const controllersRef = useRef({});

  // Check when rehydration is complete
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

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    // BackHandler
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);

    return () => {
      mountedRef.current = false;
      backHandler.remove();
      Object.values(controllersRef.current).forEach((c) => c?.abort?.());
    };
  }, []);

  // Load data only after rehydration
  useEffect(() => {
    if (isRehydrated) {
      fetchCompanyDetails();

      // Defer heavier network work until after initial interactions
      const interaction = InteractionManager.runAfterInteractions(() => {
        loadDeferredData().finally(() => {
          if (mountedRef.current) {
            setDataLoaded(true);
          }
        });
      });

      return () => {
        interaction.cancel?.();
      };
    }
  }, [isRehydrated]);

  const handleBackPress = () => {
    Alert.alert('Exit App', 'Are you sure you want to exit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'YES', onPress: () => BackHandler.exitApp() },
    ], { cancelable: false });
    return true;
  };

  const fetchJson = useCallback(async (url, opts = {}) => {
    const controller = new AbortController();
    controllersRef.current[url] = controller;
    try {
      const resp = await fetch(url, { signal: controller.signal, ...opts });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } finally {
      delete controllersRef.current[url];
    }
  }, []);

  const fetchCompanyDetails = useCallback(async () => {
    try {
      const json = await fetchJson(API_COMPANY_DETAILS);
      if (!mountedRef.current) return;
      const phoneRaw = json?.data?.company_phone || json?.company_phone || null;
      setCompanyPhone(phoneRaw);
    } catch (e) {
      // silent fail: non-blocking
    }
  }, [fetchJson]);

  const loadDeferredData = useCallback(async () => {
    try {
      // parallelize independent requests
      const [tResp, pResp, uResp] = await Promise.all([
        fetchJson(API_TESTIMONIALS).catch(() => ({ testimonials: [] })),
        fetchJson(API_PROJECTS).catch(() => ({ projects: [] })),
        user?.party_id ? fetchJson(API_USER_PROJECTS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ party_id: user.party_id })
        }).catch(() => ({ data: [] })) : Promise.resolve({ data: [] }),
      ]);

      if (!mountedRef.current) return;

      setTestimonials(tResp?.testimonials || tResp || []);
      setProjects(pResp?.projects || pResp || []);
      setUserProjects(uResp?.data || []);
    } catch (error) {
      console.log('Data loading error:', error);
    }
  }, [fetchJson, user]);

  useEffect(() => {
    if (isRehydrated && user?.id) {
      dispatch(NotificationActions.fetchNotifications(user.id || user.user_id));
    }
  }, [isRehydrated, user?.id]);

  const onCallPress = useCallback(() => {
    const managerNumber = userProjects[0]?.manager_number || companyPhone
    if (!managerNumber) {
      Alert.alert('Error', 'Phone number not available');
      return;
    }
    const phoneUrl = `tel:${managerNumber}`;
    Linking.openURL(phoneUrl).catch(() => Alert.alert('Error', 'Failed to make phone call'));
  }, [userProjects, companyPhone]);

  const goToProject = useCallback((project) => navigation.navigate('ProjectDetails', { project }), [navigation]);
  const renderProject = useCallback(({ item }) => <HorizontalCard item={item} onPress={goToProject} />, [goToProject]);
  const renderTestimonial = useCallback(({ item }) => <TestimonialCard t={item} />, []);

  const constructionStats = useMemo(() => [
    { number: '125+', label: 'Homes Built' },
    { number: '425+', label: 'Quality Checks' },
    { number: '100%', label: 'Safe Transactions' },
  ], []);

  const referralTiers = useMemo(() => [
    { tier: '1st Successful Referral', amount: '37,500', percentage: '0.5% of ₹75L' },
    { tier: '2nd Successful Referral', amount: '56,250', percentage: '0.75% of ₹75L' },
    { tier: '3rd Referral & Above', amount: '75,000', percentage: '1% of ₹75L' },
  ], []);

  // Animated scroll handler with native driver
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    { useNativeDriver: true }
  );

  const unreadCount = useSelector(state => state.notification.unreadCount);

  // Show loading until both rehydration and data are ready
  if (!isRehydrated || !dataLoaded) {
    return (
      <View style={{ flex: 1 }}>
        <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.iconButton}>
              <Image source={Images.man} style={{ height: 35, width: 35 }} />
            </TouchableOpacity>
            {/* <View style={styles.referButton}>
              <Icon name="gift" size={16} solid color={BaseColor.Blue} />
              <Text caption2 style={styles.referText}>Refer & Earn</Text>
            </TouchableOpacity> */}
            <TouchableOpacity style={styles.iconButton}>
              <Icon name="phone-alt" size={16} solid color={BaseColor.Blue} />
            </TouchableOpacity>
          </View>
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={{ marginTop: 10 }}>Loading your experience...</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  // Quick top bar to show immediately
  const TopBar = (
    <View style={styles.topBar}>
      <TouchableOpacity style={styles.iconButton} onPress={() => navigation.navigate('Profile')}>
        <Image source={Images.man} style={{ height: 35, width: 35 }} />
      </TouchableOpacity>
      
      <TouchableOpacity 
        style={styles.iconButton} 
        onPress={() => navigation.navigate('ENotification')}
      >
        <Icon name="bell" size={20} solid color={BaseColor.Blue} />
        {unreadCount > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.referButton} onPress={() => navigation.navigate('ReferralProgram')}>
        <Icon name="gift" size={16} solid color={BaseColor.Blue} />
        <Text caption2 style={styles.referText}>Refer & Earn</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.iconButton} onPress={onCallPress}>
        <Icon name="phone-alt" size={16} solid color={BaseColor.Blue} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
        {TopBar}

        <Animated.ScrollView
          contentContainerStyle={[styles.paddingSrollView]}
          onScroll={onScroll}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero */}
          {userProjects?.length > 0 ? (
            <View style={styles.heroSection}>
              <View style={styles.videoContainer}>
                <LazyVideo source={Videos.constructionVideo} style={styles.heroVideo} />
                <View style={styles.videoOverlay}>
                  <View style={styles.overlayBadgeContainer}>
                    <View style={[styles.overlayBadge, styles.projectBadge]}>
                      <Icon name="building" size={12} color={BaseColor.whiteColor} />
                      <Text caption2 bold whiteColor style={styles.overlayBadgeText}>Your Project</Text>
                    </View>

                    <View style={[styles.overlayBadge, styles.statusBadge]}>
                      <Icon name="clock" size={12} color={BaseColor.whiteColor} />
                      <Text caption2 bold whiteColor style={styles.overlayBadgeText}>{userProjects[0]?.status || 'Ongoing'}</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.heroContent}>
                <View style={styles.titleContainer}>
                  <Text headline bold style={styles.heroTitle}>{userProjects[0]?.name?.toUpperCase() || 'PROJECT NAME'}</Text>
                  <View style={styles.projectIdChip}><Text caption2 bold whiteColor style={styles.projectIdText}>#{userProjects[0]?.ref_no}</Text></View>
                </View>

                <View style={styles.addressContainer}>
                  <Icon name="map-marker-alt" size={16} color={BaseColor.primaryBlue} style={styles.addressIcon} />
                  <Text body2 style={styles.addressValue} numberOfLines={2}>{userProjects[0]?.project_address}</Text>
                </View>

                <View style={styles.actionButtons}>
                  <TouchableOpacity style={[styles.actionButton, styles.primaryAction]} onPress={() => {
                    navigation.navigate('UserProjectDetails', { project: userProjects }),
                      console.log("userProjects", userProjects);

                  }}>
                    <Icon name="eye" size={14} color={BaseColor.whiteColor} />
                    <Text caption2 bold whiteColor style={styles.actionText}>View Progress</Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={[styles.actionButton, styles.secondaryAction]} onPress={onCallPress}>
                    <Icon name="phone" size={14} color={BaseColor.primaryBlue} />
                    <Text caption2 bold style={styles.secondaryActionText}>Project Manager</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (
            <Placeholder />
          )}

          {/* Stats */}
          <View style={styles.statsContainer}>
            {constructionStats.map((s, i) => (
              <View key={i} style={styles.statItem}>
                <Text title3 bold style={styles.statNumber}>{s.number}</Text>
                <Text caption1 grayColor style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Trust / Features */}
          <View style={styles.projectsSection}>
            <View style={styles.sectionHeader}><Text title3 bold style={styles.sectionTitle}>Build N Craft Trust</Text></View>
            <FlatList
              data={[
                { id: '1', icon: Images.one_time_delivey, title: 'On-Time Delivery', subtitle: 'We value every commitment' },
                { id: '2', icon: Images.transparency, title: 'Transparency', subtitle: 'Open & honest process' },
                { id: '3', icon: Images.quality, title: 'Quality', subtitle: 'Excellence in every detail' }
              ]}
              horizontal
              keyExtractor={(i) => i.id}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={styles.horizontalCard}>
                  <View style={styles.horizontalImageContainer}>
                    <Image source={item.icon} style={styles.horizontalCardImage} resizeMode="cover" />
                    <View style={styles.imageOverlay} />
                  </View>
                  <View style={styles.horizontalCardContent}>
                    <Text body1 bold style={styles.cardTitle}>{item.title}</Text>
                    <Text caption1 style={styles.cardSubtitle}>{item.subtitle}</Text>
                  </View>
                </View>
              )}
            />
          </View>

          {/* Projects */}
          <View style={styles.projectsSection}>
            <View style={styles.sectionHeader}><Text title3 bold style={styles.sectionTitle}>Our Projects</Text></View>
            <FlatList
              data={projects}
              horizontal
              keyExtractor={(p) => String(p.id)}
              showsHorizontalScrollIndicator={false}
              renderItem={renderProject}
              contentContainerStyle={styles.projectsScroll}
            />
          </View>

          {/* Testimonials */}
          <View style={styles.testimonialsSection}>
            <Text title3 bold style={styles.sectionTitle}>Our Testimonials</Text>
            <FlatList
              data={testimonials}
              horizontal
              keyExtractor={(_, idx) => String(idx)}
              showsHorizontalScrollIndicator={false}
              renderItem={renderTestimonial}
              contentContainerStyle={styles.testimonialsScroll}
            />
          </View>

          {/* Referral */}
          <View style={styles.referralSection}>
            <Text title3 bold style={styles.sectionTitle}>Refer & Earn</Text>
            <Text body2 style={styles.sectionSubtitle}>More Referrals, Bigger Rewards!</Text>
            <Image source={Images.referal} style={styles.referralImage} />
            <View style={styles.referralTiers}>
              {referralTiers.map((tier, i) => (
                <View key={i} style={styles.tierCard}>
                  <Text body2 bold style={styles.tierLabel}>{tier.tier}</Text>
                  <Text title3 style={styles.tierAmount}>₹{tier.amount}</Text>
                  <Text caption2 grayColor style={styles.tierPercentage}>{tier.percentage}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation.navigate('ReferralProgram')}>
              <Text body1 whiteColor style={styles.buttonText}>Start Referring Now</Text>
            </TouchableOpacity>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
};

export default Home;
