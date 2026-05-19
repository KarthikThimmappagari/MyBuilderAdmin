import { useSelector } from 'react-redux';
import { useColorScheme } from 'react-native';

/**
 * Define Const color use for whole application
 * Based on buildncraft.in website colors
 */
export const BaseColor = {
  // Primary colors from website
  primaryBlue: '#ad262c',       // Dark blue from header
  primaryOrange: '#EA580C',     // Orange from buttons and accents
  primaryDark: '#0F172A',       // Very dark blue/navy
  primaryLight: '#3B82F6',      // Light blue
  Blue: '#1E3A8A',

  // Neutral colors
  whiteColor: '#FFFFFF',
  grayLight: '#F8FAFC',         // Light background
  grayMedium: '#64748B',        // Medium gray
  grayDark: '#334155',          // Dark gray
  dividerColor: '#E2E8F0',

  // Accent colors
  accentBlue: '#2563EB',        // Bright blue
  accentOrange: '#F97316',      // Bright orange
  successGreen: '#10B981',      // Success green
  warningYellow: '#F59E0B',     // Warning yellow
  errorRed: '#EF4444',          // Error red

  // Website specific colors
  websiteBlue: '#1E40AF',       // Blue from website elements
  websiteOrange: '#DC2626',     // Orange-red from website
  textDark: '#1E293B',          // Dark text
  textLight: '#475569',         // Light text
};

/**
 * Define Const list theme use for whole application
 * Based on buildncraft.in design
 */
export const ThemeSupport = [
  {
    theme: 'buildncraft',
    light: {
      dark: false,
      colors: {
        // Primary colors
        primary: BaseColor.primaryBlue,
        primaryDark: BaseColor.primaryDark,
        primaryLight: BaseColor.primaryLight,

        // Accent colors
        accent: BaseColor.primaryOrange,
        accentDark: BaseColor.websiteOrange,
        accentLight: '#FDBA74',

        // Background colors
        background: BaseColor.grayLight,
        card: BaseColor.whiteColor,
        surface: BaseColor.whiteColor,

        // Text colors
        text: BaseColor.textDark,
        textSecondary: BaseColor.textLight,
        textInverse: BaseColor.whiteColor,

        // Status colors
        success: BaseColor.successGreen,
        warning: BaseColor.warningYellow,
        error: BaseColor.errorRed,
        info: BaseColor.primaryLight,

        // Border and divider
        border: BaseColor.dividerColor,
        divider: BaseColor.dividerColor,
        outline: '#CBD5E1',

        // Additional UI colors
        notification: BaseColor.primaryOrange,
        onSurface: BaseColor.textDark,
        disabled: '#94A3B8',
        placeholder: '#64748B',
        backdrop: 'rgba(15, 23, 42, 0.5)',
      },
    },
    dark: {
      dark: true,
      colors: {
        // Primary colors
        primary: BaseColor.primaryLight,
        primaryDark: BaseColor.primaryBlue,
        primaryLight: '#60A5FA',

        // Accent colors
        accent: BaseColor.accentOrange,
        accentDark: BaseColor.primaryOrange,
        accentLight: '#FB923C',

        // Background colors
        background: BaseColor.primaryDark,
        card: '#1E293B',
        surface: '#334155',

        // Text colors
        text: BaseColor.whiteColor,
        textSecondary: '#CBD5E1',
        textInverse: BaseColor.textDark,

        // Status colors
        success: '#34D399',
        warning: '#FBBF24',
        error: '#F87171',
        info: '#60A5FA',

        // Border and divider
        border: '#475569',
        divider: '#475569',
        outline: '#64748B',

        // Additional UI colors
        notification: BaseColor.accentOrange,
        onSurface: BaseColor.whiteColor,
        disabled: '#475569',
        placeholder: '#94A3B8',
        backdrop: 'rgba(0, 0, 0, 0.7)',
      },
    },
  },
  {
    theme: 'blue',
    light: {
      dark: false,
      colors: {
        primary: '#2563EB',
        primaryDark: '#1D4ED8',
        primaryLight: '#3B82F6',
        accent: '#EA580C',
        background: '#F8FAFC',
        card: '#FFFFFF',
        text: '#1E293B',
        border: '#E2E8F0',
        success: '#10B981',
        warning: '#F59E0B',
        error: '#EF4444',
      },
    },
    dark: {
      dark: true,
      colors: {
        primary: '#3B82F6',
        primaryDark: '#2563EB',
        primaryLight: '#60A5FA',
        accent: '#F97316',
        background: '#0F172A',
        card: '#1E293B',
        text: '#F1F5F9',
        border: '#334155',
        success: '#34D399',
        warning: '#FBBF24',
        error: '#F87171',
      },
    },
  },
  {
    theme: 'orange',
    light: {
      dark: false,
      colors: {
        primary: '#EA580C',
        primaryDark: '#C2410C',
        primaryLight: '#FDBA74',
        accent: '#2563EB',
        background: '#FFF7ED',
        card: '#FFFFFF',
        text: '#431407',
        border: '#FDBA74',
        success: '#10B981',
        warning: '#D97706',
        error: '#DC2626',
      },
    },
    dark: {
      dark: true,
      colors: {
        primary: '#F97316',
        primaryDark: '#EA580C',
        primaryLight: '#FDBA74',
        accent: '#60A5FA',
        background: '#431407',
        card: '#7C2D12',
        text: '#FDBA74',
        border: '#EA580C',
        success: '#34D399',
        warning: '#F59E0B',
        error: '#F87171',
      },
    },
  }
];

