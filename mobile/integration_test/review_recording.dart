// Plays the flow App Review asked to see (Guideline 2.1): launch, browse,
// add to bag, create an account, sign out, sign in, orders, delete the
// account. Paced for a screen recording.
//
// Runs only against staging. It creates a throwaway account with a random
// password and deletes it at the end.
//
//   flutter test integration_test/review_recording.dart -d <simulator> \
//     --dart-define=API_BASE_URL=https://staging.modestummah.com \
//     --dart-define=STRIPE_PUBLISHABLE_KEY=pk_test_...
//
// Record the simulator separately (xcrun simctl io <device> recordVideo).

import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:integration_test/integration_test.dart';
import 'package:modest_ummah/main.dart' as app;

const _baseUrl = String.fromEnvironment('API_BASE_URL');

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  final host = Uri.tryParse(_baseUrl)?.host.toLowerCase() ?? '';
  if (host != 'staging.modestummah.com') {
    testWidgets('review recording', (_) async {}, skip: true);
    debugPrint('Refused: API_BASE_URL must be https://staging.modestummah.com');
    return;
  }

  testWidgets('review recording', (tester) async {
    Future<void> pause(double seconds) async {
      final end = DateTime.now().add(Duration(milliseconds: (seconds * 1000).round()));
      while (DateTime.now().isBefore(end)) {
        await tester.pump(const Duration(milliseconds: 50));
      }
    }

    Future<void> tap(Finder f, {double after = 1.6}) async {
      await tester.ensureVisible(f.first);
      await pause(0.3);
      await tester.tap(f.first, warnIfMissed: false);
      await pause(after);
    }

    Future<void> typeInto(Finder field, String text) async {
      await tester.tap(field.first, warnIfMissed: false);
      await pause(0.3);
      for (var i = 1; i <= text.length; i++) {
        await tester.enterText(field.first, text.substring(0, i));
        await tester.pump(const Duration(milliseconds: 45));
      }
      await pause(0.4);
    }

    Future<void> waitFor(Finder f, {int seconds = 20}) async {
      final end = DateTime.now().add(Duration(seconds: seconds));
      while (f.evaluate().isEmpty && DateTime.now().isBefore(end)) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      expect(f, findsWidgets);
    }

    Finder vertical() => find.byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down);

    final rnd = Random.secure();
    final stamp = DateTime.now().millisecondsSinceEpoch;
    final email = 'review-demo-$stamp@example.com';
    final password = List.generate(20, (_) => 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'[rnd.nextInt(55)]).join();

    // 1. Launch and browse.
    app.main();
    await waitFor(find.text('Rose Gold Chevron Cuff'), seconds: 40);
    await pause(3);
    await tester.drag(vertical().first, const Offset(0, -500));
    await pause(1.5);
    await tester.drag(vertical().first, const Offset(0, 500));
    await pause(1.5);

    // 2. Product page, add to bag.
    await tap(find.text('Rose Gold Chevron Cuff'), after: 0.5);
    // The product page fetches the product first and shows a spinner.
    await waitFor(find.text('Add to bag'));
    await pause(2);
    await tester.drag(vertical().last, const Offset(0, -350));
    await pause(1.5);
    await tap(find.text('Add to bag'), after: 2);
    GoRouter.of(tester.element(find.byType(Scaffold).last)).pop();
    await pause(1.5);

    // 3. Bag.
    await tap(find.text('BAG'), after: 2.5);

    // 4. Create an account.
    await tap(find.text('ACCOUNT'));
    await tap(find.text('Sign in or register'));
    await tap(find.text('New here? Create an account'));
    await typeInto(find.widgetWithText(TextFormField, 'Name'), 'Review Demo');
    await typeInto(find.widgetWithText(TextFormField, 'Email'), email);
    await typeInto(find.widgetWithText(TextFormField, 'Password'), password);
    FocusManager.instance.primaryFocus?.unfocus();
    await pause(0.8);
    await tap(find.widgetWithText(FilledButton, 'CREATE ACCOUNT'), after: 1);
    await waitFor(find.text('Delete my account'));
    await pause(2.5);

    // 5. Orders (empty for a new account).
    await tap(find.text('ORDERS'), after: 3);
    GoRouter.of(tester.element(find.byType(Scaffold).last)).pop();
    await pause(1.5);

    // 6. Sign out, then sign in again.
    await tap(find.text('SIGN OUT'), after: 2);
    await tap(find.text('Sign in or register'));
    await typeInto(find.widgetWithText(TextFormField, 'Email'), email);
    await typeInto(find.widgetWithText(TextFormField, 'Password'), password);
    FocusManager.instance.primaryFocus?.unfocus();
    await pause(0.8);
    await tap(find.widgetWithText(FilledButton, 'SIGN IN'), after: 1);
    await waitFor(find.text('Delete my account'));
    await pause(2.5);

    // 7. Delete the account.
    await tester.drag(vertical().last, const Offset(0, -300));
    await pause(1);
    await tap(find.text('Delete my account'), after: 2.5);
    await tap(find.text('Delete'), after: 1);
    await waitFor(find.text('Sign in or register'));
    await pause(4);
  }, timeout: const Timeout(Duration(minutes: 5)));
}
