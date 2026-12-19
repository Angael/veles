import { useEffect, useRef } from 'react';
import css from './AppFrame.module.css';

// Adapted from React Bits Light Rays by David Haz (see LightRays.LICENSE.md).
// https://reactbits.dev/backgrounds/light-rays
const VERTEX = `#version 300 es
const vec2 corners[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main() {
  gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
}`;

// Angular positions and half-widths keep the composition balanced as each beam wanders.
const beams = [
  [0.34, 0.06],
  [0.405, 0.04],
  [0.48, 0.067],
  [0.555, 0.042],
  [0.605, 0.056],
  [0.676, 0.036],
  [0.724, 0.062],
  [0.79, 0.046],
  [0.835, 0.032],
  [0.883, 0.055],
  [0.94, 0.05],
] as const;

function randomValue(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
}

// Interpolate independent, staggered targets without changing direction abruptly.
function wander(seed: number, time: number) {
  const position = time + randomValue(seed);
  const step = Math.floor(position);
  const fraction = position - step;
  const start = randomValue(seed + step);
  const end = randomValue(seed + step + 1);
  return start + (end - start) * fraction * fraction * (3 - 2 * fraction);
}

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec3 uBeams[${beams.length}];
out vec4 fragColor;
void main() {
  vec2 coord = gl_FragCoord.xy / uResolution;
  // Place the source beyond the upper left corner. Only the slanted shafts enter the page.
  float depth = 1.0 - coord.y;
  vec2 delta = vec2(coord.x + 0.48, depth + 0.68);
  float angle = normalize(delta).x;
  float envelope = (1.0 - smoothstep(0.0, 1.0, depth)) * (1.0 - smoothstep(0.48, 1.32, coord.x));
  float light = 0.0;
  for (int i = 0; i < ${beams.length}; i++) {
    vec3 beam = uBeams[i];
    float distanceFromCenter = abs(angle - beam.x);
    light += beam.z * (1.0 - smoothstep(0.0, beam.y, distanceFromCenter));
  }
  // Soften overlapping highlights and scatter the shafts into the ambient fill.
  float contrast = 1.0 - smoothstep(0.08, 0.85, depth);
  float alpha = envelope * (0.036 + contrast * 0.071 * (1.0 - exp(-light)));
  vec3 tint = mix(vec3(0.36, 0.78, 0.98), vec3(0.51, 0.54, 1.0), coord.x);
  fragColor = vec4(tint * alpha, alpha);
}`;

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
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

/** Animate the rays only while visible. Draw once for reduced motion. Returns cleanup, or null if setup fails. */
function startRays(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const program = link(gl);
  if (!program) return null;
  gl.useProgram(program);
  gl.uniform2f(gl.getUniformLocation(program, 'uResolution'), canvas.width, canvas.height);
  const beamLocation = gl.getUniformLocation(program, 'uBeams[0]');
  const values = new Float32Array(beams.length * 3);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer: number | undefined;
  let elapsed = 0;
  let lastFrame = 0;
  const draw = () => {
    const t = reduced.matches ? 0 : elapsed;
    const phase = t + 0.95 * (1 - Math.exp(-2 * t));
    // Calculate motion once per beam per frame, outside the fragment shader.
    beams.forEach(([center, width], i) => {
      const seed = i * 19.37 + 3;
      const drift = wander(seed, phase * (0.32 + 0.28 * randomValue(seed + 2)));
      const intensity = wander(seed + 7.53, phase * (0.4 + 0.36 * randomValue(seed + 5)));
      values[i * 3] = center + (drift - 0.5) * 0.052;
      values[i * 3 + 1] = width;
      values[i * 3 + 2] = 0.14 + 1.45 * intensity;
    });
    gl.uniform3fv(beamLocation, values);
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
  const observer = new IntersectionObserver((entries) => {
    visible = entries.at(-1)?.isIntersecting ?? false;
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
}

/**
 * Render the rays, and hide the canvas while its WebGL context is lost.
 * Mobile browsers drop GPU contexts (e.g. after backgrounding); Chrome then paints the lost
 * canvas as an opaque white box with a sad-face icon over the page.
 */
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
    let stop: (() => void) | null = null;
    const start = () => {
      stop = startRays(canvas, gl);
      canvas.style.visibility = stop ? '' : 'hidden';
    };
    const onLost = (event: Event) => {
      // Ask the browser to restore the context instead of keeping the lost placeholder.
      event.preventDefault();
      stop?.();
      stop = null;
      canvas.style.visibility = 'hidden';
    };
    start();
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', start);
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', start);
      stop?.();
    };
  }, []);
  return (
    <div aria-hidden='true' className={css.rays}>
      <canvas ref={ref} width={400} height={200} />
    </div>
  );
}
