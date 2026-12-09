import { Ionicons } from '@react-native-vector-icons/ionicons';
import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';
import { ComponentProps } from 'react';
import { useAppTheme } from 'src/configs/theme';

/**
 * Bọc icon của @react-native-vector-icons để có màu/size mặc định theo theme.
 * Thêm bộ icon mới: cài package @react-native-vector-icons/<bo-icon> rồi bọc tương tự
 * (font tự load qua autolinking, không cần khai báo trong build.gradle / Info.plist)
 */
export type IoniconProps = ComponentProps<typeof Ionicons>;
export type MaterialCommunityIconProps = ComponentProps<typeof MaterialDesignIcons>;

export const Ionicon = (props: IoniconProps) => {
  const theme = useAppTheme();
  return <Ionicons color={theme.ICON_PRIMARY} size={24} {...props} />;
};

export const MaterialCommunityIcon = (props: MaterialCommunityIconProps) => {
  const theme = useAppTheme();
  return <MaterialDesignIcons color={theme.ICON_PRIMARY} size={24} {...props} />;
};
