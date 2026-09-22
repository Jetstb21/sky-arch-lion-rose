export const VERT_SRC = `#version 300 es
const vec2 POS[3] = vec2[3](
  vec2(-1.0, -1.0),
  vec2( 3.0, -1.0),
  vec2(-1.0,  3.0)
);
void main() {
  gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
}
`;

export const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform vec2 uCenterX;
uniform vec2 uCenterY;
uniform vec2 uScale;
uniform int uMaxIter;
uniform int uUseDouble;
uniform int uPalette;
uniform float uColorScale;

out vec4 fragColor;

const float PI2 = 6.28318530718;
const float BAILOUT = 256.0;
const vec3 INSIDE = vec3(0.0314, 0.0314, 0.0392);

vec2 quickTwoSum(float a, float b) {
  float s = a + b;
  return vec2(s, b - (s - a));
}

vec2 twoSum(float a, float b) {
  float s = a + b;
  float v = s - a;
  return vec2(s, (a - (s - v)) + (b - v));
}

vec2 splitF(float a) {
  float t = a * 4097.0;
  float hi = t - (t - a);
  return vec2(hi, a - hi);
}

vec2 twoProd(float a, float b) {
  float p = a * b;
  vec2 as = splitF(a);
  vec2 bs = splitF(b);
  float err = ((as.x * bs.x - p) + as.x * bs.y + as.y * bs.x) + as.y * bs.y;
  return vec2(p, err);
}

vec2 add64(vec2 a, vec2 b) {
  vec2 s = twoSum(a.x, b.x);
  s.y += a.y + b.y;
  return quickTwoSum(s.x, s.y);
}

vec2 mul64(vec2 a, vec2 b) {
  vec2 p = twoProd(a.x, b.x);
  p.y += a.x * b.y + a.y * b.x;
  return quickTwoSum(p.x, p.y);
}

vec2 mul64f(vec2 a, float b) {
  vec2 p = twoProd(a.x, b);
  p.y += a.y * b;
  return quickTwoSum(p.x, p.y);
}

vec3 pal(float t, int mode) {
  if (mode == 1) {
    // Glacier — steel into ice
    vec3 a = vec3(0.22, 0.28, 0.36);
    vec3 b = vec3(0.42, 0.40, 0.38);
    vec3 c = vec3(1.00, 0.85, 0.70);
    vec3 d = vec3(0.15, 0.22, 0.35);
    return a + b * cos(PI2 * (c * t + d));
  }
  if (mode == 2) {
    // Ink — near-monochrome with a warm lift
    vec3 a = vec3(0.22, 0.21, 0.20);
    vec3 b = vec3(0.38, 0.36, 0.32);
    vec3 c = vec3(1.00, 0.95, 0.80);
    vec3 d = vec3(0.05, 0.08, 0.12);
    return a + b * cos(PI2 * (c * t + d));
  }
  // Ember — gold banding, teal shadows
  vec3 a = vec3(0.28, 0.22, 0.16);
  vec3 b = vec3(0.48, 0.38, 0.26);
  vec3 c = vec3(1.00, 0.88, 0.62);
  vec3 d = vec3(0.08, 0.16, 0.28);
  return a + b * cos(PI2 * (c * t + d));
}

vec3 shade(float smoothIter) {
  if (smoothIter < 0.0) return INSIDE;
  float t = log(1.0 + smoothIter) * uColorScale;
  vec3 col = pal(t, uPalette);
  col = max(col, vec3(0.0));
  // Keep interior-adjacent bands from blowing out
  col *= 0.92;
  return pow(col, vec3(0.92));
}

float escapeFloat(vec2 c, int maxIter) {
  vec2 z = vec2(0.0);
  for (int i = 0; i < 2048; i++) {
    if (i >= maxIter) break;
    float x2 = z.x * z.x;
    float y2 = z.y * z.y;
    float mag2 = x2 + y2;
    if (mag2 > BAILOUT) {
      float logzn = log(mag2) * 0.5;
      float nu = log(logzn / log(2.0)) / log(2.0);
      return float(i) + 1.0 - nu;
    }
    z = vec2(x2 - y2, 2.0 * z.x * z.y) + c;
  }
  return -1.0;
}

float escapeDouble(vec2 cr, vec2 ci, int maxIter) {
  vec2 zr = vec2(0.0);
  vec2 zi = vec2(0.0);
  for (int i = 0; i < 2048; i++) {
    if (i >= maxIter) break;
    vec2 zr2 = mul64(zr, zr);
    vec2 zi2 = mul64(zi, zi);
    float mag2 = zr2.x + zi2.x;
    if (mag2 > BAILOUT) {
      float logzn = log(mag2) * 0.5;
      float nu = log(logzn / log(2.0)) / log(2.0);
      return float(i) + 1.0 - nu;
    }
    vec2 zrzi = mul64(zr, zi);
    zr = add64(add64(zr2, vec2(-zi2.x, -zi2.y)), cr);
    zi = add64(add64(zrzi, zrzi), ci);
  }
  return -1.0;
}

void main() {
  float minRes = min(uResolution.x, uResolution.y);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / (0.5 * minRes);

  float t;
  if (uUseDouble == 1) {
    vec2 cr = add64(uCenterX, mul64f(uScale, uv.x));
    vec2 ci = add64(uCenterY, mul64f(uScale, uv.y));
    t = escapeDouble(cr, ci, uMaxIter);
  } else {
    vec2 c = vec2(uCenterX.x, uCenterY.x) + uv * uScale.x;
    t = escapeFloat(c, uMaxIter);
  }

  vec3 col = shade(t);
  // Quantize dither — hides banding in smooth gradients
  float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (dither - 0.5) / 255.0;
  fragColor = vec4(col, 1.0);
}
`;
