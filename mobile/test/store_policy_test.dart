// Pure checks, no network.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:modest_ummah/core/store_policy.dart';

void main() {
  test('app promises match the server rule (lib/store-policy.ts on the web)', () {
    expect(kFreeShippingThreshold, 75);
    expect(kReturnWindowDays, 30);
    expect(kFreeShippingShort, 'Free over \$75');
    expect(kShippingPromise, 'Free US shipping over \$75 · 30-day returns');
  });

  test('product screen no longer hardcodes the old \$50 threshold', () {
    final src = File('lib/features/product/product_screen.dart').readAsStringSync();
    expect(src.contains(r'\$50'), isFalse);
  });
}
