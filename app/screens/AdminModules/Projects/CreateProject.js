import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { BaseStyle, useTheme } from '@/config';
import { Header, Icon, Text, Button, SafeAreaView, TextInput } from '@/components';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from 'moment';

const CreateProject = ({ navigation }) => {
  const { colors } = useTheme();

  // Form
  const [projectName, setProjectName] = useState('');
  const [projectAddress, setProjectAddress] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [radius, setRadius] = useState('500');
  const [projectValue, setProjectValue] = useState('');
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [datePickerType, setDatePickerType] = useState('start'); // 'start' or 'end'
  const showDatePicker = (type) => {
    setDatePickerType(type);
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  const handleConfirm = (date) => {
    if (datePickerType === 'start') {
      setStartDate(date);
    } else {
      setEndDate(date);
    }
    hideDatePicker();
  };

  const CustomInput = ({ label, value, onChangeText, placeholder, icon, ...props }) => (
    <View style={{ marginBottom: 20 }}>
      {/* Floating Label / Border Gap Simulation */}
      <View style={styles.inputContainer}>
        <View style={styles.labelContainer}>
          <Text caption2 grayColor style={{ backgroundColor: colors.background, paddingHorizontal: 4 }}>
            {label}
          </Text>
        </View>

        <View style={[styles.inputBorder, { borderColor: '#E0E0E0', backgroundColor: colors.background }]}>
          {icon && <Icon name={icon} size={18} color={colors.text} style={{ marginRight: 10 }} />}
          <TextInput
            style={[BaseStyle.textInput, { elevation: 0, paddingVertical: 10, flex: 1, backgroundColor: 'transparent' }]}
            onChangeText={onChangeText}
            autoCorrect={false}
            placeholder={placeholder || label}
            placeholderTextColor={colors.grayColor} // Use gray for placeholder
            value={value}
            inputStyle={{ color: colors.text }} // Ensure text is visible
            {...props}
          />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView, { backgroundColor: colors.background }]} edges={['right', 'top', 'left']}>
      <Header
        title="Create Project"
        renderLeft={() => (
          <Icon name="arrow-left" size={20} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.contentContainer}>

        {/* Project Image Placeholder */}
        {/* <View style={{ alignItems: 'center', marginVertical: 20 }}>
          <View style={styles.imagePlaceholder}>
            <TouchableOpacity style={[styles.editIcon, { backgroundColor: colors.background }]}>
              <Icon name="pen" size={12} color={colors.primary} solid />
            </TouchableOpacity>
          </View>
        </View> */}

        {/* Form Fields */}
        <CustomInput
          label="Project Name"
          value={projectName}
          onChangeText={setProjectName}
        />

        <CustomInput
          label="Project Address"
          value={projectAddress}
          onChangeText={setProjectAddress}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ flex: 0.48 }}>
            <TouchableOpacity onPress={() => showDatePicker('start')}>
              <View style={{ marginBottom: 20 }}>
                <View style={styles.inputContainer}>
                  <View style={styles.labelContainer}>
                    <Text caption2 grayColor style={{ backgroundColor: colors.background, paddingHorizontal: 4 }}>Start date</Text>
                  </View>
                  <View style={[styles.inputBorder, { borderColor: '#E0E0E0', backgroundColor: colors.background, paddingVertical: 12 }]}>
                    <Icon name="calendar-alt" size={16} color={colors.text} style={{ marginRight: 10 }} />
                    <Text body2 style={{ color: startDate ? colors.text : '#999' }}>
                      {startDate ? moment(startDate).format('DD MMM YYYY') : 'Select Date'}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>

          <View style={{ flex: 0.48 }}>
            <TouchableOpacity onPress={() => showDatePicker('end')}>
              <View style={{ marginBottom: 20 }}>
                <View style={styles.inputContainer}>
                  <View style={styles.labelContainer}>
                    <Text caption2 grayColor style={{ backgroundColor: colors.background, paddingHorizontal: 4 }}>End date</Text>
                  </View>
                  <View style={[styles.inputBorder, { borderColor: '#E0E0E0', backgroundColor: colors.background, paddingVertical: 12 }]}>
                    <Icon name="calendar-alt" size={16} color={colors.text} style={{ marginRight: 10 }} />
                    <Text body2 style={{ color: endDate ? colors.text : '#999' }}>
                      {endDate ? moment(endDate).format('DD MMM YYYY') : 'Select Date'}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <CustomInput
          label="Attendance radius(m)"
          value={radius}
          onChangeText={setRadius}
          keyboardType="numeric"
        />

        <CustomInput
          label="Project Value"
          value={projectValue}
          onChangeText={setProjectValue}
          keyboardType="numeric"
        />

        <View style={{ marginTop: 20 }}>
          <Button
            full
            style={{ backgroundColor: colors.primary, borderRadius: 8 }}
            onPress={() => {
              // Handle create project logic
              console.log('Create Project');
              navigation.goBack();
            }}
          >
            Create Project
          </Button>
        </View>

      </ScrollView>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    padding: 20,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    backgroundColor: '#F9F9F9',
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  editIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    margin: -8, // slight offset
  },
  inputContainer: {
    position: 'relative',
    paddingTop: 8,
  },
  labelContainer: {
    position: 'absolute',
    top: 0,
    left: 10,
    zIndex: 10,
  },
  inputBorder: {
    borderWidth: 1,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  }
});

export default CreateProject;
