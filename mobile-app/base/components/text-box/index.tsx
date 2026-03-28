import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { theme } from '../../theme';
import { styles } from './index.styles';

interface TextBoxProps extends TextInputProps {
  icon?: keyof typeof Ionicons.glyphMap;
}

export const TextBox: React.FC<TextBoxProps> = ({ icon, style, ...props }) => {
  return (
    <View style={styles.container}>
      {icon && (
        <Ionicons 
          name={icon} 
          size={20} 
          color={theme.colors.text.secondary} 
          style={styles.icon} 
        />
      )}
      <TextInput
        style={[styles.input, style]}
        placeholderTextColor={theme.colors.text.secondary}
        {...props}
      />
    </View>
  );
};
