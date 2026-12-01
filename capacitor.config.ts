import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hbxmarketing.tools',
  appName: 'HBX Tools',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
    backgroundColor: '#0a0a0a',
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
