import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.playtv.app',
  appName: 'PlayTV',
  webDir: 'dist',
  android: {
    allowBackup: true,
    allowMixedContent: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
