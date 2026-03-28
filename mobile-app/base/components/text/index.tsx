import React from 'react';
import { Text as RNText, TextProps } from 'react-native';
import { styles } from './index.styles';

interface CustomTextProps extends TextProps {
  children: React.ReactNode;
}

const Heading: React.FC<CustomTextProps> = ({ style, children, ...props }) => (
  <RNText style={[styles.heading, style]} {...props}>{children}</RNText>
);

const Body: React.FC<CustomTextProps> = ({ style, children, ...props }) => (
  <RNText style={[styles.body, style]} {...props}>{children}</RNText>
);

const Label: React.FC<CustomTextProps> = ({ style, children, ...props }) => (
  <RNText style={[styles.label, style]} {...props}>{children}</RNText>
);

export const Text = {
  Heading,
  Body,
  Label,
};
