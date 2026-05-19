import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ScrollView, View, Alert, Platform, PermissionsAndroid } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, Header, Icon, Image, SafeAreaView, Text, TextInput } from '@/components';
import { BaseColor, BaseStyle, useTheme, Images } from '@/config';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as actionTypes from '@/actions/actionTypes';

import { useSelector } from 'react-redux';
// Load sample data
import { UserData } from '@/data';
import styles from './styles';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
// import { Images } from 'lucide-react';


const UPDATE_URL = 'https://buildncraft.in/api/update_user.php'; // ← replace with your real API

const ProfileEdit = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const dispatch = useDispatch();
  const auth = useSelector((state) => state.auth);
  const [userData] = useState(auth);
  const user = userData?.user ?? {};
  // controlled fields
  const [firstname, setFirstName] = useState(user?.first_name ?? '');
  const [lastname, setLastName] = useState(user?.last_name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [image, setImage] = useState(user?.profile_image ? { uri: `https://buildncraft.in/${user.profile_image}` } : Images.man);
  const [newImage, setNewImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Keep an initial snapshot to detect changes
  const initialRef = useRef({
    firstname: user?.first_name ?? '',
    lastname: user?.last_name ?? '',
    email: user?.email ?? '',
    address: user?.address ?? '',
  });

  // If auth/user changes (unlikely), refresh initial snapshot and fields
  useEffect(() => {
    initialRef.current = {
      firstname: user?.first_name ?? '',
      lastname: user?.last_name ?? '',
      email: user?.email ?? '',
      address: user?.address ?? '',
    };
    setFirstName(user?.first_name ?? '');
    setLastName(user?.last_name ?? '');
    setEmail(user?.email ?? '');
    setAddress(user?.address ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  // compute whether anything changed
  const isDirty = useMemo(() => {
    const init = initialRef.current;
    return (
      (init.firstname ?? '') !== (firstname ?? '') ||
      (init.lastname ?? '') !== (lastname ?? '') ||
      (init.email ?? '') !== (email ?? '') ||
      (init.address ?? '') !== (address ?? '') ||
      newImage !== null
    );
  }, [firstname, lastname, email, address, newImage]);

  const updateProfile = async () => {
    if (!isDirty) return;

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append('username', user?.username ?? '');
      
      const init = initialRef.current;
      if ((firstname ?? '') !== (init.firstname ?? '')) formData.append('first_name', firstname);
      if ((lastname ?? '') !== (init.lastname ?? '')) formData.append('last_name', lastname);
      if ((email ?? '') !== (init.email ?? '')) formData.append('email', email);
      if ((address ?? '') !== (init.address ?? '')) formData.append('address', address);

      if (newImage) {
        formData.append('profile_image', {
          uri: Platform.OS === 'android' ? newImage.uri : newImage.uri.replace('file://', ''),
          name: newImage.name || 'profile.jpg',
          type: newImage.type || 'image/jpeg',
        });
      }

      const res = await fetch(UPDATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      let data = null;
      try {
        data = await res.json();
      } catch (e) {}

      if (!res.ok) {
        const message = (data && (data.error || data.message)) || `Update failed (${res.status})`;
        Alert.alert('Error', message);
        return;
      }

      if (data && (data.status === 'success' || data.updated)) {
        const updatedUser = {
          ...user,
          first_name: firstname,
          last_name: lastname,
          email: email,
          address: address,
          profile_image: data.profile_image || user.profile_image,
        };

        try {
          await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        } catch (e) {}

        dispatch({
          type: actionTypes.LOGIN_SUCCESS,
          payload: {
            user: updatedUser,
            token: auth?.token ?? null,
            isAuthenticated: true,
          },
        });

        initialRef.current = { firstname, lastname, email, address };
        setNewImage(null);

        Alert.alert('Success', data.message || 'Profile updated successfully');
      } else {
        Alert.alert('Info', data?.message || 'Profile update response received');
      }
    } catch (err) {
      console.error('updateProfile error', err);
      Alert.alert('Error', 'Unable to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelection = () => {
    Alert.alert(
      "Profile Picture",
      "Choose how you want to update your photo",
      [
        { text: "Take Photo", onPress: () => launchImagePicker('camera') },
        { text: "Choose from Gallery", onPress: () => launchImagePicker('library') },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'App needs camera permission to capture photos.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const launchImagePicker = async (source) => {
    if (source === 'camera') {
      const hasPermission = await requestCameraPermission();
      if (!hasPermission) {
        Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
        return;
      }
    }

    const options = {
      mediaType: 'photo',
      quality: 0.7,
      saveToPhotos: false,
      includeBase64: false,
    };

    const callback = (result) => {
      if (result.didCancel) return;
      if (result.errorCode) {
        Alert.alert('Error', result.errorMessage || 'Camera/Gallery error');
        return;
      }
      if (result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setNewImage({
          uri: asset.uri,
          name: asset.fileName || 'profile.jpg',
          type: asset.type || 'image/jpeg',
        });
        setImage({ uri: asset.uri });
      }
    };

    if (source === 'camera') {
      launchCamera(options, callback);
    } else {
      launchImageLibrary(options, callback);
    }
  };


  return (
    <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
      <Header
        title={t('edit_profile')}
        renderLeft={() => <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />}
        onPressLeft={() => navigation.goBack()}
        onPressRight={() => { }}
      />
      <ScrollView>
        <View style={styles.contain}>
          <TouchableOpacity style={{ position: 'relative' }} onPress={handleImageSelection}>
            <Image source={image} style={styles.thumb} />
            <View style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              backgroundColor: colors.primary,
              width: 30,
              height: 30,
              borderRadius: 15,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: '#FFF'
            }}>
              <Icon name="camera" size={14} color="#FFF" />
            </View>
          </TouchableOpacity>

          <View style={styles.contentTitle}>
            <Text headline semibold>
              {'First Name'}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setFirstName(text)}
            autoCorrect={false}
            placeholder={t('input_name')}
            placeholderTextColor={BaseColor.grayColor}
            value={firstname}
            selectionColor={colors.primary}
          />

          <View style={styles.contentTitle}>
            <Text headline semibold>
              {'Last Name'}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setLastName(text)}
            autoCorrect={false}
            placeholder={t('input_name')}
            placeholderTextColor={BaseColor.grayColor}
            value={lastname}
            selectionColor={colors.primary}
          />

          <View style={styles.contentTitle}>
            <Text headline semibold>
              {t('email')}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setEmail(text)}
            autoCorrect={false}
            placeholder={t('input_email')}
            placeholderTextColor={BaseColor.grayColor}
            value={email}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.contentTitle}>
            <Text headline semibold>
              {t('address')}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setAddress(text)}
            autoCorrect={false}
            placeholder={t('input_address')}
            placeholderTextColor={BaseColor.grayColor}
            value={address}
            selectionColor={colors.primary}
          />
        </View>
      </ScrollView>

      <View style={{ padding: 20 }}>
        <Button
          loading={loading}
          full
          disabled={!isDirty || loading}
          onPress={() => {
            updateProfile();
          }}
        >
          {('Save')}
        </Button>
      </View>
    </SafeAreaView>
  );
};

export default ProfileEdit;
