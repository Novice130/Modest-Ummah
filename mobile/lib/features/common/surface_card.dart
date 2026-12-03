import 'package:flutter/material.dart';
import '../../core/theme/palette.dart';

/// One white panel on the tinted page.
///
/// Every card surface in the app is this widget, so the product page, the
/// grid cell and the sections below them share one radius, one border and one
/// fill — that repetition is what makes the screens read as one store.
class SurfaceCard extends StatelessWidget {
  const SurfaceCard({
    super.key,
    required this.child,
    this.padding,
    this.margin = const EdgeInsets.fromLTRB(10, 0, 10, 10),
    this.radius = 16,
    this.clip = false,
    this.onTap,
    this.color,
  });

  final Widget child;
  final EdgeInsetsGeometry? padding;
  final EdgeInsetsGeometry margin;
  final double radius;

  /// Clip the contents to the radius. Needed whenever a photograph runs to
  /// the card's edge; skipped otherwise, since clipping costs a layer.
  final bool clip;

  final VoidCallback? onTap;

  /// Fill; defaults to the theme surface. Summaries use the blush `raised`.
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final isDark = theme.brightness == Brightness.dark;
    final borderRadius = BorderRadius.circular(radius);

    final card = Container(
      margin: margin,
      padding: padding,
      clipBehavior: clip ? Clip.antiAlias : Clip.none,
      decoration: BoxDecoration(
        color: color ?? theme.colorScheme.surface,
        borderRadius: borderRadius,
        border: Border.all(color: isDark ? Brand.hairlineDark : Brand.hairline),
      ),
      child: child,
    );

    if (onTap == null) return card;

    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: card,
    );
  }
}

/// The page colour the cards sit on (blush cream / plum-black).
Color pageBackdrop(BuildContext context) =>
    Theme.of(context).brightness == Brightness.dark ? Brand.pageDark : Brand.page;

/// Sale price and "% off" text: plum, or light rose gold in dark mode.
Color saleColor(BuildContext context) => Theme.of(context).colorScheme.primary;

/// Soft blush behind sale badges and promise strips.
Color saleTint(BuildContext context) =>
    Theme.of(context).brightness == Brightness.dark ? Brand.raisedDark : Brand.raised;
