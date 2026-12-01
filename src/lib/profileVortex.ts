/** A transparent spiral aperture in the artwork; the live DOM iframe sits behind it. */
const vertex = `attribute vec2 aPosition; varying vec2 vUv;
void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition.x,-aPosition.y,0.,1.);}`;
const vortexFragment = `precision mediump float;
varying vec2 vUv; uniform sampler2D uImage; uniform vec2 uCover; uniform float uProgress;
uniform vec2 uSurfaceSize;
void main(){
 vec2 p=vUv-.5; float r=length(p); float a=atan(p.y,p.x);
 float t=uProgress; float energy=sin(t*3.14159265);
 // Spiral arms tear at different rates, then relax completely at either endpoint.
 float edge=t*.81 + energy*(.028*sin(a*5.-t*9.)+.014*sin(a*11.+r*16.-t*5.));
 float rim=exp(-abs(r-edge)*19.)*energy;
 float twist=rim*1.65;
 float radius=r+rim*.075;
 vec2 warped=vec2(cos(a+twist),sin(a+twist))*radius;
 vec2 uv=clamp(warped*uCover+.5,vec2(.001),vec2(.999));
 vec4 colour=texture2D(uImage,uv);
 // Fold shadow and narrow grazing highlight use the artwork's own colours.
 colour.rgb*=1.-rim*.48;
 colour.rgb+=rim*.13*max(0.,sin(a*3.+t*7.));
 float alpha=smoothstep(edge-.006,edge+.009,r);
 alpha=mix(1.,alpha,smoothstep(0.,.045,t));
 // Measure across the irregular lip in CSS pixels, even on a portrait plate.
 vec2 radial=vec2(cos(a),sin(a));
 float slope=energy*(.14*cos(a*5.-t*9.)+.154*cos(a*11.+r*16.-t*5.));
 float span=min(uSurfaceSize.x,uSurfaceSize.y);
 vec2 gradient=(radial*(1.-energy*.224*cos(a*11.+r*16.-t*5.))
                -vec2(-radial.y,radial.x)*slope/max(max(r,edge),.01))*(span/uSurfaceSize);
 float across=(r-edge)*span/max(length(gradient),.001);
 float lit=clamp(dot(normalize(gradient),vec2(.6,.8)),-1.,1.);
 float lip=(1.-smoothstep(0.,2.6,abs(across)))*energy;
 colour.rgb=mix(colour.rgb,vec3(.98,.97,1.),lip*(.14+.58*max(0.,lit)));
 colour.rgb*=1.-lip*.46*max(0.,-lit);
 // Shadow falls inside the opening, on the site underneath the lifted paper.
 float reach=mix(3.,13.,.5-.5*lit);
 float shadow=(1.-alpha)*energy*.46*(1.-smoothstep(0.,reach,max(0.,-across)));
 float coverage=alpha+shadow;
 gl_FragColor=vec4(colour.rgb*alpha/max(coverage,.0001),coverage);
}`;
// Inverse-map the photograph onto two gathering sheets. Distance from the pickup
// point delays the hem; the pleats narrow as each sheet runs out of frame.
const curtainFragment = `precision highp float;
varying vec2 vUv;
uniform sampler2D uImage;
uniform vec2 uCover;
uniform float uProgress;
void main() {
    float t = uProgress;
    float y = vUv.y;
    float seam = .494 + .009 * sin(4.2 * y);
    float right = step(seam, vUv.x);
    float span = mix(seam, 1. - seam, right);
    float x = mix(vUv.x, 1. - vUv.x, right);
    float pullY = mix(.31, .38, right);
    float lag = .35 * pow(abs(y - pullY), 1.5) + .036 * right;
    float pull = smoothstep(lag, .97 + .025 * right, t);
    float width = span * (1. - 1.025 * pull);
    // Part of each sheet travels past the frame. Only the remaining slack gathers.
    float clothWidth = span * (1. - .47 * pull);
    float u = clamp(1. + (x - width) / clothWidth, 0., 1.);
    float weight = smoothstep(.01, .59, pull);
    // Bend both the printed marks and the light across three broad, uneven folds.
    float phase = 20. * u + .78 * sin(y * 3.3 - 1.1) + pull * (1.5 + right * .4);
    float pleat = sin(phase) + .22 * sin(phase * 1.72 + 1.3);
    float anchor = sin(3.14159 * u);
    float material = u + .033 * weight * anchor * pleat;
    float lift = sin(3.14159 * pull) * anchor;
    vec2 sampleAt = vec2(mix(material * span, 1. - material * span, right),
                         y + .033 * lift * (y - pullY) + .011 * lift * sin(phase));
    vec4 ink = texture2D(uImage, clamp((sampleAt - .5) * uCover + .5, .001, .999));
    float light = cos(phase) * .5 + .5;
    ink.rgb *= 1. + weight * (.105 * light - .32 * (1. - light) * (1. - light));
    ink.rgb += .036 * weight * pow(light, 4.);
    float edge = width - x;
    float coverage = mix(1., smoothstep(-.0015, .0015, edge), smoothstep(0., .055, t));
    // The cast shadow stays with the curved edge and disappears as the cloth clears.
    float shadow = (1. - coverage) * .22 * sin(3.14159 * pull) * exp(-max(0., -edge) * 85.);
    float alpha = coverage + shadow;
    gl_FragColor = vec4(ink.rgb * coverage / max(alpha, .0001), alpha);
}`;

