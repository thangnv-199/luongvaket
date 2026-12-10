import { vars } from 'nativewind';

// Raw color values - update these and they sync everywhere
export const colors = {
  // Đồng bộ với src/configs/theme.light.ts (màu dùng cho styled-components / useAppTheme)
  light: {
    '--primary': '184 125 0', // PRIMARY #B87D00
    '--primary-foreground': '32 36 38', // PRIMARY_FOREGROUND #202426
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
    '--ring': '184 125 0',
    '--accent': '242 242 242',
    '--accent-foreground': '52 52 52',
    // Nhóm trung tính xám ấm (đồng bộ theme.light.ts)
    '--gray-1': '43 42 39', // GRAY_1 #2B2A27
    '--gray-2': '125 122 115', // GRAY_2 #7D7A73
    '--gray-3': '168 165 158', // GRAY_3 #A8A59E
    '--primary-soft': '255 244 214', // PRIMARY_SOFT #FFF4D6
    '--liner': '230 225 214', // LINER #E6E1D6
    '--light-gray': '245 245 245', // LIGHT_GRAY #F5F5F5
    '--orange': '200 70 15', // ORANGE #C8460F
    '--success-green': '70 182 73', // SUCCESS_GREEN #46B649
  },
  // Đồng bộ với src/configs/theme.dark.ts
  dark: {
    '--primary': '245 180 0', // PRIMARY #F5B400
    '--primary-foreground': '20 19 17', // PRIMARY_FOREGROUND #141311
    '--card': '31 29 26', // BACKGROUND_SECONDARY
    '--secondary': '31 29 26', // BACKGROUND_SECONDARY #1F1D1A
    '--secondary-foreground': '238 236 232',
    '--background': '20 19 17', // BACKGROUND_PRIMARY #141311
    '--popover': '31 29 26',
    '--popover-foreground': '238 236 232',
    '--muted': '31 29 26',
    '--muted-foreground': '179 174 166', // TEXT_SECONDARY #B3AEA6
    '--destructive': '255 69 58', // ERROR #FF453A
    '--foreground': '238 236 232', // TEXT_PRIMARY #EEECE8
    '--border': '46 43 39', // BORDER_PRIMARY #2E2B27
    '--input': '69 65 59', // BORDER_SECONDARY #45413B
    '--ring': '245 180 0',
    '--accent': '34 32 28',
    '--accent-foreground': '238 236 232',
    '--gray-1': '237 234 228', // GRAY_1 #EDEAE4
    '--gray-2': '153 149 141', // GRAY_2 #99958D
    '--gray-3': '119 115 108', // GRAY_3 #77736C
    '--primary-soft': '46 38 16', // PRIMARY_SOFT #2E2610
    '--liner': '58 54 48', // LINER #3A3630
    '--light-gray': '34 32 28', // LIGHT_GRAY #22201C
    '--orange': '255 122 69', // ORANGE #FF7A45
    '--success-green': '91 201 94', // SUCCESS_GREEN #5BC95E
  },
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
