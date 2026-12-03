import 'package:flutter/material.dart';

/// Plum & rose gold, the same tokens as the web storefront (app/globals.css,
/// docs/superpowers/specs/2026-12-03-storefront-redesign-design.md).
abstract final class Brand {
  // Light
  static const plum = Color(0xFF5A2346);
  static const plumPressed = Color(0xFF4A1C3A);

  /// Rose gold from the logo: fills, borders, icons. Never text on cream.
  static const roseGold = Color(0xFFC98B6B);

  /// Rose gold deepened to 3:1 on cream, for focus rings and input focus.
  static const roseGoldDeep = Color(0xFFA86E50);

  static const page = Color(0xFFFCF8F6);
  static const raised = Color(0xFFF4E9EC);
  static const surface = Color(0xFFFFFFFF);
  static const ink = Color(0xFF22161D);
  static const inkMuted = Color(0xFF5A4852);
  static const hairline = Color(0x1A22161D);
  static const error = Color(0xFFB3261E);
  static const success = Color(0xFF2F6B4F);

  // Dark
  static const pageDark = Color(0xFF1A1116);
  static const surfaceDark = Color(0xFF221720);
  static const raisedDark = Color(0xFF2A1C24);
  static const inkDark = Color(0xFFF6EBEF);
  static const inkMutedDark = Color(0xFFCDB7C2);

  /// Light rose gold buttons with dark text, so they still dominate on plum-black.
  static const primaryDark = Color(0xFFE2B39A);
  static const hairlineDark = Color(0x1FF6EBEF);
  static const errorDark = Color(0xFFF2B8B5);
  static const successDark = Color(0xFF8FD1AE);
}
