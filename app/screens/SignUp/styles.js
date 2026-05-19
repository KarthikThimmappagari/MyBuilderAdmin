// styles.js
import { StyleSheet, Dimensions } from 'react-native';
import { BaseColor } from '@/config';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default StyleSheet.create({
  contain: {
    alignItems: 'center',
    padding: 20,
    width: '100%',
    flexGrow: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  textInput: {
    height: 56,
    backgroundColor: BaseColor.fieldColor,
    borderRadius: 12,
    marginTop: 16,
    paddingHorizontal: 16,
    width: '100%',
    fontSize: 16,
    borderWidth: 1,
    borderColor: BaseColor.fieldColor,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    paddingHorizontal: 40,
    backgroundColor: 'transparent',
  },
  logo: {
    width: screenWidth * 0.7, // 70% of screen width
    height: 80,
    maxWidth: 300,
    minHeight: 60,
  },
  buttonContainer: {
    width: '100%',
    marginTop: 24,
    marginBottom: 20,
  },
  button: {
    borderRadius: 12,
    height: 56,
  },
});

// Alternative style if you want the logo to be smaller and at the top
export const AlternativeStyles = StyleSheet.create({
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginTop: 10,
  },
  logo: {
    width: screenWidth * 0.5, // 50% of screen width
    height: 50,
    maxWidth: 200,
  },
});