import 'package:civicpulse_volunteer/main.dart';
import 'package:civicpulse_volunteer/services/notification_service.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('only dispatch messages count as dispatch alerts', () {
    expect(isDispatchAlert({'type': 'auto_dispatch', 'wardId': 'w1'}), isTrue);
    expect(isDispatchAlert({'type': 'weekly_summary'}), isFalse);
    expect(isDispatchAlert({}), isFalse);
  });

  testWidgets('tabs switch from a tap and from outside', (tester) async {
    final tab = ValueNotifier<int>(0);
    await tester.pumpWidget(MaterialApp(
      home: MainShell(
        currentTab: tab,
        screens: const [Text('wards'), Text('feed'), Text('me')],
      ),
    ));
    expect(find.text('wards'), findsOneWidget);
    expect(find.text('feed'), findsNothing);

    tab.value = 1;
    await tester.pump();
    expect(find.text('feed'), findsOneWidget);
    expect(find.text('wards'), findsNothing);

    await tester.tap(find.text('Profile'));
    await tester.pump();
    expect(tab.value, 2);
    expect(find.text('me'), findsOneWidget);
  });
}
