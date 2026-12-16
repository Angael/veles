import { useEffect, useRef } from 'react';
import css from './AppFrame.module.css';

// Adapted from React Bits Light Rays by David Haz (see LightRays.LICENSE.md).
// https://reactbits.dev/backgrounds/light-rays
const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
out vec4 fragColor;
const float uSharpness = 0.68;
const float uDensity = 3.2;

float shape(float strength, float width) {
  float edge = max(mix(0.5, 0.08, uSharpness), width);
  return mix(strength, smoothstep(0.62 - edge, 0.62 + edge, strength), uSharpness);
}

void main() {
  vec2 coord = gl_FragCoord.xy / uResolution;
  // Place the source beyond the upper left corner. Only the slanted shafts enter the page.
  float depth = 1.0 - coord.y;
  vec2 delta = vec2(coord.x + 0.48, depth + 0.68);
  float angle = normalize(delta).x;
  float slope = fwidth(angle);
  float envelope = (1.0 - smoothstep(0.0, 1.0, depth)) * (1.0 - smoothstep(0.48, 1.32, coord.x));
  float phaseA = angle * 36.2214 * uDensity + uTime * 1.5;
  float phaseB = -angle * 21.11349 * uDensity + uTime * 1.5;
  float phaseC = angle * 22.3991 * uDensity + uTime * 1.1;
  float phaseD = -angle * 18.0234 * uDensity + uTime * 1.1;
  float strengthA = clamp(0.75 + 0.15 * sin(phaseA) + 0.2 * cos(phaseB), 0.0, 1.0);
  float strengthB = clamp(0.75 + 0.15 * sin(phaseC) + 0.2 * cos(phaseD), 0.0, 1.0);
  float widthA = abs(0.15 * 36.2214 * cos(phaseA) + 0.2 * 21.11349 * sin(phaseB)) * uDensity * slope;
  float widthB = abs(0.15 * 22.3991 * cos(phaseC) + 0.2 * 18.0234 * sin(phaseD)) * uDensity * slope;
  float light = envelope * (0.5 * shape(strengthA, widthA) + 0.4 * shape(strengthB, widthB));
  float alpha = light * light * 0.155;
  vec3 tint = mix(vec3(0.36, 0.78, 0.98), vec3(0.51, 0.54, 1.0), coord.x);
  fragColor = vec4(tint * alpha, alpha);
}`;

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
};

const link = (gl: WebGL2RenderingContext) => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = vertex && fragment ? gl.createProgram() : null;
  if (!vertex || !fragment || !program) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
};

/** Render a low-resolution beam only while the top of the page is visible. */
export function LightRays() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext('webgl2', {
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!canvas || !gl) return;
    const program = link(gl);
    if (!program) return;
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), canvas.width, canvas.height);
    const time = gl.getUniformLocation(program, 'uTime');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let timer: number | undefined;
    let phase = 1.6;
    function update() {
      window.clearInterval(timer);
      if (!visible || document.hidden) return;
      draw();
      if (!reduced.matches)
        timer = window.setInterval(() => {
          phase += 0.008;
          draw();
        }, 100);
    }
    const draw = () => {
      gl.uniform1f(time, phase);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      update();
    });
    observer.observe(canvas);
    reduced.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
      reduced.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', update);
      gl.deleteProgram(program);
    };
  }, []);
  return <canvas aria-hidden='true' ref={ref} className={css.rays} width={800} height={400} />;
}
