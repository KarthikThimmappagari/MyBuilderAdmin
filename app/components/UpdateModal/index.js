import React from 'react';
import { View, StyleSheet } from 'react-native';
import Modal from 'react-native-modal';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/config';
import Text from '@/components/Text';
import Button from '@/components/Button';
import Icon from '@/components/Icon';
import PropTypes from 'prop-types';

const UpdateModal = ({ isVisible, currentVersion, latestVersion, onUpdate, onCancel }) => {
  const { colors } = useTheme();
  // const { t } = useTranslation(); // Uncomment if you add translations

  return (
    <Modal isVisible={isVisible} style={styles.modal}>
      <View style={[styles.content, { backgroundColor: colors.card }]}>
        <View style={styles.iconContainer}>
          <Icon name="arrow-up" size={40} color={colors.primary} />
        </View>

        <Text title2 bold style={[styles.title, { color: colors.text }]}>
          Update Available
        </Text>

        <Text body1 style={[styles.message, { color: colors.text }]}>
          A new version ({latestVersion}) is available. You are currently using version {currentVersion}.
          Please update to the latest version for the best experience.
        </Text>

        <Button full onPress={onUpdate} style={styles.button}>
          Update Now
        </Button>

        {onCancel && (
          <Button full outline onPress={onCancel} style={styles.buttonSecondary}>
            Later
          </Button>
        )}
      </View>
    </Modal>
  );
};

UpdateModal.propTypes = {
  isVisible: PropTypes.bool,
  currentVersion: PropTypes.string,
  latestVersion: PropTypes.string,
  onUpdate: PropTypes.func,
  onCancel: PropTypes.func,
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'center',
    margin: 20,
  },
  content: {
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    paddingVertical: 30,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(0,0,0,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    marginBottom: 25,
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 22,
  },
  button: {
    marginBottom: 10,
    width: '100%',
  },
  buttonSecondary: {
    width: '100%',
    borderWidth: 0,
  },
});

export default UpdateModal;
