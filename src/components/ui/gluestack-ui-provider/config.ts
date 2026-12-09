import { vars } from 'nativewind';

// Raw color values - update these and they sync everywhere
export const colors = {
  // Đồng bộ với src/configs/theme.light.ts (màu dùng cho styled-components / useAppTheme)
  light: {
    '--primary': '33 124 217', // PRIMARY #217CD9
    '--primary-foreground': '255 255 255',
    '--card': '255 255 255',
    '--secondary': '242 242 242', // BACKGROUND_SECONDARY
    '--secondary-foreground': '32 36 38',
    '--background': '255 255 255', // BACKGROUND_PRIMARY
    '--popover': '255 255 255',
    '--popover-foreground': '32 36 38',
    '--muted': '242 242 242',
    '--muted-foreground': '99 103 103', // TEXT_SECONDARY
    '--destructive': '230 50 50', // ERROR
    '--foreground': '32 36 38', // TEXT_PRIMARY
    '--border': '231 231 231', // BORDER_PRIMARY
    '--input': '188 190 190', // BORDER_SECONDARY
    '--ring': '33 124 217',
    '--accent': '242 242 242',
    '--accent-foreground': '52 52 52',
    // Màu theo Figma (đồng bộ theme.light.ts)
    '--bluegray-1': '15 46 77', // BLUEGRAY_1 #0F2E4D
    '--bluegray-2': '122 138 153', // BLUEGRAY_2 #7A8A99
    '--bluegray-3': '143 161 178', // BLUEGRAY_3 #8FA1B2
    '--light-blue': '229 242 255', // LIGHT_BLUE #E5F2FF
    '--liner': '207 218 229', // LINER #CFDAE5
    '--light-gray': '245 245 245', // LIGHT_GRAY #F5F5F5
    '--orange': '255 140 38', // ORANGE #FF8C26
    '--success-green': '70 182 73', // SUCCESS_GREEN #46B649
  },
  dark: {
    '--primary-foreground': '23 23 23',
    '--primary': '255 245 245',
    '--card': '23 23 23',
    '--secondary': '38 38 38',
    '--secondary-foreground': '250 250 250',
    '--background': '10 10 10',
    '--popover': '23 23 23',
    '--popover-foreground': '250 250 250',
    '--muted': '38 38 38',
    '--muted-foreground': '161 161 161',
    '--destructive': '255 100 103',
    '--foreground': '250 250 250',
    '--border': '46 46 46',
    '--input': '46 46 46',
    '--accent': '38 38 38',
    '--accent-foreground': '250 250 250',
    '--ring': '115 115 115',
    '--bluegray-1': '15 46 77',
    '--bluegray-2': '122 138 153',
    '--bluegray-3': '143 161 178',
    '--light-blue': '229 242 255',
    '--liner': '207 218 229',
    '--light-gray': '245 245 245',
    '--orange': '255 140 38',
    '--success-green': '70 182 73',
  },
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
