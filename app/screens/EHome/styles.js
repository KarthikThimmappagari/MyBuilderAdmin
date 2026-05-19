// styles.js
import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
import { BaseColor } from '@/config';
import { useTheme } from 'react-native-paper';
import auth from '../../reducers/auth';

export default StyleSheet.create({
  paddingSrollView: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  // Top Bar
  topBar: {
    backgroundColor: BaseColor.whiteColor,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: BaseColor.dividerColor,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 3,
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: BaseColor.dividerColor,
    alignItems: 'center',
    justifyContent: 'center',
  },
  crnContainer: {
    alignItems: 'center',
  },
  crnLabel: {
    color: BaseColor.gray,
    marginBottom: 2,
  },
  crnNumber: {
    color: BaseColor.grayDark,
    // fontWeight: '600',
    // marginRight: 25
  },
  referButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BaseColor.dividerColor,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 4,
  },
  referText: {
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: 'red',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },

  // Hero Section
  // styles.js - Updated styles for video card

  heroSection: {
    backgroundColor: BaseColor.whiteColor,
    borderRadius: 20,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginTop: 20,
    borderWidth: 1,
    borderColor: BaseColor.dividerColor,
  },

  videoContainer: {
    position: 'relative',
    // height: 220,
    width: '100%',
    overflow: 'hidden',
  },

  heroVideo: {
    width: '100%',
    height: '100%',
  },

  heroSection: {
    backgroundColor: BaseColor.whiteColor,
    borderRadius: 24,
    marginBottom: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },

  videoContainer: {
    position: 'relative',
    height: 200,
    width: '100%',
    overflow: 'hidden',
  },

  heroVideo: {
    width: '100%',
    height: '100%',
  },

  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // backgroundColor: 'rgba(0,0,0,0.3)',
    padding: 16,
    justifyContent: 'space-between',
  },

  overlayBadgeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  overlayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },

  projectBadge: {
    backgroundColor: BaseColor.primaryBlue,
  },

  statusBadge: {
    backgroundColor: BaseColor.successGreen,
  },

  overlayBadgeText: {
    marginLeft: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  progressContainer: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 12,
    backdropFilter: 'blur(10px)',
  },

  progressBackground: {
    width: '100%',
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: BaseColor.successGreen,
    borderRadius: 3,
  },

  progressText: {
    fontWeight: '600',
    letterSpacing: 0.5,
  },

  heroContent: {
    padding: 20,
    backgroundColor: BaseColor.whiteColor,
  },

  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    flexWrap: 'wrap',
  },

  heroTitle: {
    // color: '#1a365d',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    flex: 1,
    marginRight: 8,
  },

  projectIdChip: {
    backgroundColor: BaseColor.primaryOrange,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    minWidth: 80,
    alignItems: 'center',
  },

  projectIdText: {
    textAlign: 'center',
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 12,
    backgroundColor: BaseColor.grayLight,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: BaseColor.primaryBlue,
  },

  addressIcon: {
    marginTop: 2,
    marginRight: 8,
  },

  addressValue: {
    color: BaseColor.grayDark,
    flex: 1,
    lineHeight: 20,
    fontWeight: '500',
  },

  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },

  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  primaryAction: {
    backgroundColor: BaseColor.primaryBlue,
  },

  secondaryAction: {
    backgroundColor: BaseColor.whiteColor,
    borderWidth: 1,
    borderColor: BaseColor.primaryBlue,
  },

  actionText: {
    marginLeft: 6,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  secondaryActionText: {
    marginLeft: 6,
    fontWeight: '700',
    color: BaseColor.primaryBlue,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  homeCta: {
    marginTop: 12,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 999,
    backgroundColor: BaseColor.primaryBlue,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 6,
  },
  homeCtaText: {
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  projectIdContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: BaseColor.grayLight,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'center',
  },

  projectIdLabel: {
    color: BaseColor.grayDark,
    marginRight: 6,
  },

  projectIdValue: {
    color: BaseColor.primaryBlue,
    // fontWeight: '600',
  },

  addressContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
    paddingHorizontal: 8,
  },

  addressLabel: {
    color: BaseColor.grayDark,
    marginRight: 8,
    minWidth: 60,
    marginTop: 2,
  },

  addressValue: {
    color: BaseColor.gray,
    flex: 1,
    lineHeight: 20,
    // textAlign: 'center',
  },

  // Alternative layout for better alignment
  projectDetailCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: BaseColor.grayLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },

  projectDetailItem: {
    flex: 1,
    alignItems: 'center',
  },

  projectDetailLabel: {
    fontSize: 12,
    color: BaseColor.gray,
    marginBottom: 4,
    textTransform: 'uppercase',
    fontWeight: '600',
  },

  projectDetailValue: {
    fontSize: 14,
    color: BaseColor.grayDark,
    fontWeight: '600',
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: BaseColor.primaryBlue,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: BaseColor.primaryBlue,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  secondaryButton: {
    backgroundColor: BaseColor.primaryBlue,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    fontWeight: '600',
  },

  // Stats Section
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: BaseColor.whiteColor,
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    marginBottom: 4,
  },
  statLabel: {
    textAlign: 'center',
  },

  // Trust Section
  // Updated Styles for Horizontal Scroll
  trustSection: {
    backgroundColor: BaseColor.whiteColor,
    // padding: 14,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    // overflow: 'hidden',
  },
  sectionTitle: {
    marginBottom: 20,
    textAlign: 'left',
    color: '#1a365d',
    // fontSize: 22, 
  },
  horizontalScrollContent: {
    paddingHorizontal: 20,
    marginHorizontal: -20,
    // Adjust based on your layout
    // paddingVertical: 10,
  },
  horizontalCard: {
    width: 280, // Fixed width for horizontal cards
    backgroundColor: BaseColor.whiteColor,
    borderRadius: 16,
    marginRight: 16, // Space between cards
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
    marginBottom: 10
    // borderWidth: 0.4,
  },
  horizontalImageContainer: {
    position: 'relative',
    height: 160,
    width: '100%',
    overflow: 'hidden',
  },
  horizontalCardImage: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  horizontalCardContent: {
    padding: 20,
    alignItems: 'center',
  },
  cardTitle: {
    color: '#1a365d',
    textAlign: 'center',
    marginBottom: 8,
    fontSize: 18,
    fontWeight: '600',
  },
  cardSubtitle: {
    color: BaseColor.gray,
    textAlign: 'center',
    lineHeight: 18,
  },

  // Projects Section
  projectsSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // marginBottom: 16,
    // backgroundColor:BaseColor.whiteColor
  },
  viewAllText: {
    fontWeight: '600',
    // textAlign: 'right'
    marginBottom: 20
  },
  projectsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  projectCard: {
    width: 280,
    backgroundColor: BaseColor.whiteColor,
    borderRadius: 16,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    // overflow: 'hidden',
    marginBottom: 10,
    // top:-10
    // marginTop:-20

  },
  projectImage: {
    width: '100%',
    height: 160,
    borderTopRightRadius: 10,
    borderTopLeftRadius: 10
  },
  projectInfo: {
    padding: 16,
  },
  projectId: {
    marginBottom: 4,
  },
  projectLocation: {
    marginBottom: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  projectStatus: {
    fontWeight: '600',
  },
  progressText: {
    color: BaseColor.gray,
  },
  progressBar: {
    height: 6,
    backgroundColor: BaseColor.grayLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BaseColor.primaryBlue,
    borderRadius: 3,
  },

  // Testimonials Section
  testimonialsSection: {
    marginBottom: 24,
  },
  testimonialsScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  testimonialCard: {
    width: 280,
    backgroundColor: BaseColor.whiteColor,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 10,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 12,
  },
  testimonialText: {
    fontSize: 14,
    color: '#2d3748',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 12,
  },
  testimonialAuthor: {
    color: BaseColor.primary,
    // fontSize: 14,
  },

  // Referral Section
  referralSection: {
    backgroundColor: BaseColor.whiteColor,
    padding: 24,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  sectionSubtitle: {
    marginBottom: 20,
    textAlign: 'center',
    color: BaseColor.gray,
  },
  referralImage: {
    width: '100%',
    height: 220,
    resizeMode: 'contain',
    marginBottom: 20,
  },
  referralTiers: {
    marginBottom: 16,
  },
  tierCard: {
    backgroundColor: BaseColor.grayLight,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: BaseColor.primaryBlue,
    // borderColor:BaseColor.grayMedium,
    borderWidth: 0.4
  },
  tierLabel: {
    marginBottom: 8,
    textAlign: 'center',
  },
  tierAmount: {
    marginBottom: 4,
  },
  tierPercentage: {
    textAlign: 'center',
  },
  disclaimer: {
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
    lineHeight: 16,
  },
  // Add these styles to your styles.js file

  heroVideo: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },

  projectDetail: {
    marginBottom: 4,
    lineHeight: 18,
  },

  testimonialDetail: {
    marginTop: 4,
    textAlign: 'center',
  },

  // Ensure proper text alignment in cards
  horizontalCardContent: {
    padding: 12,
    alignItems: 'center',
  },

  projectInfo: {
    padding: 12,
  },

  tierCard: {
    alignItems: 'center',
    padding: 12,
    margin: 8,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    minWidth: 120,
  },
});
