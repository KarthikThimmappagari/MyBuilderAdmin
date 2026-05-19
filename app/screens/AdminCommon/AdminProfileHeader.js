import React, { useState } from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { Text, Icon } from '@/components';
import { Images } from '@/config';
import Modal from 'react-native-modal';
import { AuthActions } from '@/actions';

const AdminProfileHeader = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigation = useNavigation();

  const handleLogout = async () => {
    setIsVisible(false);
    // Reuse sidebar logout logic
    await dispatch(AuthActions.logout());
    navigation.reset({
      index: 0,
      routes: [{ name: 'SignIn' }],
    });
  };

  return (
    <View>
      <TouchableOpacity
        style={styles.profileButton}
        onPress={() => setIsVisible(true)}
        activeOpacity={0.7}
      >
        <View style={styles.avatarPlaceholder}>
          <Image source={Images.man} style={styles.avatar} />
        </View>
      </TouchableOpacity>

      <Modal
        isVisible={isVisible}
        onBackdropPress={() => setIsVisible(false)}
        backdropOpacity={0.1}
        animationIn="fadeInRight"
        animationOut="fadeOutRight"
        style={styles.modal}
        useNativeDriver
        hideModalContentWhileAnimating
      >
        <View style={styles.menuContainer}>
          <View style={styles.userInfo}>
            <Text headline bold style={styles.userName}>
              {user?.first_name} {user?.last_name}
            </Text>
            {console.log("user", user)}
            <Text overline bold style={styles.userRole}>
              {user?.role_name || user?.role || (user?.role_id == 14 ? 'Project Manager' : 'Admin')}
            </Text>
          </View>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.logoutItem}
            onPress={handleLogout}
            activeOpacity={0.6}
          >
            <View style={styles.iconContainer}>
              <Icon name="sign-out-alt" size={14} color="#ad262c" />
            </View>
            <Text body2 bold style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    padding: 5
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center'
  },
  modal: {
    margin: 0,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 110, // Increased to ensure it's below the header/profile icon
    paddingRight: 15,
  },
  menuContainer: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    width: 200,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  userInfo: {
    marginBottom: 4,
  },
  userName: {
    color: '#1E293B',
    fontSize: 15,
  },
  userRole: {
    color: '#64748B',
    marginTop: 4,
    fontSize: 10,
    letterSpacing: 0.5
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  logoutItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  logoutText: {
    color: '#ad262c',
    fontSize: 14,
  }
});

export default AdminProfileHeader;
