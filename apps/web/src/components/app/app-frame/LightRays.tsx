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
void main() {
  vec2 coord = gl_FragCoord.xy / uResolution;
  // Place the source beyond the upper left corner. Only the slanted shafts enter the page.
  float depth = 1.0 - coord.y;
  vec2 delta = vec2(coord.x + 0.48, depth + 0.68);
  float angle = normalize(delta).x;
  float envelope = (1.0 - smoothstep(0.0, 1.0, depth)) * (1.0 - smoothstep(0.48, 1.32, coord.x));
  // A slow swell changes the spacing slightly so the shafts don't move in lockstep.
  float swell = sin(angle * 21.11349 - uTime * 0.63);
  float rays = sin(angle * 82.0 + uTime + 0.65 * swell);
  float haze = cos(angle * 36.2214 - uTime * 0.47);
  // Scatter the light into a soft fill as it travels down the page.
  float contrast = 1.0 - smoothstep(0.08, 0.85, depth);
  float alpha = envelope * (0.062 + contrast * (0.029 * rays + 0.011 * haze));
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
    let elapsed = 0;
    let lastFrame = 0;
    const draw = () => {
      const t = reduced.matches ? 0 : elapsed;
      // Ease from a quick sweep into a continuous drift without a loop boundary.
      const phase = 0.65 * t + 1.45 * (1 - Math.exp(-2 * t));
      gl.uniform1f(time, phase);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    function update() {
      window.clearInterval(timer);
      if (!visible || document.hidden) return;
      draw();
      if (reduced.matches) return;
      lastFrame = performance.now();
      timer = window.setInterval(() => {
        const now = performance.now();
        elapsed += (now - lastFrame) / 1000;
        lastFrame = now;
        draw();
      }, 1000 / 24);
    }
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
  return (
    <div aria-hidden='true' className={css.rays}>
      <canvas ref={ref} width={800} height={400} />
    </div>
  );
}
