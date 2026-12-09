import { View, ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface ISafeAreaViewCustomProps extends ViewProps {
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}

/**
 * @component
 * @description View có padding theo safe area (mặc định top/left/right, bottom do tab bar xử lý)
 */
export default function SafeAreaViewCustom({
  children,
  edges = ['top', 'left', 'right'],
  className,
  style,
  ...props
}: ISafeAreaViewCustomProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      className={`flex-1 bg-background ${className ?? ''}`}
      style={[
        {
          paddingTop: edges.includes('top') ? insets.top : undefined,
          paddingBottom: edges.includes('bottom') ? insets.bottom : undefined,
          paddingLeft: edges.includes('left') ? insets.left : undefined,
          paddingRight: edges.includes('right') ? insets.right : undefined,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
