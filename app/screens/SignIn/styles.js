// styles.js
import { StyleSheet, Dimensions } from 'react-native';
import { BaseColor } from '@/config';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default StyleSheet.create({
  scrollContent: {
    // flexGrow: 1,
    justifyContent: 'center',
  },
  textInput: {
    height: 56,
    backgroundColor: BaseColor.fieldColor,
    borderRadius: 12,
    paddingHorizontal: 16,
    width: '100%',
    fontSize: 16,
    borderWidth: 1,
    borderColor: BaseColor.fieldColor,
  },
  contain: {
    padding: 24,
    paddingTop: 0,
    flex: 1,
    justifyContent: 'center',
  },
  contentActionBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    paddingHorizontal: 8,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    flex: 1
  },
  logo: {
    width: screenWidth * 0.7,
    // height: 80,
    // maxWidth: 300,
    minHeight: 60,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 24,
  },
  button: {
    borderRadius: 12,
    height: 56,
  },
  // Additional styles for better responsiveness
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
});

// Alternative compact style for smaller screens
export const CompactStyles = StyleSheet.create({
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  logo: {
    width: screenWidth * 0.6,
    height: 60,
  },
  contain: {
    padding: 20,
    paddingTop: 0,
  },
  textInput: {
    height: 50,
    borderRadius: 10,
    marginTop: 12,
  },
});