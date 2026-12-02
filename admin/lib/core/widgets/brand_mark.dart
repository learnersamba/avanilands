import 'package:flutter/material.dart';

/// The AVANILANDS symbol: the architectural "A" with the gold swoosh — the
/// same drawing as the website logo (web/src/components/brand/brand-mark.tsx).
/// It reads on both light and dark backgrounds; [onDark] is kept so existing
/// callers don't change.
class BrandMark extends StatelessWidget {
  const BrandMark({super.key, this.size = 36, this.onDark = false});

  final double size;
  final bool onDark;

  @override
  Widget build(BuildContext context) => Semantics(
    excludeSemantics: true,
    child: CustomPaint(size: Size.square(size), painter: const _MarkPainter()),
  );
}

class _MarkPainter extends CustomPainter {
  const _MarkPainter();

  // The website SVG's viewBox: x 16–182, y 14–164.
  static const _left = 16.0, _top = 14.0, _width = 166.0, _height = 150.0;

  @override
  void paint(Canvas canvas, Size size) {
    final scale = size.width / _width;
    canvas.save();
    // Centre the (slightly wider than tall) drawing in the square.
    canvas.translate(0, (size.height - _height * scale) / 2);
    canvas.scale(scale);
    canvas.translate(-_left, -_top);

    final leftLeg = Path()
      ..moveTo(100, 16)
      ..lineTo(100, 60)
      ..lineTo(63, 141)
      ..lineTo(33, 148)
      ..close();
    final rightLeg = Path()
      ..moveTo(100, 16)
      ..lineTo(170, 157)
      ..lineTo(141, 157)
      ..lineTo(100, 60)
      ..close();
    final swoosh = Path()
      ..moveTo(18, 161)
      ..quadraticBezierTo(114, 160, 180, 60)
      ..quadraticBezierTo(96, 126, 18, 161)
      ..close();

    canvas.drawPath(
      leftLeg,
      _fill(leftLeg, Alignment.topCenter, Alignment.bottomCenter, const [
        Color(0xFF6CC24A),
        Color(0xFF2E7D32),
      ]),
    );
    canvas.drawPath(
      rightLeg,
      _fill(rightLeg, Alignment.topCenter, Alignment.bottomCenter, const [
        Color(0xFF3F9A3A),
        Color(0xFF1F6326),
      ]),
    );
    canvas.drawPath(
      swoosh,
      _fill(
        swoosh,
        Alignment.bottomLeft,
        Alignment.topRight,
        const [Color(0xFFB8921F), Color(0xFFD4AF37), Color(0xFFF2D675)],
        stops: const [0, 0.45, 1],
      ),
    );
    canvas.restore();
  }

  /// A gradient over the shape's own bounds, like SVG's default
  /// gradientUnits="objectBoundingBox".
  Paint _fill(
    Path path,
    Alignment begin,
    Alignment end,
    List<Color> colors, {
    List<double>? stops,
  }) => Paint()
    ..isAntiAlias = true
    ..shader = LinearGradient(
      begin: begin,
      end: end,
      colors: colors,
      stops: stops,
    ).createShader(path.getBounds());

  @override
  bool shouldRepaint(_MarkPainter old) => false;
}
