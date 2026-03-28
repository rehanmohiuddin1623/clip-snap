import React from 'react';
import { View, ViewProps, FlexStyle } from 'react-native';
import { styles } from './index.styles';

interface RowProps extends ViewProps {
  justify?: FlexStyle['justifyContent'];
  align?: FlexStyle['alignItems'];
  children?: React.ReactNode;
}

export const Row: React.FC<RowProps> = ({ justify, align, style, children, ...props }) => {
  return (
    <View 
      style={[
        styles.row, 
        justify && { justifyContent: justify },
        align && { alignItems: align },
        style
      ]} 
      {...props}
    >
      {children}
    </View>
  );
};
