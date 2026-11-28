/* The stationary page and static illustration also work without WebGL. */
(() => {
  'use strict';
  const hero = document.querySelector('.landscape');
  const canvas = hero.querySelector('canvas');
  const view = document.getElementById('palakkad-view');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true, ready = false, failed = false;
  let frame = 0, elapsed = 0, previous = null, gl, time;
  const art = new Image();

  const fragment = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D art;
    uniform float time;
    void main() {
      vec2 p = uv;
      float gust = sin(time*.625 - p.x*7.);
      // Bend the foreground panicles most at their tips.
      float stalk = smoothstep(.67,.93,p.x)*smoothstep(.19,.55,p.y)*(1.-smoothstep(.57,1.,p.y));
      p.x += .0045*stalk*gust;
      vec4 col = texture2D(art,p);
      float field = smoothstep(.58,.74,p.y)*(1.-smoothstep(.83,.97,p.x));
      float wave = smoothstep(.4,.99,cos(p.x*8.5 - time*.627 + p.y*5.));
      col.rgb += vec3(.063,.071,.010)*field*wave;
      // Broad cloud shade belongs to the landscape and never reaches the text.
      float shade = .5+.5*sin(p.x*5.+time*.20+sin(p.y*3.));
      col.rgb *= 1.-.075*shade*(1.-smoothstep(.65,.95,p.y));
      float lift = clamp(time/4.,0.,1.);
      float mist = exp(-pow((p.y-(.55-.12*lift))/.105,2.))*(1.-lift);
      col.rgb = mix(col.rgb,vec3(.90,.94,.84),mist*.61);
      gl_FragColor = col;
    }`;
  function shader(type, source) {
    const obj = gl.createShader(type);
    gl.shaderSource(obj,source);
    gl.compileShader(obj);
    if (!gl.getShaderParameter(obj,gl.COMPILE_STATUS)) throw Error('Shader unavailable');
    return obj;
  }
  function prepare() {
    gl = canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false});
    if (!gl) return;
    const program = gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,
      'attribute vec2 pos; varying vec2 uv; void main(){uv=vec2(pos.x*.5+.5,.5-pos.y*.5);gl_Position=vec4(pos,0.,1.);}'));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Renderer unavailable');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
    canvas.width=art.naturalWidth;
    canvas.height=art.naturalHeight;
    gl.viewport(0,0,canvas.width,canvas.height);
    time=gl.getUniformLocation(program,'time');
    ready=true;
  }
  function draw(now) {
    if (previous===null || now-previous>=32) {
      if (previous!==null) elapsed+=(now-previous)/1000;
      previous=now;
      gl.uniform1f(time,elapsed);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    }
    frame=requestAnimationFrame(draw);
  }
  function update() {
    cancelAnimationFrame(frame);
    previous=null;
    const active=view.getAttribute('aria-checked')==='true' && !reduced.matches;
    const fallback=active && failed;
    hero.classList.toggle('css-breeze',fallback);
    hero.classList.toggle('breeze-still',!visible || document.hidden);
    if (active && !art.src) art.src='palakkad-fields.webp';
    canvas.hidden=!active || !ready || failed;
    if (!canvas.hidden && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  art.onload=() => {
    try {prepare(); failed=!ready;} catch (_) {failed=true;}
    update();
  };
  canvas.addEventListener('webglcontextlost',() => {failed=true; update();});
  view.addEventListener('click',() => {elapsed=0; update();});
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting; update();
  }).observe(hero);
  reduced.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
})();
