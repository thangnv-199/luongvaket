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
  // Đồng bộ với src/configs/theme.dark.ts
  dark: {
    '--primary': '61 147 235', // PRIMARY #3D93EB
    '--primary-foreground': '255 255 255',
    '--card': '26 32 39', // BACKGROUND_SECONDARY
    '--secondary': '26 32 39', // BACKGROUND_SECONDARY #1A2027
    '--secondary-foreground': '236 239 241',
    '--background': '15 20 25', // BACKGROUND_PRIMARY #0F1419
    '--popover': '26 32 39',
    '--popover-foreground': '236 239 241',
    '--muted': '26 32 39',
    '--muted-foreground': '167 176 184', // TEXT_SECONDARY #A7B0B8
    '--destructive': '255 69 58', // ERROR #FF453A
    '--foreground': '236 239 241', // TEXT_PRIMARY #ECEFF1
    '--border': '42 48 56', // BORDER_PRIMARY #2A3038
    '--input': '61 69 77', // BORDER_SECONDARY #3D454D
    '--ring': '61 147 235',
    '--accent': '31 37 43',
    '--accent-foreground': '236 239 241',
    '--bluegray-1': '220 230 240', // BLUEGRAY_1 #DCE6F0
    '--bluegray-2': '138 154 169', // BLUEGRAY_2 #8A9AA9
    '--bluegray-3': '111 129 147', // BLUEGRAY_3 #6F8193
    '--light-blue': '22 40 59', // LIGHT_BLUE #16283B
    '--liner': '44 58 72', // LINER #2C3A48
    '--light-gray': '31 37 43', // LIGHT_GRAY #1F252B
    '--orange': '255 154 64', // ORANGE #FF9A40
    '--success-green': '91 201 94', // SUCCESS_GREEN #5BC95E
  },
};

// Config for nativewind vars() - used by provider
export const config = {
  light: vars(colors.light),
  dark: vars(colors.dark),
};
