import 'package:flutter/material.dart';

import '../theme.dart';
import 'brand_mark.dart';

/// The AVANILANDS logo as on the website: the symbol, then "AVANI" (white on
/// dark green, forest green on light) and "LANDS" in gold, with a line under it.
class BrandLockup extends StatelessWidget {
  const BrandLockup({
    super.key,
    required this.subtitle,
    this.onDark = false,
    this.markSize = 38,
    this.fontSize = 18,
  });

  /// The line under the name (the tagline, or "Admin panel").
  final String subtitle;
  final bool onDark;
  final double markSize;
  final double fontSize;

  /// The brand tagline (same as the website).
  static const tagline = 'Find Your Space. Build Your Future.';

  @override
  Widget build(BuildContext context) {
    final name = TextStyle(
      fontSize: fontSize,
      fontWeight: FontWeight.w800,
      letterSpacing: 0.4,
      height: 1.05,
    );
    return Semantics(
      label: 'AVANILANDS',
      excludeSemantics: true,
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          BrandMark(size: markSize, onDark: onDark),
          const SizedBox(width: 10),
          // Flexible: in the narrow sidebar the tagline wraps instead of overflowing.
          Flexible(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text.rich(
                  TextSpan(
                    children: [
                      TextSpan(
                        text: 'AVANI',
                        style: name.copyWith(
                          color: onDark ? Colors.white : BrandColors.forest,
                        ),
                      ),
                      TextSpan(
                        text: 'LANDS',
                        style: name.copyWith(
                          color: onDark ? BrandColors.gold : BrandColors.sand,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 3),
                Text(
                  subtitle,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: TextStyle(
                    fontSize: 11,
                    letterSpacing: 0.3,
                    color: onDark
                        ? Colors.white.withValues(alpha: 0.7)
                        : BrandColors.muted,
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
