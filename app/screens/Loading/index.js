import { ActivityIndicator, View } from 'react-native';
import { Image, Text } from '@/components';
import { Images, useTheme } from '@/config';
import styles from './styles';
import { Videos } from '../../config/videos';
import Video from 'react-native-video';
import { useRef } from 'react';
const Loading = () => {
  const { colors } = useTheme();
  const videoRef = useRef(null);
  return (
    <View style={styles.container}>
      <View style={{ alignItems: 'center' }}>
        {/* <Video ref={videoRef} source={Videos.iconLoader} style={{ height: 100, width: 100 }} repeat={true} resizeMode="contain" muted={true} /> */}
        {/* <Image source={Images.logo} style={styles.logo} resizeMode="contain" /> */}

        {/* <Text title1 style={{ marginTop: 10 }}>
          React Native UI KIT
        </Text> */}
      </View>
      {/* <ActivityIndicator
        size="large"
        color={colors.text}
        style={{
          position: 'absolute',
          top: 260,
          left: 0,
          right: 0,
          bottom: 0,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      /> */}
    </View>
  );
};

export default Loading;
