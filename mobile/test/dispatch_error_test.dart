import 'package:civicpulse_volunteer/screens/dispatches_screen.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('a refused update explains how to link the phone', () {
    final denied =
        FirebaseException(plugin: 'cloud_firestore', code: 'permission-denied');
    expect(dispatchErrorMessage(denied), contains('not linked'));
    expect(dispatchErrorMessage(Exception('offline')), contains('try again'));
  });
}
