import { StyleSheet, View } from 'react-native';
import GameBody from 'src/assets/svgs/tab-game-body.svg';
import GameDot1 from 'src/assets/svgs/tab-game-dot-1.svg';
import GameDot2 from 'src/assets/svgs/tab-game-dot-2.svg';
import GamePlus from 'src/assets/svgs/tab-game-plus.svg';

export interface IGameIconProps {
  /** Màu thân tay cầm */
  color: string;
  /** Màu nút bấm (dấu cộng + 2 chấm) */
  accentColor: string;
}

/**
 * @component
 * @description Icon tay cầm (Figma: fi-rr-gamepad 8:259 / 8:268), ghép từ 4 vector đúng vị trí trong khung 26x26
 */
export default function GameIcon({ color, accentColor }: IGameIconProps) {
  return (
    <View style={styles.box}>
      <View style={styles.body}>
        <GameBody color={color} />
      </View>
      <View style={styles.plus}>
        <GamePlus accentColor={accentColor} />
      </View>
      <View style={styles.dot1}>
        <GameDot1 accentColor={accentColor} />
      </View>
      <View style={styles.dot2}>
        <GameDot2 accentColor={accentColor} />
      </View>
    </View>
  );
}

// Vị trí theo inset % của Figma trên khung 26x26
const styles = StyleSheet.create({
  box: { width: 26, height: 26 },
  body: { position: 'absolute', top: 26 * 0.1058, left: 0 },
  plus: { position: 'absolute', top: 26 * 0.2917, left: 26 * 0.1667 },
  dot1: { position: 'absolute', top: 26 * 0.2917, left: 26 * 0.7083 },
  dot2: { position: 'absolute', top: 26 * 0.4167, left: 26 * 0.5833 },
});
