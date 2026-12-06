import 'package:flutter/material.dart';

import '../../core/theme/app_theme.dart';
import '../common/product_card.dart';
import '../common/surface_card.dart';

/// The app's version of the web home hero: copy and one plum button on the
/// left, the photo on the right fading into the blush card. No dark overlay;
/// in dark mode the photo is dimmed a little so it sits in the dark page.
///
/// The card grows with the text size (minimum height, never a fixed one), so
/// large accessibility text pushes it taller instead of clipping.
class ShopHero extends StatelessWidget {
  const ShopHero({super.key, required this.onShopAbayas});

  final VoidCallback onShopAbayas;

  static const asset = 'assets/images/hero_bg.jpg';

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final card = saleTint(context);

    return Padding(
      padding: const EdgeInsets.fromLTRB(
          ProductGrid.outerPadding, 4, ProductGrid.outerPadding, 8),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: ColoredBox(
          color: card,
          child: LayoutBuilder(
            builder: (context, constraints) {
              final photoWidth = constraints.maxWidth * 0.6;
              return Stack(
                children: [
                  Positioned(
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: photoWidth,
                    child: Image.asset(
                      asset,
                      fit: BoxFit.cover,
                      // Head near the top, figure down to the knee.
                      alignment: const Alignment(0, -0.35),
                      excludeFromSemantics: true,
                      color: isDark ? Colors.black.withValues(alpha: 0.28) : null,
                      colorBlendMode: isDark ? BlendMode.darken : null,
                    ),
                  ),
                  // Fade the photo's left edge into the card.
                  Positioned(
                    top: 0,
                    bottom: 0,
                    right: 0,
                    width: photoWidth,
                    child: DecoratedBox(
                      decoration: BoxDecoration(
                        gradient: LinearGradient(
                          colors: [card, card.withValues(alpha: 0)],
                          stops: const [0, 0.45],
                        ),
                      ),
                    ),
                  ),
                  ConstrainedBox(
                    constraints: const BoxConstraints(minHeight: 250),
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(18, 20, 0, 18),
                      child: SizedBox(
                        width: constraints.maxWidth * 0.56,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              'NEW SEASON',
                              style: AppText.overline
                                  .copyWith(color: theme.colorScheme.primary),
                            ),
                            const SizedBox(height: 8),
                            Semantics(
                              header: true,
                              child: Text(
                                'Modest pieces, made to be noticed',
                                style: AppText.display.copyWith(
                                  fontSize: 28,
                                  height: 1.05,
                                  color: theme.colorScheme.onSurface,
                                ),
                              ),
                            ),
                            const SizedBox(height: 16),
                            FilledButton(
                              onPressed: onShopAbayas,
                              child: const Text('Shop abayas'),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}
