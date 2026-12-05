import { Capacitor } from '@capacitor/core';

const THEME_STATUS_COLORS = {
  'vahana-royal': '#20377f',
  'pasture-forest': '#184331',
  'saffron-earth': '#8c3820',
  'morning-sage': '#14534a',
  'midnight-cream': '#121815',
};

export const isNativePlatform = () => Capacitor.isNativePlatform();

export async function syncNativeStatusBar(themeId) {
  if (!isNativePlatform()) return;
  try {
    const { StatusBar, Style } = await import('@capacitor/status-bar');
    const bg = THEME_STATUS_COLORS[themeId] || '#20377f';
    await StatusBar.setStyle({ style: Style.Dark });
    if (Capacitor.getPlatform() === 'android') {
      await StatusBar.setBackgroundColor({ color: bg });
    }
  } catch {
    // Web or unsupported platform
  }
}

export async function triggerHaptic(style = 'Light') {
  if (!isNativePlatform()) return;
  try {
    const { Haptics, ImpactStyle } = await import('@capacitor/haptics');
    await Haptics.impact({ style: ImpactStyle[style] || ImpactStyle.Light });
  } catch {
    // ignore on web
  }
}

export async function pickNativeProfilePhoto() {
  if (!isNativePlatform()) return null;
  try {
    const { Camera, CameraResultType, CameraSource } = await import('@capacitor/camera');
    const photo = await Camera.getPhoto({
      quality: 82,
      allowEditing: true,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Prompt,
      width: 320,
      height: 320,
    });
    return photo.dataUrl || null;
  } catch {
    return null;
  }
}

export async function requestNativePushNotifications() {
  if (!isNativePlatform()) return { supported: false };
  try {
    const { PushNotifications } = await import('@capacitor/push-notifications');
    const perm = await PushNotifications.requestPermissions();
    if (perm.receive === 'granted') {
      await PushNotifications.register();
      return { supported: true, granted: true };
    }
    return { supported: true, granted: false };
  } catch {
    return { supported: false };
  }
}
