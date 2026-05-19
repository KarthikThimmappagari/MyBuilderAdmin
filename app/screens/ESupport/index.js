import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ScrollView, Modal, Linking, Alert, ActivityIndicator } from 'react-native';
import { BaseStyle, BaseColor, Images } from '@/config';
import { SafeAreaView, Text, Icon, Header } from '@/components';
import styles from './styles';
import { useSelector } from 'react-redux';

const API_COMPANY_DETAILS = 'https://buildncraft.in/api/company_details.php';

const SupportScreen = (props) => {
  const { navigation } = props;
  const [connectModalVisible, setConnectModalVisible] = React.useState(false);
  const [projectSupportModalVisible, setProjectSupportModalVisible] = React.useState(false);
  const [loadingConnect, setLoadingConnect] = React.useState(false);
  const [userProjects, setUserProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [companyPhone, setCompanyPhone] = useState(null);
  const [currentModalType, setCurrentModalType] = useState(null); // 'connect' or 'project'
  const auth = useSelector((state) => state.auth);
  const [userData] = useState(auth);
  const user = userData?.user;

  useEffect(() => {
    getProjectDetails();
    fetchCompanyDetails();
  }, []);

  // Fetch company details
  const fetchCompanyDetails = async () => {
    try {
      const resp = await fetch(API_COMPANY_DETAILS, { method: 'GET' });
      if (!resp.ok) throw new Error(`Network response ${resp.status}`);
      const json = await resp.json();
      const phoneRaw = json?.data?.company_phone || json?.company_phone || null;
      setCompanyPhone(phoneRaw);
    } catch (error) {
      console.warn('fetch company details error', error);
    }
  };

  // Helper to normalize phone number
  const normalizePhone = (raw) => {
    if (!raw) return null;
    let digits = raw.replace(/\D+/g, '');
    if (digits.length === 10) digits = `91${digits}`;
    if (digits.startsWith('0')) digits = digits.replace(/^0+/, '');
    if (digits.length < 8) return null;
    return digits;
  };

  // Open WhatsApp with message
  const openWhatsApp = async (rawPhone, message = '') => {


    if (!rawPhone) {
      Alert.alert('Phone not available', 'Support phone number is not available or invalid.');
      return;
    }

    const encodedMessage = encodeURIComponent(message || '');
    const nativeUrl = `whatsapp://send?phone=${rawPhone}&text=${encodedMessage}`;
    const waMeUrl = `https://wa.me/${rawPhone}${encodedMessage ? `?text=${encodedMessage}` : ''}`;
    const webApiUrl = `https://api.whatsapp.com/send?phone=${rawPhone}${encodedMessage ? `&text=${encodedMessage}` : ''}`;

    try {
      const canOpenNative = await Linking.canOpenURL('whatsapp://send');
      // console.log("canOpenNative", canOpenNative);

      if (nativeUrl) {
        await Linking.openURL(nativeUrl);
        return;
      }

      const canOpenWaMe = await Linking.canOpenURL(waMeUrl);
      if (canOpenWaMe) {
        await Linking.openURL(waMeUrl);
        return;
      }

      const canOpenWebApi = await Linking.canOpenURL(webApiUrl);
      if (canOpenWebApi) {
        await Linking.openURL(webApiUrl);
        return;
      }

      Alert.alert('Unable to open WhatsApp', 'Please install WhatsApp or try again later.');
    } catch (err) {
      console.warn('openWhatsApp error', err);
      Alert.alert('Error', 'Something went wrong while trying to open WhatsApp.');
    }
  };

  // Make phone call
  const makePhoneCall = async (phoneNumber) => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Phone number not available');
      return;
    }

    const phoneDigits = normalizePhone(phoneNumber);
    const phoneUrl = `tel:${phoneDigits}`;

    try {
      if (phoneUrl) {
        await Linking.openURL(phoneUrl);
      } else {
        Alert.alert('Error', 'Unable to make phone call');
      }
    } catch (error) {
      console.warn('Phone call error', error);
      Alert.alert('Error', 'Failed to make phone call');
    }
  };

  // Handle project support press
  const handleProjectSupportPress = () => {
    if (userProjects.length === 0) {
      Alert.alert('No Projects', 'You don\'t have any ongoing projects.');
      return;
    }

    if (userProjects.length === 1) {
      setSelectedProject(userProjects[0]);
      setCurrentModalType('project');
      setProjectSupportModalVisible(true);
    } else {
      setSelectedProject(userProjects[0]);
      setCurrentModalType('project');
      setProjectSupportModalVisible(true);
    }
  };

  // Handle connect with us press
  const handleConnectPress = () => {
    setCurrentModalType('connect');
    setProjectSupportModalVisible(true);
  };

  const generateProjectMessage = (project) => {
    if (!project) return "Hello, I need support with my project.";

    return `Hello, I need support with my project:

    Project ID: ${project.id}
    Ref No : ${project.ref_no}
    Project Name: ${project.name}
  
    Address: ${project.project_address}

    Please assist me with this project.`;
    //   Start Date: ${project.start_date}
    // End Date: ${project.end_date}
    // Status: ${project.status}
  };

  // Generate general support message
  const generateGeneralMessage = () => {
    return "Hello, I need support and would like to connect with your team.";
  };

  // Handle call action
  const handleCall = () => {
    setProjectSupportModalVisible(false);
    makePhoneCall(companyPhone);
  };

  // Handle chat action
  const handleChat = async () => {
    setProjectSupportModalVisible(false);
    const message = currentModalType === 'project'
      ? generateProjectMessage(selectedProject)
      : generateGeneralMessage();
    await openWhatsApp(companyPhone, message);
  };

  // Get modal title based on type
  const getModalTitle = () => {
    return currentModalType === 'project' ? 'Project Support' : 'Connect with Us';
  };

  // Render support modal
  const renderSupportModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={projectSupportModalVisible}
      onRequestClose={() => setProjectSupportModalVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <Text title2 bold>{getModalTitle()}</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setProjectSupportModalVisible(false)}
            >
              <Icon name="times" size={20} color={BaseColor.gray} />
            </TouchableOpacity>
          </View>

          {/* Project Info - Only show for project support */}
          {currentModalType === 'project' && selectedProject && (
            <View style={styles.projectInfo}>
              <Text body1 bold>Project: {selectedProject?.name}</Text>
              <Text caption1>ID: {selectedProject?.id}</Text>
              <Text caption1>Status: {selectedProject?.status}</Text>
              <Text caption1 >Ref no: {selectedProject?.ref_no} </Text>
            </View>
          )}

          {/* Modal Content */}
          <View style={styles.modalContent}>
            {/* Call Option */}
            <TouchableOpacity
              style={styles.optionCard}
              onPress={handleCall}
            >
              <View style={styles.optionIconContainer}>
                <Icon name="phone-alt" size={24} color={BaseColor.primaryColor} />
              </View>
              <View style={styles.optionTextContainer}>
                <Text body1 bold>Call Support</Text>
                <Text caption1 style={styles.optionSubtitle}>
                  Call our support team directly
                </Text>
              </View>
              <Icon name="angle-right" size={16} color={BaseColor.gray} />
            </TouchableOpacity>

            {/* Chat Option */}
            <TouchableOpacity
              style={styles.optionCard}
              onPress={handleChat}
            >
              <View style={styles.optionIconContainer}>
                <Icon name="comment-dots" size={24} color={BaseColor.primaryColor} />
              </View>
              <View style={styles.optionTextContainer}>
                <Text body1 bold>Chat on WhatsApp</Text>
                <Text caption1 style={styles.optionSubtitle}>
                  {currentModalType === 'project'
                    ? 'Message us with project details'
                    : 'Message our support team'
                  }
                </Text>
              </View>
              <Icon name="angle-right" size={16} color={BaseColor.gray} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const getProjectDetails = async () => {
    try {
      const response = await fetch('https://buildncraft.in/api/get_user_projects.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          party_id: user.party_id
        })
      });
      const data = await response.json();
      if (response.ok && data.status) {
        setUserProjects(data?.data);
        console.log("data", data.data);
      }
    } catch (error) {
      console.log("errors", error);
    }
  };

  return (
    <SafeAreaView style={[BaseStyle.safeAreaView]} edges={['right', 'top', 'left']}>
      <Header
        title="Support"
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={BaseColor.primaryColor} />;
        }}
        onPressLeft={() => {
          navigation.goBack();
        }}
      />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.quickActions}>
          <Text title3 bold style={styles.sectionTitle}>
            Quick Help
          </Text>

          {/* Connect with Us Card */}
          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleConnectPress}
            disabled={loadingConnect}
          >
            <View style={styles.actionIconContainer}>
              <Icon name="headset" size={32} color={BaseColor.primaryColor} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text body1 bold>Connect with Us</Text>
              <Text caption1 style={styles.actionSubtitle}>
                Call or connect with our team
              </Text>
            </View>
            {loadingConnect ? (
              <ActivityIndicator />
            ) : (
              <Icon name="arrow-right" size={16} color={BaseColor.gray} />
            )}
          </TouchableOpacity>

          {/* FAQ Card */}
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('FAQPage')}>
            <View style={styles.actionIconContainer}>
              <Icon name="question-circle" size={32} color={BaseColor.primaryColor} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text body1 bold>FAQ & Help Center</Text>
              <Text caption1 style={styles.actionSubtitle}>
                Find answers to common questions
              </Text>
            </View>
            <Icon name="arrow-right" size={16} color={BaseColor.gray} />
          </TouchableOpacity>

          {/* Project Support Card */}
          <TouchableOpacity
            style={styles.actionCard}
            onPress={handleProjectSupportPress}
          >
            <View style={styles.actionIconContainer}>
              <Icon name="hard-hat" size={32} color={BaseColor.primaryColor} />
            </View>
            <View style={styles.actionTextContainer}>
              <Text body1 bold>Project Support</Text>
              <Text caption1 style={styles.actionSubtitle}>
                Get help with your ongoing project
              </Text>
            </View>
            <Icon name="arrow-right" size={16} color={BaseColor.gray} />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Support Modal */}
      {renderSupportModal()}
    </SafeAreaView>
  );
};

export default SupportScreen;