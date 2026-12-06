// Screenshots of the redesigned screens, light and dark, for visual review.
// Browsing and the bag only: no sign-in, no order, no payment.
//
// Runs only against staging:
//
//   flutter drive --driver=test_driver/integration_test.dart \
//     --target=integration_test/design_screens.dart -d <simulator> \
//     --dart-define=API_BASE_URL=https://staging.modestummah.com \
//     --dart-define=STRIPE_PUBLISHABLE_KEY=pk_test_...
//
// Files land in screenshots/design/ (gitignored scratch, delete after review).

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:integration_test/integration_test.dart';
import 'package:modest_ummah/main.dart' as app;

const _baseUrl = String.fromEnvironment('API_BASE_URL');

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  final host = Uri.tryParse(_baseUrl)?.host.toLowerCase() ?? '';
  if (host != 'staging.modestummah.com') {
    testWidgets('design screens', (_) async {}, skip: true);
    debugPrint('Refused: API_BASE_URL must be https://staging.modestummah.com');
    return;
  }

  testWidgets('design screens', (tester) async {
    Future<void> settle([double seconds = 1.5]) async {
      final end = DateTime.now().add(Duration(milliseconds: (seconds * 1000).round()));
      while (DateTime.now().isBefore(end)) {
        await tester.pump(const Duration(milliseconds: 50));
      }
    }

    Future<void> waitFor(Finder f, {int seconds = 40}) async {
      final end = DateTime.now().add(Duration(seconds: seconds));
      while (f.evaluate().isEmpty && DateTime.now().isBefore(end)) {
        await tester.pump(const Duration(milliseconds: 100));
      }
      expect(f, findsWidgets);
    }

    Future<void> shot(String name) async {
      await settle();
      await binding.takeScreenshot('screenshots/design/$name');
    }

    BuildContext ctx() => tester.element(find.byType(Scaffold).first);
    Finder vertical() => find.byWidgetPredicate(
        (w) => w is Scrollable && w.axisDirection == AxisDirection.down);

    app.main();
    // Android renders to a texture the driver cannot read without this.
    if (Platform.isAndroid) await binding.convertFlutterSurfaceToImage();
    await waitFor(find.text('MODEST UMMAH'));
    await waitFor(find.byType(GestureDetector));
    await settle(4);

    // Add one product first so the bag has something in it for both themes.
    var addedToBag = false;

    for (final brightness in [Brightness.light, Brightness.dark]) {
      tester.binding.platformDispatcher.platformBrightnessTestValue = brightness;
      final tag = brightness.name;
      GoRouter.of(ctx()).go('/shop');
      await settle(3);
      await shot('$tag-01-shop');

      // First product in the grid.
      final firstCard = find.descendant(
        of: find.byType(GridView).evaluate().isNotEmpty
            ? find.byType(GridView)
            : find.byType(CustomScrollView),
        matching: find.byType(Hero),
      );
      await waitFor(firstCard);
      await tester.tap(firstCard.first, warnIfMissed: false);
      await settle(3);
      await shot('$tag-02-product');

      await tester.drag(vertical().first, const Offset(0, -700));
      await settle();
      await shot('$tag-03-product-scrolled');

      if (!addedToBag) {
        final add = find.text('Add to bag');
        if (add.evaluate().isNotEmpty) {
          await tester.tap(add.last, warnIfMissed: false);
          addedToBag = true;
          await settle(0.6);
          await shot('$tag-04-added-snackbar');
        }
      }

      GoRouter.of(ctx()).go('/bag');
      await settle(2);
      await shot('$tag-05-bag');

      GoRouter.of(ctx()).go('/search');
      await settle();
      await tester.enterText(find.byType(TextField).first, 'set');
      await settle(3);
      await shot('$tag-06-search');
      FocusManager.instance.primaryFocus?.unfocus();

      GoRouter.of(ctx()).go('/account');
      await settle(2);
      await shot('$tag-07-account');
    }

    tester.binding.platformDispatcher.clearPlatformBrightnessTestValue();
  });
}
