// Pure theme checks: no network, no providers.
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:modest_ummah/core/theme/app_theme.dart';
import 'package:modest_ummah/core/theme/palette.dart';

double _ratio(Color a, Color b) {
  final x = a.computeLuminance();
  final y = b.computeLuminance();
  return (max(x, y) + .05) / (min(x, y) + .05);
}

void main() {
  test('primary is plum in light, light rose gold with dark text in dark', () {
    expect(AppTheme.light().colorScheme.primary, Brand.plum);
    expect(AppTheme.light().colorScheme.onPrimary, Colors.white);
    expect(AppTheme.dark().colorScheme.primary, Brand.primaryDark);
    expect(AppTheme.dark().colorScheme.onPrimary, Brand.ink);
    expect(AppTheme.light().scaffoldBackgroundColor, Brand.page);
    expect(AppTheme.dark().scaffoldBackgroundColor, Brand.pageDark);
  });

  test('serif for headings and names, DM Sans for everything functional', () {
    expect(AppText.display.fontFamily, 'CormorantGaramond');
    expect(AppText.display.fontVariations, contains(const FontVariation('wght', 500)));
    expect(AppText.heading.fontFamily, 'CormorantGaramond');
    expect(AppText.heading.fontVariations, contains(const FontVariation('wght', 600)));
    expect(AppText.productName.fontFamily, 'CormorantGaramond');
    expect(AppText.button.fontFamily, 'DMSans');
    expect(AppText.price.fontFamily, 'DMSans');
    expect(AppText.price.fontWeight, FontWeight.w700);
    expect(AppText.price.fontVariations, contains(const FontVariation('wght', 700)));
  });

  test('primary buttons are pills at least 48 px tall', () {
    final style = AppTheme.light().filledButtonTheme.style!;
    expect(style.shape!.resolve({}), isA<StadiumBorder>());
    expect(style.minimumSize!.resolve({})!.height, greaterThanOrEqualTo(48));
    expect(AppTheme.light().outlinedButtonTheme.style!.shape!.resolve({}), isA<StadiumBorder>());
  });

  for (final (name, theme) in [('light', AppTheme.light()), ('dark', AppTheme.dark())]) {
    test('$name: text and button pairs pass WCAG AA', () {
      final s = theme.colorScheme;
      expect(_ratio(s.onPrimary, s.primary), greaterThanOrEqualTo(4.5));
      expect(_ratio(s.onSurface, theme.scaffoldBackgroundColor), greaterThanOrEqualTo(4.5));
      expect(_ratio(s.onSurface, s.surface), greaterThanOrEqualTo(4.5));
      expect(_ratio(theme.textTheme.bodySmall!.color!, theme.scaffoldBackgroundColor), greaterThanOrEqualTo(4.5));
      expect(_ratio(s.onError, s.error), greaterThanOrEqualTo(4.5));
    });
  }
}
