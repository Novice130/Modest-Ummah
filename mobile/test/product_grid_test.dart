// Pure layout check: no network (no images, no providers that fetch).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:modest_ummah/core/theme/app_theme.dart';
import 'package:modest_ummah/data/models/models.dart';
import 'package:modest_ummah/features/common/product_card.dart';

// Longest name in the catalogue, a four-figure sale price, and a category.
const _worstCase = Product(
  id: 'tikka',
  slug: 'tikka',
  name: 'Sapphire V-Necklace Set with Maang Tikka',
  shortDescription: '',
  description: '',
  price: '1,234.00',
  compareAtPrice: '1,499.00',
  onSale: true,
  sku: 'MU-TIKKA',
  inStock: true,
  category: CategoryRef(id: 'c', name: 'Necklace Sets', slug: 'necklace-sets', path: []),
  tags: [],
  images: [],
);

void main() {
  for (final scale in [1.0, 1.3, 1.6]) {
    testWidgets('grid cell fits its caption at text scale $scale on a 320 px phone',
        (tester) async {
      tester.view.physicalSize = const Size(320, 900);
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);

      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            theme: AppTheme.light(),
            home: MediaQuery(
              data: MediaQueryData(
                size: const Size(320, 900),
                textScaler: TextScaler.linear(scale),
              ),
              child: Scaffold(
                body: Builder(
                  builder: (context) => GridView(
                    padding: ProductGrid.padding,
                    gridDelegate: ProductGrid.delegate(context),
                    children: const [
                      ProductCard(product: _worstCase),
                      ProductCard(product: _worstCase),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      );
      await tester.pump();

      // A RenderFlex overflow is reported as an exception in widget tests.
      expect(tester.takeException(), isNull);
      expect(find.text('NECKLACE SETS'), findsNWidgets(2));
    });
  }
}
