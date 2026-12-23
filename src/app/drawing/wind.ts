import { Box } from '../core/motion';

const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

/** Mueve solo la hierba, la bufanda y la túnica, y añade partículas arrastradas por el viento. */
const FRAGMENT = `precision highp float;
uniform sampler2D image;
uniform vec2 view;
uniform vec4 box;
uniform float time, gust, zoom;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 pixel = vec2(gl_FragCoord.x, view.y - gl_FragCoord.y);
  vec2 focus = vec2(.6, .56);
  vec2 uv = focus + ((pixel - box.xy) / box.zw - focus) / zoom;
  vec2 move = vec2(0.);
  float force = .75 + gust;

  float breeze = sin(uv.x * 5. + time * 1.1) * .5 + sin(uv.x * 13. + time * 2.3) * .3
    + sin(uv.x * 31. + uv.y * 9. + time * 3.7) * .2;
  float grass = smoothstep(.69, 1., uv.y);
  move += grass * breeze * force * vec2(.013, .004);

  float scarf = smoothstep(.61, .36, uv.x) * smoothstep(.27, .35, uv.y) * smoothstep(.56, .47, uv.y);
  move.y += scarf * (sin(uv.x * 26. + time * 4.2) * .017 + sin(uv.x * 57. + time * 6.6) * .004) * force;
  move.x += scarf * sin(time * 2.1 + uv.x * 14.) * .006 * force;

  float robe = smoothstep(.56, .45, uv.x) * smoothstep(.42, .47, uv.x)
    * smoothstep(.56, .62, uv.y) * smoothstep(.76, .68, uv.y);
  move.y += robe * sin(uv.x * 40. + time * 4.) * .006 * force;

  vec3 color = texture2D(image, clamp(uv + move, .001, .999)).rgb * smoothstep(0., .2, uv.y);

  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    float cell = box.w / 12. * (.55 + layer * .45);
    vec2 drift = vec2(
      pixel.x + time * (40. + layer * 55.) * (1. + gust * .5) + layer * 91.,
      pixel.y - time * (12. + layer * 9.) - sin(time * .7 + layer + pixel.x * .004) * 14.);
    vec2 id = floor(drift / cell);
    float chance = hash(id + layer * 17.);
    if (chance > .86) {
      vec2 center = (vec2(hash(id + 3.), hash(id + 7.)) - .5) * .7;
      float radius = cell * (.012 + .03 * hash(id + 9.));
      float dotShape = smoothstep(radius, radius * .35, length((fract(drift / cell) - .5 - center) * cell));
      vec3 tint = chance > .975 ? vec3(1., .33, .2) : vec3(.9, .89, .86);
      color += dotShape * tint * (.45 + .55 * hash(id + 5.)) * smoothstep(1.02, .75, uv.y);
    }
  }
  gl_FragColor = vec4(max(color, vec3(.0196)), 1.);
}`;

export interface Wind {
  resize(width: number, height: number, box: Box, quality: number): void;
  draw(seconds: number, gust: number, zoom: number): void;
  destroy(): void;
}

/** Devuelve `null` si el navegador no tiene WebGL: entonces se queda la imagen normal. */
export function createWind(canvas: HTMLCanvasElement, image: HTMLImageElement): Wind | null {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const [view, box, time, gust, zoom] = ['view', 'box', 'time', 'gust', 'zoom'].map(uniform);

  return {
    resize(width, height, area, quality) {
      const density = Math.min(devicePixelRatio || 1, 1.5) * quality;
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(view, canvas.width, canvas.height);
      const { left, top, width: w, height: h } = area;
      gl.uniform4f(box, left * density, top * density, w * density, h * density);
    },
    draw(seconds, strength, scale) {
      gl.uniform1f(time, seconds);
      gl.uniform1f(gust, strength);
      gl.uniform1f(zoom, scale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    destroy() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}
