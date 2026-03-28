import React from 'react';
import { View, ViewProps, FlexStyle } from 'react-native';
import { styles } from './index.styles';

interface ColumnProps extends ViewProps {
  justify?: FlexStyle['justifyContent'];
  align?: FlexStyle['alignItems'];
  children?: React.ReactNode;
}

export const Column: React.FC<ColumnProps> = ({ justify, align, style, children, ...props }) => {
  return (
    <View 
      style={[
        styles.column, 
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
