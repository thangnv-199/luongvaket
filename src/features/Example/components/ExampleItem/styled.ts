import styled from 'styled-components/native';

// props.theme = bảng màu (src/configs/theme.ts)
export const ItemContainer = styled.TouchableOpacity`
  padding: 16px;
  border-radius: 12px;
  background-color: ${(props) => props.theme.BACKGROUND_SECONDARY};
`;

export const StatusDot = styled.View<{ active: boolean }>`
  width: 8px;
  height: 8px;
  border-radius: 4px;
  background-color: ${(props) => (props.active ? props.theme.SUCCESS : props.theme.TEXT_DISABLED)};
`;
