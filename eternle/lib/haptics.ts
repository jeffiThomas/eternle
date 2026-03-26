import * as Haptics from 'expo-haptics';

async function run(task: () => Promise<void>) {
  try {
    await task();
  } catch {
    // Haptics are best-effort; failures should never block gameplay.
  }
}

export function hapticTap() {
  void run(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
}

export function hapticSuccess() {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
}

export function hapticError() {
  void run(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error));
}

