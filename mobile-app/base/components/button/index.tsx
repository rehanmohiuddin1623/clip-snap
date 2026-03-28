import React from 'react';
import { TouchableOpacity, Text as RNText, TouchableOpacityProps } from 'react-native';
import { styles } from './index.styles';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'inverted' | 'outlined';
}

export const Button: React.FC<ButtonProps> = ({ title, variant = 'primary', style, ...props }) => {
  return (
    <TouchableOpacity 
      style={[
        styles.button, 
        styles[`${variant}Button`], 
        style
      ]} 
      {...props}
    >
      <RNText style={[styles.text, styles[`${variant}Text`]]}>
        {title}
      </RNText>
    </TouchableOpacity>
  );
};
