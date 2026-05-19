import { useEffect, useState } from 'react';
import i18n from 'i18next';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { NavigationContainer, StackActions } from '@react-navigation/native';
import { initReactI18next } from 'react-i18next';
import { Platform, StatusBar, View, useColorScheme, ActivityIndicator } from 'react-native';
import SplashScreen from 'react-native-splash-screen';
import { useDispatch, useSelector } from 'react-redux';
import { ApplicationActions } from '@/actions';
import * as Utils from '@/utils';
import { languageSelect, getInto } from '@/selectors';
import { BaseSetting, useTheme } from '@/config';
import AssistiveTouch from './AssistiveTouch';
import { AllScreens, ModalScreens } from './config/index';
import * as rootNavigation from './rootNavigation';
import { store } from '@/store';

const RootStack = createStackNavigator();
const MainStack = createStackNavigator();

const MainScreens = ({ initialRouteName }) => {
  return (
    <MainStack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
      }}
    >
      {Object.keys(AllScreens).map((name) => {
        const { component, options } = AllScreens[name];
        return <MainStack.Screen key={name} name={name} component={component} options={options} />;
      })}
    </MainStack.Navigator>
  );
};

const Navigator = () => {
  const { theme, colors } = useTheme();
  const isDarkMode = useColorScheme() === 'dark';
  const language = useSelector(languageSelect);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState(null);
  const intro = useSelector(getInto);

  useEffect(() => {
    // Config status bar
    if (Platform.OS === 'android') {
      StatusBar.setBackgroundColor(isDarkMode ? 'black' : 'white', true);
    }
    StatusBar.setBarStyle(isDarkMode ? 'light-content' : 'dark-content', true);
  }, [isDarkMode]);

  useEffect(() => {
    const onProcess = async () => {
      try {
        // Wait for Redux persist to rehydrate
        const unsubscribe = store?.subscribe(() => {
          const state = store.getState();
          if (state._persist?.rehydrated) {
            unsubscribe();
            initializeApp();
          }
        });

        // Check if already rehydrated
        if (store?.getState()?._persist?.rehydrated) {
          initializeApp();
        }

        async function initializeApp() {
          // Get current language of device
          const languageCode = language ?? BaseSetting.defaultLanguage;
          dispatch(ApplicationActions.onChangeLanguage(languageCode));

          // Config language for app
          await i18n.use(initReactI18next).init({
            compatibilityJSON: 'v3',
            resources: BaseSetting.resourcesLanguage,
            lng: languageCode,
            fallbackLng: languageCode,
          });

          Utils.enableExperimental();

          // Determine initial route based on auth state
          const state = store.getState();
          const isAuth = state.auth?.isAuthenticated;
          const hasIntro = state.application?.intro;

          let route;
          if (isAuth) {
            const user = state.auth?.user;
            const vendorTypes = [5, 6, 7, 8, 9];
            const partyTypeId = parseInt(user?.party_type_id);
            if (vendorTypes.includes(partyTypeId)) {
              route = 'VendorMenu';
            } else {
              route = 'ECommerceMenu';
            }
          } else if (hasIntro) {
            route = 'SignIn';
          } else {
            route = 'SignIn'; // Default to login if not authenticated
          }

          setInitialRoute(route);
          setLoading(false);

          // Hide splash screen after everything is ready
          setTimeout(() => {
            SplashScreen.hide();
          }, 100);
        }
      } catch (error) {
        console.error('Initialization error:', error);
        setInitialRoute('SignIn'); // Fallback
        setLoading(false);
        SplashScreen.hide();
      }
    };

    onProcess();
  }, [dispatch]);

  const goToApp = (name) => {
    rootNavigation.navigate(name);
  };

  // Show loading indicator while initializing
  if (loading || !initialRoute) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: colors?.background || (isDarkMode ? '#000' : '#fff'),
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <ActivityIndicator size="large" color={colors?.primary || '#007AFF'} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, position: 'relative' }}>
      <NavigationContainer theme={theme} ref={rootNavigation.navigationRef}>
        <RootStack.Navigator
          screenOptions={{
            presentation: 'transparentModal',
            headerShown: false,
            cardStyle: { backgroundColor: 'transparent' },
            cardOverlayEnabled: true,
            cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter,
          }}
        >
          <RootStack.Screen name="MainScreens" options={{ headerShown: false }}>
            {() => <MainScreens initialRouteName={initialRoute} />}
          </RootStack.Screen>
          {Object.keys(ModalScreens).map((name) => {
            const { component, options } = ModalScreens[name];
            return <RootStack.Screen key={name} name={name} component={component} options={options} />;
          })}
        </RootStack.Navigator>
      </NavigationContainer>
      {/* {!loading && <AssistiveTouch goToApp={goToApp} />} */}
    </View>
  );
};

export default Navigator;