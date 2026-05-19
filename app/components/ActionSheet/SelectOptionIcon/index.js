import React from "react";
import { View, TouchableOpacity } from "react-native";
import Modal from "react-native-modal";
import Text from "@/components/Text";
import Icon from "@/components/Icon";
import { BaseColor } from "@/config";
import styles from "./styles";

const ConnectWithUsModal = ({ visible, onClose }) => {
  return (
    <Modal
      isVisible={visible}
      backdropOpacity={0} // transparent background
      animationIn="slideInUp"
      animationOut="slideOutDown"
      style={styles.bottomModalTransparent}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      useNativeDriver
    >
      <View style={styles.connectModalContainer}>
        {/* Header */}
        <View style={styles.connectHeader}>
          <Text title3 bold>Connect with Us</Text>
          <TouchableOpacity onPress={onClose}>
            <Icon name="times" size={22} color={BaseColor.grayDark} />
          </TouchableOpacity>
        </View>

        {/* Options */}
        <View style={styles.connectOptions}>
          <TouchableOpacity style={styles.connectOptionBox}>
            <Icon name="phone" size={26} color={BaseColor.grayDark} />
            <Text body1 style={styles.optionLabel}>Call us</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.connectOptionBox}>
            <Icon name="comment-alt" size={26} color={BaseColor.grayDark} />
            <Text body1 style={styles.optionLabel}>Tickets</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.connectOptionBox}>
            <Icon name="users" size={26} color={BaseColor.grayDark} />
            <Text body1 style={styles.optionLabel}>Team</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ConnectWithUsModal;
