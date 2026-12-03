// No network: the catalogue providers are overridden with fixed data.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:modest_ummah/core/providers/providers.dart';
import 'package:modest_ummah/core/theme/app_theme.dart';
import 'package:modest_ummah/data/models/models.dart';
import 'package:modest_ummah/features/shop/shop_hero.dart';
import 'package:modest_ummah/features/shop/shop_screen.dart';

Category _cat(String name, String slug) => Category(
      id: slug,
      name: name,
      slug: slug,
      description: '',
      image: null,
      children: const [],
    );

// Abayas last, as on staging: its chip starts off-screen on a phone.
final _tree = [
  _cat('Jewellery', 'jewellery'),
  _cat('Necklace Sets', 'necklace-sets'),
  _cat('Bridal Sets', 'bridal-sets'),
  _cat('Rings', 'rings'),
  _cat('Bangles & Cuffs', 'bangles-cuffs'),
  _cat('Earrings', 'earrings'),
  _cat('Abayas', 'abayas'),
];

const _empty = Paged<Product>(items: [], page: 1, perPage: 24, totalItems: 0, totalPages: 1);

void main() {
  testWidgets('Shop abayas filters the grid, hides the hero and shows the chosen chip',
      (tester) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);

    final container = ProviderContainer(overrides: [
      categoriesProvider.overrideWith((ref) async => _tree),
      shopProductsProvider.overrideWith((ref) async => _empty),
    ]);
    addTearDown(container.dispose);

    await tester.pumpWidget(UncontrolledProviderScope(
      container: container,
      child: MaterialApp(theme: AppTheme.light(), home: const ShopScreen()),
    ));
    await tester.pumpAndSettle();

    expect(find.byType(ShopHero), findsOneWidget);
    // Revealing the "All" chip at launch must not scroll the page itself.
    final page = tester.state<ScrollableState>(find.byType(Scrollable).first);
    expect(page.position.pixels, 0);

    await tester.tap(find.text('Shop abayas'));
    await tester.pumpAndSettle();

    expect(container.read(shopQueryProvider).categorySlug, 'abayas');
    expect(find.byType(ShopHero), findsNothing);

    // The selected chip is scrolled fully into view.
    final chip = tester.getRect(find.text('Abayas'));
    expect(chip.left, greaterThanOrEqualTo(0));
    expect(chip.right, lessThanOrEqualTo(390));
  });
}
