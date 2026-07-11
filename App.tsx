/**
 * Pausepoint — React Native entry point.
 */

import {StatusBar, useColorScheme} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {ThemeProvider} from './src/theme';
import {StorageProvider} from './src/app/StorageContext';
import {AppNavigator} from './src/app/Navigator';

interface LaunchProps {
  screen?: string;
  appId?: string;
  appName?: string;
  countdown?: number;
}

function App(props: LaunchProps = {}) {
  const isDarkMode = useColorScheme() === 'dark';

  const isOverlay = props.screen === 'pause';
  const initialName = isOverlay ? 'pause' : 'onboarding';
  const initialParams = isOverlay
    ? {
        appId: props.appId,
        appName: props.appName,
        countdown: props.countdown,
        overlay: true,
      }
    : {};

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <StorageProvider>
          <AppNavigator initialName={initialName} initialParams={initialParams} />
        </StorageProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

export default App;
