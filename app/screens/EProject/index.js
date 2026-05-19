import React, { useState, useRef, useEffect, } from "react";
import {
  View,
  Image,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  Animated,
  FlatList,
} from "react-native";
import { Icon, Text, Header } from "@/components";
import { BaseColor, useTheme } from "@/config";
import { BlurView } from '@react-native-community/blur';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const ProjectDetails = ({ route, navigation }) => {
  const { project } = route.params;
  const { colors } = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showOverlay, setShowOverlay] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);
  useEffect(() => {
    console.log("project", project);


  }, [])
  console.log("project", project);


  // Handle scroll to update current index
  const onScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
    { useNativeDriver: false }
  );

  const onMomentumScrollEnd = (event) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / screenWidth);
    setCurrentIndex(index);
  };

  // Open image in full screen overlay
  const openImageOverlay = (index) => {
    setSelectedImageIndex(index);
    setShowOverlay(true);
  };

  // Close image overlay
  const closeImageOverlay = () => {
    setShowOverlay(false);
  };

  // Navigate to next/previous image in overlay
  const navigateImage = (direction) => {
    const newIndex = direction === 'next'
      ? (selectedImageIndex + 1) % project.images.length
      : (selectedImageIndex - 1 + project.images.length) % project.images.length;

    setSelectedImageIndex(newIndex);
    flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
  };

  // Render main image carousel item
  const renderCarouselItem = ({ item, index }) => (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => openImageOverlay(index)}
      style={styles.carouselItem}
    >
      <Image
        source={{ uri: `https://buildncraft.in/${item}` }}
        style={styles.carouselImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );

  // Render overlay image item
  const renderOverlayImage = ({ item }) => (
    <View style={styles.overlayImageContainer}>
      <Image
        source={{ uri: `https://buildncraft.in/${item}` }}
        style={styles.overlayImage}
        resizeMode="contain"
      />
    </View>
  );

  // Render pagination dots
  const renderPagination = () => {
    if (project.images.length <= 1) return null;

    return (
      <View style={styles.paginationContainer}>
        {project.images.map((_, index) => {
          const inputRange = [
            (index - 1) * screenWidth,
            index * screenWidth,
            (index + 1) * screenWidth,
          ];

          const dotWidth = scrollX.interpolate({
            inputRange,
            outputRange: [8, 20, 8],
            extrapolate: 'clamp',
          });

          const dotOpacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.3, 1, 0.3],
            extrapolate: 'clamp',
          });

          return (
            <Animated.View
              key={index}
              style={[
                styles.paginationDot,
                {
                  width: dotWidth,
                  opacity: dotOpacity,
                  backgroundColor: colors.primary,
                },
              ]}
            />
          );
        })}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Header
        title="Project Details"
        renderLeft={() => {
          return <Icon name="angle-left" size={20} color={colors.text} enableRTL={true} />;
        }}
        onPressLeft={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Project ID + Status */}
        <View style={styles.projectHeader}>
          <View>
            <Text body1 bold style={[styles.projectName, { color: colors.text }]}>
              {project.name}
            </Text>
            <Text body2 style={[styles.projectLocation, { color: colors.textSecondary }]}>
              {project.location}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.statusText, { color: colors.primary }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Image Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            data={project.images}
            renderItem={renderCarouselItem}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            onMomentumScrollEnd={onMomentumScrollEnd}
            scrollEventThrottle={16}
          />

          {/* Pagination Dots */}
          {renderPagination()}

          {/* Image Counter */}
          <View style={styles.imageCounter}>
            <Text caption2 whiteColor>
              {currentIndex + 1} / {project.images.length}
            </Text>
          </View>
        </View>

        {/* Project Details */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text body2 bold style={[styles.sectionTitle, { color: colors.text }]}>
            Project Details
          </Text>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: colors.primary + '20' }]}>
              <Icon name="ruler-combined" size={18} color={colors.primary} />
            </View>
            <Text body2 bold style={[styles.detailLabel, { color: colors.text }]}>
              Size
            </Text>
            <Text body2 style={[styles.detailValue, { color: colors.text }]}>
              {project.size}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: colors.primary + '20' }]}>
              <Icon name="home" size={18} color={colors.primary} />
            </View>
            <Text body2 bold style={[styles.detailLabel, { color: colors.text }]}>
              Type
            </Text>
            <Text body2 style={[styles.detailValue, { color: colors.text }]}>
              {project.description}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: colors.primary + '20' }]}>
              <Icon name="calendar" size={18} color={colors.primary} />
            </View>
            <Text body2 bold style={[styles.detailLabel, { color: colors.text }]}>
              Completed
            </Text>
            <Text body2 style={[styles.detailValue, { color: colors.text }]}>
              {new Date(project.created_at).toLocaleDateString()}
            </Text>
          </View> */}
        </View>

        {/* Description Section */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text body2 bold style={[styles.sectionTitle, { color: colors.text }]}>
            About This Project
          </Text>
          <Text style={[styles.sectionText, { color: colors.textSecondary }]}>
            This {project.description.toLowerCase()} located in {project.location} showcases
            our commitment to quality construction and attention to detail. The project
            features modern architectural elements while maintaining functional design
            principles for comfortable living.
          </Text>
        </View>

        {/* Gallery Thumbnails */}
        <View style={[styles.section, { backgroundColor: colors.card }]}>
          <Text body2 bold style={[styles.sectionTitle, { color: colors.text }]}>
            Gallery ({project.images.length})
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsContainer}
          >
            {project.images.map((image, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.thumbnail,
                  currentIndex === index && { borderColor: colors.primary }
                ]}
                onPress={() => {
                  flatListRef?.current?.scrollToIndex({ index, animated: true });
                  setCurrentIndex(index);
                }}
              >
                <Image
                  source={{ uri: `https://buildncraft.in/${image}` }}
                  style={styles.thumbnailImage}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* Full Screen Image Overlay */}
      {showOverlay && (
        <View style={styles.overlayContainer}>
          <BlurView
            style={styles.absolute}
            blurType="dark"
            blurAmount={10}
            reducedTransparencyFallbackColor="black"
          />

          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeButton}
            onPress={closeImageOverlay}
          >
            <Icon name="times" size={24} color={BaseColor.whiteColor} />
          </TouchableOpacity>

          {/* Navigation Arrows */}
          {project.images.length > 1 && (
            <>
              <TouchableOpacity
                style={[styles.navButton, styles.prevButton]}
                onPress={() => navigateImage('prev')}
              >
                <Icon name="chevron-left" size={24} color={BaseColor.whiteColor} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.navButton, styles.nextButton]}
                onPress={() => navigateImage('next')}
              >
                <Icon name="chevron-right" size={24} color={BaseColor.whiteColor} />
              </TouchableOpacity>
            </>
          )}

          {/* Image Counter */}
          <View style={styles.overlayCounter}>
            <Text body1 whiteColor>
              {selectedImageIndex + 1} / {project.images.length}
            </Text>
          </View>

          {/* Image Carousel in Overlay */}
          <FlatList
            ref={flatListRef}
            data={project.images}
            renderItem={renderOverlayImage}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={selectedImageIndex}
            onMomentumScrollEnd={(event) => {
              const contentOffsetX = event.nativeEvent.contentOffset.x;
              const index = Math.round(contentOffsetX / screenWidth);
              setSelectedImageIndex(index);
            }}
            scrollEventThrottle={16}
            style={styles.overlayFlatList}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  projectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
  },
  projectName: {
    fontSize: 16,
  },
  projectLocation: {
    fontSize: 14,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
  },
  carouselContainer: {
    height: 300,
    marginBottom: 16,
    position: 'relative',
  },
  carouselItem: {
    width: screenWidth,
    height: 300,
  },
  carouselImage: {
    width: '100%',
    height: '100%',
  },
  paginationContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
  },
  paginationDot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  imageCounter: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  sectionText: {
    lineHeight: 20,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
  },
  detailIcon: {
    padding: 8,
    borderRadius: 8,
    marginRight: 12,
  },
  detailLabel: {
    flex: 1,
  },
  detailValue: {
    fontWeight: "600",
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  thumbnailsContainer: {
    paddingVertical: 8,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  // Overlay Styles
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 20,
  },
  navButton: {
    position: 'absolute',
    top: '50%',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
    borderRadius: 25,
    zIndex: 10,
  },
  prevButton: {
    left: 20,
  },
  nextButton: {
    right: 20,
  },
  overlayCounter: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  overlayFlatList: {
    width: screenWidth,
    height: screenHeight,
  },
  overlayImageContainer: {
    width: screenWidth,
    height: screenHeight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayImage: {
    width: screenWidth,
    height: screenWidth * 0.75,
  },
});

export default ProjectDetails;