"use client";
import { useEffect, useRef } from "react";

// Slow, grainy, domain-warped gradient. Falls back to the CSS gradient
// on the parent if WebGL is unavailable; renders one still frame when the
// visitor prefers reduced motion; pauses while off-screen.
const FRAG = `
precision highp float;
uniform vec2 r;
uniform float t;
uniform vec3 c0, c1, c2, c3, c4;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),u.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/r;
 vec2 p=uv*vec2(r.x/r.y,1.)*1.6;
 float s=t*.035;
 vec2 q=vec2(fbm(p+s),fbm(p+vec2(5.2,1.3)-s));
 vec2 w=vec2(fbm(p+3.5*q+vec2(1.7,9.2)+s*1.4),fbm(p+3.5*q+vec2(8.3,2.8)-s));
 float f=fbm(p+3.*w);
 float y=uv.y+(f-.5)*.55;
 vec3 col=mix(c0,c1,smoothstep(.05,.45,y));
 col=mix(col,c2,smoothstep(.35,.7,f+uv.x*.25));
 col=mix(col,c3,smoothstep(.62,.95,f*w.x+uv.y*.35));
 col=mix(col,c4,smoothstep(.72,1.,length(w)*.75)*.55);
 col*=.82+.25*smoothstep(1.2,.2,length(uv-vec2(.55,.35)));
 col+=(h(gl_FragCoord.xy+fract(t))-.5)*.06;
 gl_FragColor=vec4(col,1.);
}`;
const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export const palettes = {
  ember: ["#0e1016", "#1d2233", "#a94423", "#f08a5a", "#f6d8b4"],
  dusk: ["#141824", "#2a3557", "#6f5aa8", "#f0a27a", "#f6e3c8"],
  smoke: ["#070708", "#120d1c", "#3a1d5c", "#7b3f93", "#d8b4e6"],
  bloom: ["#04060c", "#0a1838", "#1b3fa6", "#4d7bff", "#d6e4ff"],
  coral: ["#160b0a", "#4a1712", "#c2412a", "#ff8f6b", "#ffe1cf"],
  sea: ["#061212", "#0d3436", "#1f7a74", "#7fd3c0", "#eef6e6"],
};

export default function Shader({
  palette = "ember",
  className = "",
}: {
  palette?: keyof typeof palettes;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    const vert = sh(gl.VERTEX_SHADER, VERT);
    const frag = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!prog || !vert || !frag) return;
    gl.attachShader(prog, vert);
    gl.attachShader(prog, frag);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    (palettes[palette] || palettes.ember).forEach((c, i) =>
      gl.uniform3fv(gl.getUniformLocation(prog, "c" + i), hex(c)),
    );

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0,
      visible = true,
      start = performance.now() - 40000;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5) * 0.6;
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uR, w, h);
    };
    const draw = (now: number) => {
      size();
      gl.uniform1f(uT, (now - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.ready = "1";
      if (!still && visible) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    const ro = new ResizeObserver(() => still && draw(performance.now()));
    ro.observe(canvas);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, [palette]);
  return (
    <canvas ref={ref} className={"shader " + className} aria-hidden="true" />
  );
}
