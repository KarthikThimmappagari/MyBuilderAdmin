import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  StyleSheet,
} from 'react-native';
import { useTheme } from '@/config';
import { Button, Header, TextInput, SafeAreaView, Icon } from '@/components';
import Text from '@/components/Text';
import { BaseColor, BaseStyle } from '@/config';

const MaterialEstimator = ({ navigation }) => {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    length: '',
    breadth: '',
    floors: '',
    builtup_area: '',
    sump_capacity: '',
    sump_type: ''
  });

  // Calculate built-up area automatically when length, breadth, or floors change
  useEffect(() => {
    const length = parseFloat(formData.length) || 0;
    const breadth = parseFloat(formData.breadth) || 0;
    const floors = parseInt(formData.floors) || 0;

    if (length > 0 && breadth > 0 && floors > 0) {
      const area = (length * breadth * floors).toFixed(0);
      setFormData(prev => ({
        ...prev,
        builtup_area: area
      }));
    } else {
      // Clear builtup_area if any dimension is missing
      setFormData(prev => ({
        ...prev,
        builtup_area: ''
      }));
    }
  }, [formData.length, formData.breadth, formData.floors]);

  const handleInputChange = (field, value) => {
    // Only allow numbers and decimal points
    if (value === '' || /^[0-9]*\.?[0-9]*$/.test(value)) {
      setFormData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const incrementFloors = () => {
    const currentFloors = parseInt(formData.floors) || 0;
    setFormData(prev => ({
      ...prev,
      floors: (currentFloors + 1).toString()
    }));
  };

  const decrementFloors = () => {
    const currentFloors = parseInt(formData.floors) || 0;
    if (currentFloors > 1) {
      setFormData(prev => ({
        ...prev,
        floors: (currentFloors - 1).toString()
      }));
    } else if (currentFloors === 1) {
      setFormData(prev => ({
        ...prev,
        floors: ''
      }));
    }
  };

  const handleEstimate = async () => {
    // Validation
    if (!formData.length || !formData.breadth || !formData.floors || !formData.builtup_area || !formData.sump_type) {
      Alert.alert('Error', 'Please fill all required fields (*)');
      return;
    }

    if (parseFloat(formData.length) <= 0 || parseFloat(formData.breadth) <= 0 || parseInt(formData.floors) <= 0) {
      Alert.alert('Error', 'Length, breadth, and floors must be greater than 0');
      return;
    }

    setLoading(true);

    try {
      const payload = {
        length: parseFloat(formData.length),
        breadth: parseFloat(formData.breadth),
        floors: parseInt(formData.floors),
        builtup_area: parseFloat(formData.builtup_area),
        sump_capacity: formData.sump_capacity ? parseInt(formData.sump_capacity) : 0,
        sump_type: formData.sump_type
      };

      console.log('Sending payload:', payload);

      const response = await fetch('https://buildncraft.in/api/get_material_estimation.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (response.ok) {
        navigation.navigate('EstimationResults', { result: result })

        // Alert.alert(
        //   'Estimation Complete',
        //   'Your material estimation has been calculated successfully!',
        //   [
        //     {
        //       text: 'View Results',
        //       onPress: () => navigation.navigate('EstimationResults', { result })
        //     },
        //     {
        //       text: 'OK',
        //       style: 'cancel'
        //     }
        //   ]
        // );
      } else {
        throw new Error(result.message || 'Failed to get estimation');
      }
    } catch (error) {
      console.error('Estimation error:', error);
      Alert.alert(
        'Estimation Failed',
        error.message || 'Unable to calculate material estimation. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInputField = (label, field, unit = '', isRequired = false, editable = true) => (
    <View style={styles.inputContainer}>
      <Text body2 bold style={[styles.label, { color: colors.text }]}>
        {label}{isRequired && ' *'}
      </Text>
      <View style={styles.inputWithUnit}>
        <TextInput
          style={[
            BaseStyle.textInput,
            styles.textInput,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.text
            }
          ]}
          value={formData[field]}
          onChangeText={(value) => handleInputChange(field, value)}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={colors.textSecondary}
          editable={!loading && editable}
        />
        {unit && (
          <Text body2 style={[styles.unitText, { color: colors.textSecondary }]}>
            {unit}
          </Text>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
      <Header
        title="Material Calculators"
        renderLeft={() => (
          <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Plot Dimensions Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text headline style={[styles.sectionTitle, { color: colors.text }]}>
            Plot Dimensions *
          </Text>

          <View style={styles.dimensionsRow}>
            {renderInputField('Length', 'length', 'Feet', true)}
            {renderInputField('Breadth', 'breadth', 'Feet', true)}
          </View>
        </View>

        {/* Number of Floors Section */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text headline style={[styles.sectionTitle, { color: colors.text }]}>
            Number of Floors *
          </Text>

          <View style={styles.floorsContainer}>
            <TouchableOpacity
              style={[
                styles.floorButton,
                {
                  backgroundColor: colors.primary,
                  opacity: (loading || !formData.floors || parseInt(formData.floors) <= 1) ? 0.5 : 1
                }
              ]}
              onPress={decrementFloors}
              disabled={loading || !formData.floors || parseInt(formData.floors) <= 1}
            >
              <Text headline style={[styles.floorButtonText, { color: colors.textInverse }]}>
                -
              </Text>
            </TouchableOpacity>

            <View style={[styles.floorDisplay, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text headline style={[styles.floorNumber, { color: colors.text }]}>
                {formData.floors || '0'}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.floorButton,
                {
                  backgroundColor: colors.primary,
                  opacity: loading ? 0.5 : 1
                }
              ]}
              onPress={incrementFloors}
              disabled={loading}
            >
              <Text headline style={[styles.floorButtonText, { color: colors.textInverse }]}>
                +
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Total Built-Up Area */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text headline style={[styles.sectionTitle, { color: colors.text }]}>
            Total Built-Up Area *
          </Text>

          <View style={styles.areaContainer}>
            <View style={styles.areaInputContainer}>
              <TextInput
                style={[
                  BaseStyle.textInput,
                  styles.areaInput,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    color: colors.primary,
                    textAlign: 'center',
                    fontWeight: '600'
                  }
                ]}
                value={formData.builtup_area}
                onChangeText={(value) => handleInputChange('builtup_area', value)}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                editable={!loading}
              />
              <Text body2 style={[styles.areaUnit, { color: colors.textSecondary }]}>
                Sq. Ft.
              </Text>
            </View>
          </View>
        </View>

        {/* Sump Capacity */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text headline style={[styles.label, { color: colors.text }]}>
            Sump Capacity
          </Text>

          <View style={styles.inputWithUnit}>
            <TextInput
              style={[
                BaseStyle.textInput,
                styles.textInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text
                }
              ]}
              value={formData.sump_capacity}
              onChangeText={(value) => handleInputChange('sump_capacity', value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
              editable={!loading}
            />
            <Text body2 style={[styles.unitText, { color: colors.textSecondary }]}>
              Liters
            </Text>
          </View>
        </View>

        {/* Sump Type */}
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text headline style={[styles.sectionTitle, { color: colors.text }]}>
            Sump Type *
          </Text>

          <View style={styles.sumpTypeContainer}>
            {['RCC', 'Plastic',].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.sumpTypeButton,
                  {
                    backgroundColor: formData.sump_type === type ? colors.primary : colors.surface,
                    borderColor: colors.border,
                    opacity: loading ? 0.5 : 1
                  }
                ]}
                onPress={() => setFormData(prev => ({ ...prev, sump_type: type }))}
                disabled={loading}
              >
                <Text body2 style={[
                  styles.sumpTypeText,
                  {
                    color: formData.sump_type === type ? colors.textInverse : colors.text,
                    fontWeight: formData.sump_type === type ? '600' : '400'
                  }
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* For Higher Accuracy
        <TouchableOpacity
          style={[
            styles.accuracyButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              opacity: loading ? 0.5 : 1
            }
          ]}
          onPress={() => Alert.alert('Coming Soon', 'Floor level data feature coming soon!')}
          disabled={loading}
        >
          <Text body1 style={[styles.accuracyText, { color: colors.primary, fontWeight: '600' }]}>
            + Floor Level Data
          </Text>
          <Text caption1 style={[styles.accuracySubtext, { color: colors.textSecondary }]}>
            For Higher Accuracy
          </Text>
        </TouchableOpacity> */}

        {/* Estimate Button */}
        <View style={styles.buttonContainer}>
          <Button
            full
            style={[
              styles.estimateButton,
              {
                backgroundColor: colors.primary,
                opacity: loading ? 0.7 : 1
              }
            ]}
            loading={loading}
            onPress={handleEstimate}
            disabled={loading}
          >
            <Text body1 style={{ color: colors.textInverse, fontWeight: '600' }}>
              {loading ? 'Calculating...' : 'Estimate Material'}
            </Text>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  section: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  dimensionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  inputContainer: {
    flex: 1,
  },
  label: {
    marginBottom: 8,
  },
  inputWithUnit: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  areaInput: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    minWidth: 120,
  },
  unitText: {
    marginLeft: 8,
    minWidth: 40,
  },
  floorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  floorButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  floorButtonText: {
    fontWeight: 'bold',
  },
  floorDisplay: {
    width: 60,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  floorNumber: {
    fontWeight: '600',
  },
  divider: {
    height: 1,
    marginVertical: 16,
    marginHorizontal: 8,
  },
  areaContainer: {
    alignItems: 'center',
  },
  areaInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  areaUnit: {
    fontWeight: '500',
  },
  sumpTypeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  sumpTypeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  sumpTypeText: {
    fontWeight: '500',
  },
  accuracyButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
  },
  accuracyText: {
    marginBottom: 4,
  },
  accuracySubtext: {
    // Uses caption1 style
  },
  buttonContainer: {
    marginTop: 8,
  },
  estimateButton: {
    borderRadius: 12,
    height: 56,
  },
});

export default MaterialEstimator;