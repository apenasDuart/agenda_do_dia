import { useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';

const LOGO_GIF = require('../../assets/logo.gif');
const LOGO_PNG = require('../../assets/logo.png');

export default function AnimatedLogo({ duration = 3000, style }) {
  const [isGifFinished, setIsGifFinished] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsGifFinished(true);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <Image
      style={[styles.logo, style]}
      source={isGifFinished ? LOGO_PNG : LOGO_GIF}
      resizeMode="contain"
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 300,
    height: 76,
    marginBottom: 20,
    marginTop: -40,
  },
});
