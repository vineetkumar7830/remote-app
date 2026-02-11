import 'react-native-gesture-handler';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';

import { requestMultiple, PERMISSIONS, RESULTS } from 'react-native-permissions';
import { Platform } from 'react-native';

const App = () => {
  React.useEffect(() => {
    let isMounted = true;
    const requestPermissions = async () => {
      if (Platform.OS !== 'android') return;

      const permissionsToRequest: any[] = [
        PERMISSIONS.ANDROID.READ_CONTACTS,
        PERMISSIONS.ANDROID.CAMERA,
        PERMISSIONS.ANDROID.RECORD_AUDIO,
        PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
      ];

      // Add storage/media permissions based on Android version
      if (Number(Platform.Version) >= 33) {
        permissionsToRequest.push(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
        permissionsToRequest.push(PERMISSIONS.ANDROID.READ_MEDIA_VIDEO);
      } else {
        permissionsToRequest.push(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
        permissionsToRequest.push(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
      }

      try {
        if (!isMounted) return;
        await requestMultiple(permissionsToRequest);
      } catch (error) {
        console.error('Permission request error:', error);
      }
    };

    const timer = setTimeout(() => {
      if (isMounted) requestPermissions();
    }, 2000);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
