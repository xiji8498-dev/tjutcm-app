import { useColorScheme } from 'react-native';

export const lightTheme = {
  dark: false, background: '#F7F8FA', timetableBg: '#F4F5F3', surface: '#FFFFFF', text: '#172133', secondary: '#39465A', muted: '#637086',
  line: '#DCE1E8', grid: '#E6EAF0', accent: '#2459A6', accentSurface: '#E8EFFA', todayAccent: '#138A7E', inputBorder: '#A4AEBC',
  danger: '#A12727', inactive: '#EBEEF2', inactiveText: '#526073', button: '#2459A6', buttonText: '#FFFFFF',
};
export const darkTheme: typeof lightTheme = {
  dark: true, background: '#131A24', timetableBg: '#10161F', surface: '#1C2634', text: '#F0F4FA', secondary: '#D0D9E6', muted: '#A5B3C6',
  line: '#3C4B60', grid: '#2D3A4D', accent: '#9BC4FF', accentSurface: '#233F65', todayAccent: '#4FD1C5', inputBorder: '#6C7E96',
  danger: '#FFB3AE', inactive: '#30353D', inactiveText: '#C1C8D2', button: '#315F9E', buttonText: '#FFFFFF',
};
export type AppTheme = typeof lightTheme;
export function useAppTheme(): AppTheme { return useColorScheme() === 'dark' ? darkTheme : lightTheme; }
