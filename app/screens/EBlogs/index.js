import React, { useRef } from 'react';
import {
  View,
  Animated,
  SafeAreaView,
  TouchableOpacity,
  ImageBackground,
  Linking,
  StyleSheet,
  Dimensions,
} from 'react-native';
import RenderHtml from 'react-native-render-html';
import { Icon, Header } from '@/components';
import Text from '@/components/Text';
import { useTheme, BaseColor } from '@/config';

const { width, height } = Dimensions.get('window');
const HEADER_HEIGHT = 250;

const SingleBlogScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { blog } = route.params;
  const scrollY = useRef(new Animated.Value(0)).current;

  const source = { html: blog.description };

  const handleLinkPress = (event, href) => Linking.openURL(href);

  const tagsStyles = {
    p: { fontSize: 16, lineHeight: 26, color: colors.text, marginBottom: 12 },
    h2: { fontSize: 20, fontWeight: '700', color: colors.text, marginVertical: 10 },
    h3: { fontSize: 18, fontWeight: '600', color: colors.text, marginVertical: 8 },
    li: { fontSize: 16, lineHeight: 24, color: colors.text, marginBottom: 6 },
    strong: { fontWeight: '600', color: colors.text },
    a: { color: colors.primary, textDecorationLine: 'underline' },
  };

  const headerTranslate = scrollY.interpolate({
    inputRange: [-HEADER_HEIGHT, 0, HEADER_HEIGHT],
    outputRange: [HEADER_HEIGHT / 3, 0, -HEADER_HEIGHT / 3],
  });

  const imageScale = scrollY.interpolate({
    inputRange: [-100, 0],
    outputRange: [1.3, 1],
    extrapolate: 'clamp',
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <Header
        title="Blogs"
        renderLeft={() => (
          <Icon name="angle-left" size={22} color={colors.text} enableRTL={true} />
        )}
        onPressLeft={() => navigation.goBack()}
      />

      {/* ANIMATED SCROLL */}
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        contentContainerStyle={{ paddingBottom: 80 }}
      >
        {/* HEADER IMAGE */}

        <View style={{ height: HEADER_HEIGHT, overflow: 'hidden' }}>

          <Animated.Image
            source={{ uri: `https://buildncraft.in/uploads_blog/${blog.image}` }}
            style={[
              styles.headerImage,
              {
                transform: [{ translateY: headerTranslate }, { scale: imageScale }],
              },
            ]}
            resizeMode="cover"
          />
          <View style={styles.overlay} />
        </View>

        {/* CONTENT */}
        <View style={[styles.contentContainer, { backgroundColor: colors.card }]}>
          <Text style={[styles.blogTitle, { color: colors.text }]}>{blog.title}</Text>

          <View style={styles.metaContainer}>
            <Icon name="user" size={14} color={colors.textSecondary} solid />
            <Text style={[styles.authorText, { color: colors.textSecondary }]}>
              {blog.author}
            </Text>
          </View>

          <RenderHtml
            contentWidth={width - 40}
            source={source}
            tagsStyles={tagsStyles}
            onLinkPress={handleLinkPress}
          />

          <View style={[styles.ctaContainer, { backgroundColor: colors.primary + '10' }]}>
            <Text style={[styles.ctaTitle, { color: colors.text }]}>
              Ready to Build Smart?
            </Text>
            <Text style={[styles.ctaText, { color: colors.textSecondary }]}>
              Get expert guidance for your construction project
            </Text>
            <TouchableOpacity
              style={[styles.ctaButton, { backgroundColor: colors.primary }]}
              onPress={() => Linking.openURL('https://www.buildncraft.in')}
            >
              <Text style={[styles.ctaButtonText, { color: colors.textInverse }]}>
                Visit Build N Craft
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Animated.ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerImage: {
    width: '100%',
    height: HEADER_HEIGHT,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  contentContainer: {
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: -2 },
  },
  blogTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
    marginBottom: 12,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorText: { fontSize: 14, marginLeft: 6 },
  ctaContainer: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 20,
  },
  ctaTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  ctaText: { fontSize: 14, marginBottom: 16, textAlign: 'center', lineHeight: 20 },
  ctaButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  ctaButtonText: { fontSize: 16, fontWeight: '600' },
});

export default SingleBlogScreen;