type RevealState = (state: 'ready' | 'fallback') => void;

export function createProfileVortex(canvas: HTMLCanvasElement, src: string, onState?: RevealState) {
    return createReveal(canvas, src, vortexFragment, onState);
}

export function createWalkCurtain(canvas: HTMLCanvasElement, src: string, onState: RevealState) {
    return createReveal(canvas, src, curtainFragment, onState);
}

function createReveal(canvas: HTMLCanvasElement, src: string, fragment: string, onState?: RevealState) {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(!gl) return null;
    const shaders: WebGLShader[]=[];
    const program=gl.createProgram()!;
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
        const shader=gl.createShader(kind)!; shaders.push(shader); gl.shaderSource(shader,source); gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);return null;}
        gl.attachShader(program,shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){shaders.forEach(s=>gl.deleteShader(s));gl.deleteProgram(program);return null;}
    gl.useProgram(program);
    const buffer=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const cover=gl.getUniformLocation(program,'uCover'),progress=gl.getUniformLocation(program,'uProgress');
    const surfaceSize=gl.getUniformLocation(program,'uSurfaceSize');
    let disposed=false,ready=false,raf=0,value=0,target=0,start=0,from=0, announced=false;
    let followingScroll = false, lastPaint = 0;
    const image=new Image();image.crossOrigin='anonymous';
    function draw(time:number){
        raf=0;if(disposed || !ready || document.hidden)return;
        if (followingScroll) {
            const dt = lastPaint ? Math.min(50, time - lastPaint) : 16;
            const step = (target - value) * (1 - Math.exp(-dt / 115));
            // If the website arrives after the spread pins, still show the fabric opening.
            // Reversing the scroll follows the hand immediately.
            value += Math.min(step, dt / 900);
            if (Math.abs(target - value) < .0005) value = target;
            lastPaint = time;
        } else if(start){const fraction=Math.min(1,(time-start)/(target ? 1500 : 850));const eased=fraction*fraction*(3-2*fraction);value=from+(target-from)*eased;if(fraction===1)start=0;}
        const rect={width:Math.max(1,canvas.clientWidth),height:Math.max(1,canvas.clientHeight)},dpr=Math.min(devicePixelRatio||1,1.5);
        const width = Math.max(1, Math.round(rect.width * dpr)), height = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        gl!.viewport(0,0,canvas.width,canvas.height);
        gl!.uniform2f(surfaceSize,rect.width,rect.height);
        const ratio=(rect.width/rect.height)/(image.width/image.height);
        gl!.uniform2f(cover,Math.min(1,ratio),Math.min(1,1/ratio));gl!.uniform1f(progress,value);gl!.drawArrays(gl!.TRIANGLES,0,6);
        canvas.dataset.ready='true';
        if (!announced) { announced=true; onState?.('ready'); }
        if (followingScroll ? value !== target : start !== 0) raf=requestAnimationFrame(draw);
    }
    function wake(){if(!raf && !disposed)raf=requestAnimationFrame(draw);}
    image.onload=()=>{if(disposed)return;try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);ready=true;if(start)start=performance.now();wake();}catch{canvas.dataset.ready='false';onState?.('fallback');}};
    image.onerror=()=>{if(!disposed){canvas.dataset.ready='false';onState?.('fallback');}};
    const url=new URL(src,window.location.href);
    image.src=url.hostname==='cdn.sanity.io' && url.pathname.startsWith('/images/ebj9kqfo/production/') ? '/media/artist?asset='+encodeURIComponent(url.pathname.split('/').pop()!)+'&w=1200' : url.href;
    const observer=new ResizeObserver(wake);observer.observe(canvas);
    const onVisibility=()=>{if(!document.hidden)wake();};document.addEventListener('visibilitychange',onVisibility);
    const onLoss=(event:Event)=>{event.preventDefault();ready=false;cancelAnimationFrame(raf);raf=0;canvas.dataset.ready='false';onState?.('fallback');};canvas.addEventListener('webglcontextlost',onLoss);
    return {
        open(amount: boolean | number) {
            const next = typeof amount === 'number' ? Math.max(0, Math.min(1, amount)) : Number(amount);
            if (target === next) return;
            followingScroll = typeof amount === 'number';
            target = next;
            from = value;
            start = followingScroll ? 0 : performance.now();
            if (!raf) lastPaint = 0;
            wake();
        },
        destroy(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();document.removeEventListener('visibilitychange',onVisibility);canvas.removeEventListener('webglcontextlost',onLoss);image.onload=null;image.onerror=null;gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));
            // A walk can pass many stops before the browser collects detached canvases.
            if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext();
        }
    };
}
