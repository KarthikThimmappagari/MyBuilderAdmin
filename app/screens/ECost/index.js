import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header, Icon, Button } from '@/components';
import { BaseColor, BaseStyle } from '@/config';
import Text from '@/components/Text';
import { useTheme } from '@/config';
import { useTranslation } from 'react-i18next';

const EstimationInputScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    pincode: '',
    buildUpArea: '',
    carParking: '',
    balconyArea: '',
    location: 'Hyderabad'
  });
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  const { colors } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    // || !formData.carParking
    if (!formData.pincode || !formData.buildUpArea
      //  || !formData.balconyArea
    ) {
      Alert.alert('Error', 'Please fill all fields');
      return false;
    }
    // || isNaN(formData.carParking) 
    if (isNaN(formData.buildUpArea)
      // || isNaN(formData.balconyArea)
    ) {
      Alert.alert('Error', 'Please enter valid numbers for area fields');
      return false;
    }
    return true;
  };

  const handleEstimate = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      const response = await fetch('https://buildncraft.in/api/get_cost_estimation.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          "area": formData.buildUpArea,
          "parking_units": formData.carParking,
          "balcony_area": formData.balconyArea,
          "location": formData.location,
        }),
      });

      const data = await response.json();
      console.log("API Response:", response, data);

      if (response.ok) {
        setPackages(data);

        navigation.navigate('PackageComparisonScreen', {
          estimationData: data,
          inputData: formData
        });
        setFormData(
          {
            pincode: '',
            buildUpArea: '',
            carParking: '',
            balconyArea: '',
            location: 'Hyderabad'
          })
      } else {
        Alert.alert('Error', data.message || 'Failed to get estimation');
      }
    } catch (error) {
      console.error('Estimation error:', error);
      Alert.alert('Error', 'Failed to get estimation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]} edges={['left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <Header
          title={t('Estimation')}
          renderLeft={() => {
            return <Icon name="angle-left" size={20} color={BaseColor.primary} enableRTL={true} />;
          }}
          onPressLeft={() => {
            navigation.goBack();
          }}
        />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.formContainer}>
            {/* Pincode Input */}
            <View style={styles.inputGroup}>
              <Text body1 bold style={{ color: colors.text, marginBottom: 8 }}>
                {t('Pincode of your plot / land*')}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    color: colors.text
                  }
                ]}
                placeholder="Enter pincode"
                placeholderTextColor={colors.placeholder}
                value={formData.pincode}
                onChangeText={(value) => handleInputChange('pincode', value)}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>

            <View style={[
              styles.section,
              {
                borderColor: colors.border,
                backgroundColor: colors.card
              }
            ]}>
              {/* <Text title3 style={[styles.sectionTitle, { color: colors.text }]}>
                {t('Super Build Up Area*')}
              </Text> */}

              <View style={styles.inputGroup}>
                <Text body1 bold style={{ color: colors.text, marginBottom: 8 }}>
                  {t('Build Up Area (Sq.ft)*')}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text
                    }
                  ]}
                  placeholder="Enter area in Sq.ft"
                  placeholderTextColor={colors.placeholder}
                  value={formData.buildUpArea}
                  onChangeText={(value) => handleInputChange('buildUpArea', value)}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            {/* <View style={[
              styles.section,
              {
                borderColor: colors.border,
                backgroundColor: colors.card
              }
            ]}>
              <View style={styles.inputGroup}>
                <Text body1 bold style={{ color: colors.text, marginBottom: 8 }}>
                  {t('No.of Car Parking (130 Sq.ft/unit)*')}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text
                    }
                  ]}
                  placeholder="Enter number of car parking"
                  placeholderTextColor={colors.placeholder}
                  value={formData.carParking}
                  onChangeText={(value) => handleInputChange('carParking', value)}
                  keyboardType="number-pad"
                />
              </View>
            </View> */}

            {/* <View style={[
              styles.section,
              {
                borderColor: colors.border,
                backgroundColor: colors.card
              }
            ]}>
              <View style={styles.inputGroup}>
                <Text body1 bold style={{ color: colors.text, marginBottom: 8 }}>
                  {t('Balcony (Sq.ft)*')}
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.card,
                      color: colors.text
                    }
                  ]}
                  placeholder="Enter area in Sq.ft"
                  placeholderTextColor={colors.placeholder}
                  value={formData.balconyArea}
                  onChangeText={(value) => handleInputChange('balconyArea', value)}
                  keyboardType="number-pad"
                />
              </View>
            </View> */}

            <View style={[
              styles.disclaimer,
              {
                backgroundColor: colors.warning + '20',
                borderColor: colors.warning
              }
            ]}>
              <Text caption1 style={[styles.disclaimerText, { color: colors.text }]}>
                <Text caption1 style={[styles.disclaimerTitle, { color: colors.warning }]}>
                  {t('Disclaimer:')}
                </Text>
                {'\n'}
                {t('The costs indicated are approximate costs for each resource. Actual cost estimates may vary for your city. Please check with our technical expert for a more accurate pricing or visit our BuiltnCraft office for a custom cost estimate as per your requirement. This amount is an approximate amount for construction area & it does not include compound wall area.')}
              </Text>
            </View>

            <Button
              full
              loading={loading}
              style={[styles.estimateButton, { marginTop: 8 }]}
              onPress={handleEstimate}
              disabled={loading}
            >
              {loading ? t('Calculating...') : t('Get Estimate')}
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  formContainer: {
    flex: 1,
  },
  section: {
    marginBottom: 16,
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    ...BaseStyle.card,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  disclaimer: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
  },
  disclaimerTitle: {
    fontWeight: 'bold',
  },
  disclaimerText: {
    lineHeight: 16,
  },
  estimateButton: {
    borderRadius: 8,
  },
});

export default EstimationInputScreen;