import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BaseColor, BaseStyle, useTheme } from '@/config';
import { Button, Header, Icon, SafeAreaView, Text, TextInput } from '@/components';
import styles from './styles';
import { useSelector } from 'react-redux';

const ChangePassword = (props) => {
  const { navigation } = props;
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [password, setPassword] = useState('');
  const [repassword, setRepassword] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useSelector((state) => state.auth);
  const [userData] = useState(auth);
  const user = userData.user

  const updatePassword = async () => {

    try {
      const respose = await fetch('https://buildncraft.in/api/change_password.php', {
        method: 'POST',
        headers: {

        },
        body: JSON.stringify({
          "username": user.username,
          "new_password": password,
          "confirm_password": repassword,
        })


      })
      const data = await respose.json()
      if (respose.ok && data.status == 'success') {
        Alert.alert(data.message)
        setTimeout(() => {
          navigation.goBack();
        }, 500);
      } else {
        Alert.alert(data.message)
      }

    } catch (error) {
      console.log("error", error);
    }
  }

  return (
    <SafeAreaView style={BaseStyle.safeAreaView} edges={['right', 'top', 'left']}>
      <Header
        title={t('change_password')}
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />;
        }}
        onPressLeft={() => {
          navigation.goBack();
        }}
      />
      <ScrollView>
        <View style={styles.contain}>
          <View style={styles.contentTitle}>
            <Text headline semibold>
              {t('password')}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setPassword(text)}
            autoCorrect={false}
            secureTextEntry={true}
            placeholder={t('password')}
            // placeholderTextColor={BaseColor.grayColor}
            value={password}
            selectionColor={colors.primary}
          />
          <View style={styles.contentTitle}>
            <Text headline semibold>
              {t('Confirm Password')}
            </Text>
          </View>
          <TextInput
            style={BaseStyle.textInput}
            onChangeText={(text) => setRepassword(text)}
            autoCorrect={false}
            secureTextEntry={true}
            placeholder={t('password_confirm')}
            // placeholderTextColor={BaseColor.grayColor}
            placeholderTextColor="#000"
            value={repassword}
            selectionColor={colors.primary}
          />
        </View>
      </ScrollView>
      <View style={{ padding: 20 }}>
        <Button
          loading={loading}
          full
          onPress={() => {
            setLoading(true);
            updatePassword()

          }}
        >
          {t('confirm')}
        </Button>
      </View>
    </SafeAreaView>
  );
};

export default ChangePassword;
