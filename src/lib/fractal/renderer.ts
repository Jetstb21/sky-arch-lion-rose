import { FRAG_SRC, VERT_SRC } from "./shaders";
import { splitDouble, type FractalView } from "./presets";

export type RenderQuality = "preview" | "full";

type Uniforms = {
  resolution: WebGLUniformLocation | null;
  centerX: WebGLUniformLocation | null;
  centerY: WebGLUniformLocation | null;
  scale: WebGLUniformLocation | null;
  maxIter: WebGLUniformLocation | null;
  useDouble: WebGLUniformLocation | null;
  palette: WebGLUniformLocation | null;
  colorScale: WebGLUniformLocation | null;
};

function compile(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Could not create shader");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? "compile failed";
    gl.deleteShader(shader);
    throw new Error(log);
  }
  return shader;
}

export class MandelbrotRenderer {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private uniforms: Uniforms;
  private disposed = false;
  palette = 0;
  colorScale = 0.52;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    if (!gl) throw new Error("WebGL2 is not available in this browser.");
    this.gl = gl;

    const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const program = gl.createProgram();
    if (!program) throw new Error("Could not create program");
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program) ?? "link failed";
      gl.deleteProgram(program);
      throw new Error(log);
    }
    this.program = program;

    const vao = gl.createVertexArray();
    if (!vao) throw new Error("Could not create VAO");
    this.vao = vao;

    gl.useProgram(program);
    this.uniforms = {
      resolution: gl.getUniformLocation(program, "uResolution"),
      centerX: gl.getUniformLocation(program, "uCenterX"),
      centerY: gl.getUniformLocation(program, "uCenterY"),
      scale: gl.getUniformLocation(program, "uScale"),
      maxIter: gl.getUniformLocation(program, "uMaxIter"),
      useDouble: gl.getUniformLocation(program, "uUseDouble"),
      palette: gl.getUniformLocation(program, "uPalette"),
      colorScale: gl.getUniformLocation(program, "uColorScale"),
    };
  }

  resize(cssW: number, cssH: number, quality: RenderQuality): void {
    if (this.disposed) return;
    const dpr =
      quality === "preview"
        ? Math.min(window.devicePixelRatio || 1, 1) * 0.45
        : Math.min(window.devicePixelRatio || 1, 2);
    let bw = Math.max(1, Math.round(cssW * dpr));
    let bh = Math.max(1, Math.round(cssH * dpr));
    const maxPix = quality === "preview" ? 4e5 : 2.2e6;
    const pix = bw * bh;
    if (pix > maxPix) {
      const s = Math.sqrt(maxPix / pix);
      bw = Math.max(1, Math.round(bw * s));
      bh = Math.max(1, Math.round(bh * s));
    }
    const canvas = this.canvas;
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
      this.gl.viewport(0, 0, bw, bh);
    }
  }

  render(view: FractalView, quality: RenderQuality): void {
    if (this.disposed) return;
    const gl = this.gl;
    const [cxHi, cxLo] = splitDouble(view.cx);
    const [cyHi, cyLo] = splitDouble(view.cy);
    const [scHi, scLo] = splitDouble(view.scale);
    const iterations =
      quality === "preview" ? Math.min(view.iterations, 280) : view.iterations;
    const useDouble = view.scale < 4e-5 ? 1 : 0;

    gl.useProgram(this.program);
    gl.bindVertexArray(this.vao);
    gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
    gl.uniform2f(this.uniforms.centerX, cxHi, cxLo);
    gl.uniform2f(this.uniforms.centerY, cyHi, cyLo);
    gl.uniform2f(this.uniforms.scale, scHi, scLo);
    gl.uniform1i(this.uniforms.maxIter, iterations);
    gl.uniform1i(this.uniforms.useDouble, useDouble);
    gl.uniform1i(this.uniforms.palette, this.palette);
    gl.uniform1f(this.uniforms.colorScale, this.colorScale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.program);
    const ext = gl.getExtension("WEBGL_lose_context");
    ext?.loseContext();
  }
}
