import { useWindowDimensions } from 'react-native';

export const BREAKPOINTS = {
  tablet: 640,
  desktop: 960,
};

export const useResponsive = () => {
  const { width, height } = useWindowDimensions();

  const isDesktop = width >= BREAKPOINTS.desktop;
  const isTablet = width >= BREAKPOINTS.tablet && width < BREAKPOINTS.desktop;
  const isMobile = width < BREAKPOINTS.tablet;

  return {
    width,
    height,
    isDesktop,
    isTablet,
    isMobile,
  };
};
