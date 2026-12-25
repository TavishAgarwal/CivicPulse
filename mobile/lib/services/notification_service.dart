import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/foundation.dart';

/// Whether a push message is a dispatch alert, as sent by
/// `onCSSUpdate` in functions/index.js.
bool isDispatchAlert(Map<String, dynamic> data) =>
    data['type'] == 'auto_dispatch';

/// Handles FCM push notifications for volunteer dispatch alerts
class NotificationService {
  NotificationService({required this.onDispatchAlertOpened});

  static const _topic = 'dispatch_alerts';

  /// Called when the user taps a dispatch alert, including the tap that
  /// launched the app.
  final VoidCallback onDispatchAlertOpened;

  final FirebaseMessaging _messaging = FirebaseMessaging.instance;

  Future<void> init() async {
    try {
      // Handle notification taps: from the background, then from a cold start
      FirebaseMessaging.onMessageOpenedApp.listen(_handleOpened);
      final initialMessage = await _messaging.getInitialMessage();
      if (initialMessage != null) _handleOpened(initialMessage);

      // Request notification permissions
      final settings = await _messaging.requestPermission(
        alert: true,
        badge: true,
        sound: true,
        criticalAlert: true,
      );

      if (settings.authorizationStatus == AuthorizationStatus.authorized) {
        debugPrint('[FCM] Notifications authorized');
      } else {
        debugPrint('[FCM] Notifications denied');
      }

      // Alerts are sent to a topic, so device tokens are never stored:
      // volunteer profiles are publicly readable.
      _messaging.onTokenRefresh.listen((_) => _subscribe());

      // Handle foreground messages
      FirebaseMessaging.onMessage.listen((RemoteMessage message) {
        debugPrint('[FCM] Foreground message: ${message.notification?.title}');
        // Notification will be shown by the system on Android
      });

      await _subscribe();
    } catch (e) {
      debugPrint('[FCM] Notification init failed (non-fatal): $e');
    }
  }

  Future<void> _subscribe() async {
    try {
      await _messaging.subscribeToTopic(_topic);
      debugPrint('[FCM] Subscribed to $_topic topic');
    } catch (e) {
      debugPrint('[FCM] Topic subscription failed (expected on Simulator): $e');
    }
  }

  void _handleOpened(RemoteMessage message) {
    if (isDispatchAlert(message.data)) onDispatchAlertOpened();
  }
}