/**
 * Define default theme use for whole application
 */
export const DefaultTheme = {
  theme: 'buildncraft',
  light: ThemeSupport[0].light,
  dark: ThemeSupport[0].dark,
};

/**
 * Define list font use for whole application
 * Based on modern, professional fonts for construction theme
 */
export const FontSupport = [
  'Raleway',
  'Roboto',
  'Open Sans',
  'Montserrat',
];

/**
 * Define font default use for whole application
 */
export const DefaultFont = 'Raleway';

/**
 * Export theme and colors for application
 * @returns theme,colors
 */
export const useTheme = () => {
  const isDarkMode = useColorScheme() === 'dark';
  const forceDark = useSelector((state) => state.application.force_dark);
  const themeStorage = useSelector((state) => state.application.theme);
  const listTheme = ThemeSupport.filter((item) => item.theme === themeStorage);
  const theme = listTheme.length > 0 ? listTheme[0] : DefaultTheme;

  if (forceDark) {
    return {
      theme: theme.dark,
      colors: theme.dark.colors,
      baseColors: BaseColor
    };
  }
  if (forceDark === false) {
    return {
      theme: theme.light,
      colors: theme.light.colors,
      baseColors: BaseColor
    };
  }
  return isDarkMode
    ? {
      theme: theme.dark,
      colors: theme.dark.colors,
      baseColors: BaseColor
    }
    : {
      theme: theme.light,
      colors: theme.light.colors,
      baseColors: BaseColor
    };
};

/**
 * Export font for application
 * @returns font
 */
export const useFont = () => {
  const font = useSelector((state) => state.application.font);
  return font ?? DefaultFont;
};

/**
 * Additional theme utilities for buildncraft
 */
export const ThemeUtils = {
  // Shadow styles based on theme
  getShadow: (colors) => ({
    shadowColor: colors.border,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  }),

  // Card styles
  getCardStyle: (colors) => ({
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    ...ThemeUtils.getShadow(colors),
  }),

  // Button variants
  getButtonStyle: (colors, variant = 'primary') => {
    const variants = {
      primary: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
      },
      accent: {
        backgroundColor: colors.accent,
        borderColor: colors.accent,
      },
      outline: {
        backgroundColor: 'transparent',
        borderColor: colors.primary,
        borderWidth: 1,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderColor: 'transparent',
      },
    };

    return {
      ...variants[variant],
      borderRadius: 8,
      paddingVertical: 12,
      paddingHorizontal: 24,
    };
  },

  // Text variants
  getTextStyle: (colors, variant = 'body') => {
    const variants = {
      heading: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.text,
        lineHeight: 32,
      },
      subheading: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.text,
        lineHeight: 24,
      },
      body: {
        fontSize: 16,
        fontWeight: '400',
        color: colors.text,
        lineHeight: 22,
      },
      caption: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.textSecondary,
        lineHeight: 20,
      },
      button: {
        fontSize: 16,
        fontWeight: '600',
        color: colors.textInverse,
        textAlign: 'center',
      },
    };

    return variants[variant];
  },
};

/**
 * Gradient colors for buildncraft theme
 */
export const GradientColors = {
  light: {
    primary: [BaseColor.primaryBlue, BaseColor.primaryLight],
    accent: [BaseColor.primaryOrange, BaseColor.accentOrange],
    success: [BaseColor.successGreen, '#34D399'],
    warning: [BaseColor.warningYellow, '#FBBF24'],
  },
  dark: {
    primary: [BaseColor.primaryDark, BaseColor.primaryBlue],
    accent: [BaseColor.websiteOrange, BaseColor.accentOrange],
    success: ['#059669', '#34D399'],
    warning: ['#D97706', '#FBBF24'],
  },
};