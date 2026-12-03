import 'package:flutter/material.dart';
import 'package:flutter/cupertino.dart';
import 'package:flutter/services.dart';
import 'palette.dart';

/// Cormorant Garamond for headings and product names, DM Sans for everything
/// functional (prices and buttons are never serif). Both are variable fonts:
/// each style sets `fontVariations` as well as `fontWeight`, because not every
/// platform maps `fontWeight` onto the `wght` axis by itself.
abstract final class AppText {
  static const _serif = 'CormorantGaramond';
  static const _sans = 'DMSans';

  static const display = TextStyle(
    fontFamily: _serif,
    fontSize: 36,
    height: 1.05,
    fontWeight: FontWeight.w500,
    fontVariations: [FontVariation('wght', 500)],
  );

  static const heading = TextStyle(
    fontFamily: _serif,
    fontSize: 28,
    height: 1.15,
    fontWeight: FontWeight.w600,
    fontVariations: [FontVariation('wght', 600)],
  );

  static const productName = TextStyle(
    fontFamily: _serif,
    fontSize: 18,
    height: 1.2,
    fontWeight: FontWeight.w600,
    fontVariations: [FontVariation('wght', 600)],
  );

  static const body = TextStyle(
    fontFamily: _sans,
    fontSize: 15,
    height: 1.5,
    fontWeight: FontWeight.w400,
    fontVariations: [FontVariation('wght', 400)],
  );

  static const bodySmall = TextStyle(
    fontFamily: _sans,
    fontSize: 13,
    height: 1.45,
    fontWeight: FontWeight.w400,
    fontVariations: [FontVariation('wght', 400)],
  );

  static const price = TextStyle(
    fontFamily: _sans,
    fontSize: 15,
    fontWeight: FontWeight.w700,
    fontVariations: [FontVariation('wght', 700)],
  );

  /// Category labels, section eyebrows.
  static const overline = TextStyle(
    fontFamily: _sans,
    fontSize: 11,
    height: 1.2,
    fontWeight: FontWeight.w700,
    fontVariations: [FontVariation('wght', 700)],
    letterSpacing: 1.6,
  );

  static const button = TextStyle(
    fontFamily: _sans,
    fontSize: 15,
    fontWeight: FontWeight.w700,
    fontVariations: [FontVariation('wght', 700)],
    letterSpacing: 0.2,
  );
}

abstract final class AppTheme {
  static ThemeData light() => _build(Brightness.light);
  static ThemeData dark() => _build(Brightness.dark);

  static ThemeData _build(Brightness brightness) {
    final isDark = brightness == Brightness.dark;

    final background = isDark ? Brand.pageDark : Brand.page;
    final surface = isDark ? Brand.surfaceDark : Brand.surface;
    final raised = isDark ? Brand.raisedDark : Brand.raised;
    final ink = isDark ? Brand.inkDark : Brand.ink;
    final muted = isDark ? Brand.inkMutedDark : Brand.inkMuted;
    final hairline = isDark ? Brand.hairlineDark : Brand.hairline;
    final primary = isDark ? Brand.primaryDark : Brand.plum;
    final onPrimary = isDark ? Brand.ink : Colors.white;
    final focus = isDark ? Brand.roseGold : Brand.roseGoldDeep;
    final error = isDark ? Brand.errorDark : Brand.error;
    final onError = isDark ? Brand.ink : Colors.white;

    final scheme = ColorScheme(
      brightness: brightness,
      primary: primary,
      onPrimary: onPrimary,
      secondary: Brand.roseGold,
      onSecondary: Brand.ink,
      secondaryContainer: raised,
      onSecondaryContainer: ink,
      surfaceContainerHighest: raised,
      error: error,
      onError: onError,
      surface: surface,
      onSurface: ink,
      onSurfaceVariant: muted,
      outline: muted,
      outlineVariant: hairline,
    );

    const pill = StadiumBorder();

    return ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: scheme,
      scaffoldBackgroundColor: background,
      fontFamily: 'DMSans',
      splashFactory: NoSplash.splashFactory,
      highlightColor: Colors.transparent,

      appBarTheme: AppBarTheme(
        backgroundColor: background,
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
        foregroundColor: ink,
        titleTextStyle: AppText.overline.copyWith(color: ink, fontSize: 12),
        systemOverlayStyle:
            isDark ? SystemUiOverlayStyle.light : SystemUiOverlayStyle.dark,
      ),

      dividerTheme: DividerThemeData(color: hairline, thickness: 1, space: 1),

      textTheme: TextTheme(
        displayLarge: AppText.display.copyWith(color: ink),
        headlineMedium: AppText.heading.copyWith(color: ink),
        titleMedium: AppText.productName.copyWith(color: ink),
        bodyMedium: AppText.body.copyWith(color: ink),
        bodySmall: AppText.bodySmall.copyWith(color: muted),
        labelSmall: AppText.overline.copyWith(color: muted),
      ),

      // One filled plum pill per screen; everything else outlined or text.
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: onPrimary,
          disabledBackgroundColor: hairline,
          disabledForegroundColor: muted,
          minimumSize: const Size.fromHeight(52),
          shape: pill,
          textStyle: AppText.button,
        ),
      ),

      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: ink,
          minimumSize: const Size.fromHeight(52),
          side: BorderSide(color: ink, width: 1.5),
          shape: pill,
          textStyle: AppText.button,
        ),
      ),

      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: isDark ? Brand.primaryDark : Brand.plum,
          minimumSize: const Size(44, 44),
          textStyle: AppText.button.copyWith(fontSize: 14),
        ),
      ),

      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: surface,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: muted.withValues(alpha: 0.6)),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: muted.withValues(alpha: 0.6)),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: focus, width: 2),
        ),
        labelStyle: AppText.bodySmall.copyWith(color: muted),
      ),

      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: isDark ? Brand.inkDark : Brand.ink,
        contentTextStyle: AppText.bodySmall.copyWith(color: isDark ? Brand.ink : Colors.white),
        actionTextColor: isDark ? Brand.plum : Brand.primaryDark,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),

      bottomNavigationBarTheme: BottomNavigationBarThemeData(
        backgroundColor: background,
        selectedItemColor: primary,
        unselectedItemColor: muted,
        selectedLabelStyle: AppText.overline.copyWith(fontSize: 10),
        unselectedLabelStyle: AppText.overline.copyWith(fontSize: 10),
        type: BottomNavigationBarType.fixed,
        elevation: 0,
      ),

      // iOS swipe-back on every pushed route.
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: <TargetPlatform, PageTransitionsBuilder>{
          TargetPlatform.iOS: CupertinoPageTransitionsBuilder(),
          TargetPlatform.android: CupertinoPageTransitionsBuilder(),
        },
      ),
    );
  }
}
