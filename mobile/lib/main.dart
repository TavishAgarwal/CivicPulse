import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'firebase_options.dart';
import 'theme.dart';
import 'services/notification_service.dart';
import 'screens/home_screen.dart';
import 'screens/dispatches_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/ward_detail_screen.dart';

const _dispatchesTab = 1;

final _navigatorKey = GlobalKey<NavigatorState>();
final _currentTab = ValueNotifier<int>(0);

/// Leaves any open ward page and shows the dispatch feed.
void _openDispatches() {
  _navigatorKey.currentState?.popUntil((route) => route.isFirst);
  _currentTab.value = _dispatchesTab;
}

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Firebase.initializeApp(
    options: DefaultFirebaseOptions.currentPlatform,
  );

  // Sign in anonymously so Firestore security rules allow writes
  try {
    await FirebaseAuth.instance.signInAnonymously();
    debugPrint('[Auth] Signed in anonymously');
  } catch (e) {
    debugPrint('[Auth] Anonymous sign-in failed: $e');
  }

  // Initialize FCM notifications
  final notificationService = NotificationService(
    onDispatchAlertOpened: _openDispatches,
  );
  await notificationService.init();

  // Lock to portrait
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.portraitUp,
  ]);

  // Dark status bar
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: Colors.transparent,
    statusBarIconBrightness: Brightness.light,
    systemNavigationBarColor: AppTheme.surface,
    systemNavigationBarIconBrightness: Brightness.light,
  ));

  runApp(const CivicPulseApp());
}

class CivicPulseApp extends StatelessWidget {
  const CivicPulseApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      navigatorKey: _navigatorKey,
      title: 'CivicPulse Volunteer',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      home: MainShell(currentTab: _currentTab),
      onGenerateRoute: (settings) {
        if (settings.name == '/ward') {
          final wardId = settings.arguments as String;
          return MaterialPageRoute(
            builder: (_) => WardDetailScreen(wardId: wardId),
          );
        }
        return null;
      },
    );
  }
}

class MainShell extends StatefulWidget {
  const MainShell({super.key, required this.currentTab, this.screens});

  /// The selected tab. Changing it from outside, such as from a tapped
  /// notification, switches the visible screen.
  final ValueNotifier<int> currentTab;

  /// Replaces the real screens in tests.
  final List<Widget>? screens;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  late final List<Widget> _screens = widget.screens ??
      [
        HomeScreen(),
        DispatchesScreen(),
        const ProfileScreen(),
      ];

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<int>(
      valueListenable: widget.currentTab,
      builder: (context, currentIndex, _) => Scaffold(
        body: IndexedStack(
          index: currentIndex,
          children: _screens,
        ),
        bottomNavigationBar: Container(
          decoration: const BoxDecoration(
            border: Border(
              top: BorderSide(color: AppTheme.border, width: 1),
            ),
          ),
          child: BottomNavigationBar(
            currentIndex: currentIndex,
            onTap: (i) => widget.currentTab.value = i,
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.dashboard_outlined),
                activeIcon: Icon(Icons.dashboard),
                label: 'Wards',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.send_outlined),
                activeIcon: Icon(Icons.send),
                label: 'Dispatches',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.person_outline),
                activeIcon: Icon(Icons.person),
                label: 'Profile',
              ),
            ],
          ),
        ),
      ),
    );
  }
}
