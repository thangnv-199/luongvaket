import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TabProfileIcon from 'src/assets/svgs/tab-profile.svg';
import { Ionicon, MaterialCommunityIcon } from 'src/components/Icons';
import { FONT_FAMILY, FONT_WEIGHT } from 'src/configs/fonts';
import { useAppTheme } from 'src/configs/theme';
import { SCREENS_NAME } from 'src/constants';

interface IRenderIconParams {
  focused: boolean;
  /** Màu chính: PRIMARY khi chọn, BLUEGRAY_2 khi không chọn */
  color: string;
  /** Màu nhấn (nút tay cầm): SUCCESS_GREEN khi chọn, BLUEGRAY_2 khi không chọn */
  accentColor: string;
}

interface ITabConfig {
  label: string;
  renderIcon: (params: IRenderIconParams) => ReactNode;
}

// Icon + nhãn từng tab theo Figma (Menu 91:563)
const TAB_CONFIG: Record<string, ITabConfig> = {
  [SCREENS_NAME.HOME]: {
    label: 'Trang chủ',
    renderIcon: ({ color }) => <Ionicon name="home" color={color} />,
  },
  [SCREENS_NAME.GAME]: {
    label: 'Thị trường',
    // Icon lệch phải 3px so với tâm (Figma: left calc(50% + 3px))
    renderIcon: ({ color }) => <MaterialCommunityIcon color={color} name="finance" />,
  },
  [SCREENS_NAME.NEWS]: {
    label: 'Công việc',
    renderIcon: ({ color }) => <MaterialCommunityIcon name="facebook-workplace" color={color} />,
  },
  [SCREENS_NAME.ACCOUNT]: {
    label: 'Tài khoản',
    renderIcon: ({ color }) => <TabProfileIcon color={color} />,
  },
};

/**
 * @component
 * @description Thanh tab dưới của HomeBottomTabs (Figma: Menu 91:563)
 */
export default function TabBar({ state, navigation }: BottomTabBarProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.BACKGROUND_PRIMARY, paddingBottom: Math.max(insets.bottom, 12) },
      ]}
    >
      {state.routes.map((route, index) => {
        const config = TAB_CONFIG[route.name];
        if (!config) return null;

        const focused = state.index === index;
        const color = focused ? theme.PRIMARY : theme.BLUEGRAY_2;
        const accentColor = focused ? theme.SUCCESS_GREEN : theme.BLUEGRAY_2;
        const isMultiline = config.label.includes('\n');

        const handlePress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={config.label.replace('\n', ' ')}
            onPress={handlePress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={styles.item}
          >
            <View style={styles.iconBox}>{config.renderIcon({ focused, color, accentColor })}</View>
            <Text
              style={[
                styles.label,
                isMultiline && styles.labelMultiline,
                { color, fontWeight: focused ? FONT_WEIGHT.MEDIUM : FONT_WEIGHT.REGULAR },
              ]}
            >
              {config.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 8,
    paddingHorizontal: 16,
    boxShadow: '0px 0px 12px 0px rgba(0, 0, 0, 0.08)',
  },
  item: {
    flex: 1,
    maxWidth: 74,
    alignItems: 'center',
  },
  iconBox: {
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    marginTop: 4,
    fontFamily: FONT_FAMILY,
    fontSize: 12,
    textAlign: 'center',
  },
  labelMultiline: {
    lineHeight: 13,
  },
});
