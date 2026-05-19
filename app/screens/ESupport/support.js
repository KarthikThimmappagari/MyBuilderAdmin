// SupportWrapper.js
import React, { useState } from "react";
import { View } from "react-native";
// import ConnectWithUsModal from "@/screens/ESupport"; // your modal component
// import ConnectWithUsModal from "../../components/ActionSheet/SelectOptionIcon";
import ConnectWithUsModal from "../../components/ActionSheet/SelectOptionIcon";
const SupportWrapper = () => {
  const [visible, setVisible] = useState(true); // show immediately when opened

  return (
    <View style={{ flex: 1 }}>
      <ConnectWithUsModal
        visible={visible}
        onClose={() => setVisible(false)} // close popup
      />
    </View>
  );
};

export default SupportWrapper;
