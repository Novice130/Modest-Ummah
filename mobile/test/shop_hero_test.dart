// Pure layout check: no network (asset image only, no providers).
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:modest_ummah/core/theme/app_theme.dart';
import 'package:modest_ummah/features/shop/shop_hero.dart';

Widget _host({required VoidCallback onShop, double scale = 1, ThemeData? theme}) {
  return MaterialApp(
    theme: theme ?? AppTheme.light(),
    home: MediaQuery(
      data: MediaQueryData(size: const Size(320, 900), textScaler: TextScaler.linear(scale)),
      child: Scaffold(
        body: ListView(children: [ShopHero(onShopAbayas: onShop)]),
      ),
    ),
  );
}

void main() {
  testWidgets('shows the agreed copy and one main action', (tester) async {
    await tester.pumpWidget(_host(onShop: () {}));

    expect(find.text('NEW SEASON'), findsOneWidget);
    expect(find.text('Modest pieces, made to be noticed'), findsOneWidget);
    expect(find.widgetWithText(FilledButton, 'Shop abayas'), findsOneWidget);
    expect(find.byType(OutlinedButton), findsNothing);
  });

  testWidgets('the button asks for abayas', (tester) async {
    var tapped = 0;
    await tester.pumpWidget(_host(onShop: () => tapped++));

    await tester.tap(find.text('Shop abayas'));
    expect(tapped, 1);
  });

  testWidgets('the photo is decorative and the headline is a heading', (tester) async {
    final handle = tester.ensureSemantics();
    await tester.pumpWidget(_host(onShop: () {}));

    final image = tester.widget<Image>(find.byType(Image));
    expect(image.excludeFromSemantics, isTrue);
    expect((image.image as AssetImage).assetName, 'assets/images/hero_bg.jpg');
    final node = tester.getSemantics(find.text('Modest pieces, made to be noticed'));
    expect(node.getSemanticsData().flagsCollection.isHeader, isTrue);
    handle.dispose();
  });

  for (final scale in [1.0, 1.3, 1.6]) {
    testWidgets('fits a 320 px phone at text scale $scale, light and dark', (tester) async {
      tester.view.physicalSize = const Size(320, 900);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);

      for (final theme in [AppTheme.light(), AppTheme.dark()]) {
        await tester.pumpWidget(_host(onShop: () {}, scale: scale, theme: theme));
        await tester.pump();
        expect(tester.takeException(), isNull);
        // The button keeps a 48 px touch target at every text size.
        expect(tester.getSize(find.byType(FilledButton)).height, greaterThanOrEqualTo(48));
      }
    });
  }
}
