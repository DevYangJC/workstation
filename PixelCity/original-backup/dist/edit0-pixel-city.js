/*!
 * Edit0 Pixel-City Background - Standalone Extracted Bundle
 * Extracted from https://edit0.com/ for local study.
 * Original code copyright belongs to Edit0. For learning purposes only.
 * Exposes window.Edit0PixelCity = { startPixelCity, PixelCityScrollStage, runtime }
 */
(function (root) {
  "use strict";

/**
 * Minimal Turbopack-compatible module runtime for the extracted Edit0 background modules.
 *
 * Reproduces the exact semantics of the Turbopack runtime used by these factories:
 *  - factory(ctx, module, exports)
 *  - ctx.s(exportList, targetModuleId?)  -> registers ESM exports into the module cache
 *  - ctx.v(value, targetModuleId?)       -> assigns module.exports (async chunk loaders)
 *  - ctx.i(id) / ctx.r(id)               -> ESM namespace / CommonJS exports
 *  - ctx.A(id)                           -> async module wrapper loader (lazy chunks inlined)
 *  - ctx.l(url)                          -> chunk URL loader hook (already bundled -> resolved)
 */
(function (root) {
  "use strict";

  var hasOwn = Object.prototype.hasOwnProperty;

  function createModuleRecord(id) {
    return { exports: {}, error: undefined, id: id, namespaceObject: undefined, __done: false };
  }

  function getOrCreateRecord(cache, id) {
    if (!cache[id]) cache[id] = createModuleRecord(id);
    return cache[id];
  }

  function defineOnce(target, key, desc) {
    if (!hasOwn.call(target, key)) Object.defineProperty(target, key, desc);
  }

  function populateExports(target, list) {
    if (target.__pixelPopulated) return;
    defineOnce(target, "__esModule", { value: true });
    if (typeof Symbol !== "undefined" && Symbol.toStringTag) {
      defineOnce(target, Symbol.toStringTag, { value: "Module" });
    }
    var i = 0;
    while (i < list.length) {
      var name = list[i++];
      var tag = list[i++];
      if (typeof tag === "number") {
        if (tag !== 0) throw new Error("[edit0-bg] Unsupported export tag: " + tag);
        Object.defineProperty(target, name, { value: list[i++], enumerable: true, configurable: true });
      } else {
        var setter = typeof list[i] === "function" ? list[i++] : undefined;
        Object.defineProperty(target, name, setter ? { get: tag, set: setter, enumerable: true, configurable: true } : { get: tag, enumerable: true, configurable: true });
      }
    }
    Object.defineProperty(target, "__pixelPopulated", { value: true, enumerable: false });
  }

  function createModuleContext(record, cache, factories, loaders, loadModule) {
    function ctxImportNamespace(id) {
      return loadModule(id).namespaceObject || loadModule(id).exports;
    }

    var ctx = {
      m: record,
      e: record.exports,
      c: cache,
      g: root,
      s: function (list, targetModuleId, skipSeal) {
        var targetRecord;
        var targetExports;
        if (targetModuleId != null) {
          targetRecord = getOrCreateRecord(cache, targetModuleId);
          targetExports = targetRecord.exports;
        } else {
          targetRecord = record;
          targetExports = ctx.e;
        }
        targetRecord.namespaceObject = targetExports;
        populateExports(targetExports, list);
      },
      v: function (value, targetModuleId) {
        var targetRecord = targetModuleId != null ? getOrCreateRecord(cache, targetModuleId) : record;
        targetRecord.exports = value;
        if (!targetRecord.namespaceObject || targetModuleId == null) {
          targetRecord.namespaceObject = value;
        }
      },
      i: function (id) {
        var rec = loadModule(id);
        if (rec.namespaceObject) return rec.namespaceObject;
        var ns = Object.create(null);
        var exp = rec.exports;
        if (exp && typeof exp === "object") {
          Object.keys(exp).forEach(function (k) {
            Object.defineProperty(ns, k, { enumerable: true, get: function () { return exp[k]; } });
          });
        }
        rec.namespaceObject = ns;
        return ns;
      },
      r: function (id) {
        return loadModule(id).exports;
      },
      l: function (chunkUrl) {
        if (loaders[chunkUrl]) return Promise.resolve(loaders[chunkUrl]());
        return Promise.resolve();
      },
      A: function (id) {
        return ctx.r(id)(ctx.i.bind(ctx));
      },
      __ctxImportNamespace: ctxImportNamespace,
    };
    return ctx;
  }

  function createRuntime() {
    var cache = Object.create(null);
    var factories = Object.create(null);
    var loaders = Object.create(null);
    var executedFactories = new WeakMap();

    function loadModule(id) {
      var existing = cache[id];
      if (existing && (existing.__done || existing.namespaceObject)) {
        if (existing.error) throw existing.error;
        return existing;
      }

      var factory = factories[id];
      if (!factory) throw new Error("[edit0-bg] Module not registered: " + id);

      var record = existing || createModuleRecord(id);
      cache[id] = record;
      var ctx = createModuleContext(record, cache, factories, loaders, loadModule);

      if (!executedFactories.has(factory)) {
        var runToken = { done: false };
        executedFactories.set(factory, runToken);
        try {
          factory(ctx, record, record.exports);
        } catch (err) {
          executedFactories.delete(factory);
          record.error = err;
          throw err;
        }
      }

      // A shared factory may have populated this module's record via ctx.s(..., id).
      record = cache[id] || record;
      if (!record.namespaceObject && record.exports && typeof record.exports === "object" && Object.keys(record.exports).length) {
        var ns = {};
        Object.keys(record.exports).forEach(function (k) {
          Object.defineProperty(ns, k, { enumerable: true, get: function () { return record.exports[k]; } });
        });
        record.namespaceObject = ns;
      }
      record.__done = true;
      return record;
    }

    return {
      register: function (id, factory) {
        factories[id] = factory;
      },
      registerChunkLoader: function (url, fn) {
        loaders[url] = fn;
      },
      require: function (id) {
        return loadModule(id).exports;
      },
      importNamespace: function (id) {
        var rec = loadModule(id);
        return rec.namespaceObject || rec.exports;
      },
      _loadModule: loadModule,
      _cache: cache,
    };
  }

  root.Edit0ModuleRuntime = { createRuntime: createRuntime };
})(typeof globalThis !== "undefined" ? globalThis : window);


  var runtime = root.Edit0ModuleRuntime.createRuntime();

  runtime.register(6735, function (ctx) { ctx.s(["jsx", 0, function (t, p) { return { type: t, props: p }; }, "jsxs", 0, function (t, p) { return { type: t, props: p }; }, "Fragment", 0, "div"]); });
  runtime.register(988108, function (ctx) { ctx.s(["useRef", 0, function (v) { return { current: v }; }, "useEffect", 0, function () {}]); });
  runtime.register(510144, function (ctx) { ctx.v({ env: {} }); });

  var factory_152255 = t=>{"use strict";var e=t.i(6735),i=t.i(988108),a=t.i(419406),s=t.i(974639),o=t.i(55545),r=t.i(146289);let l="a, button, form, input, textarea, .journey-accordion";class n{scene=null;x=0;y=0;trailX=0;trailY=0;pressure=0;speed=0;illumination=0;target=null;clientX=0;clientY=0;tap=0;move(t,e=!1){let i=t.target,a=i instanceof Element&&!i.closest(l)?i.closest("[data-pixel-scene]")?.dataset.pixelScene:null;a&&"home"!==a?(this.clientX=t.clientX,this.clientY=t.clientY,this.target=a,this.tap=.41*!!e):this.leave()}leave(){this.tap=0,this.target=null}reset(){this.leave(),this.scene=null,this.pressure=this.speed=this.illumination=0}get moving(){return this.speed>.01||!!this.target&&this.illumination<1||this.pressure>.001&&this.pressure<.998}step(t,e,i){if(!this.target&&!this.scene)return;let a=i.find(t=>t.name===this.target),s=this.clientY+e;if(this.tap>0&&(this.tap-=t,this.tap<=0&&this.leave()),a&&(s<a.top||s>=a.top+a.height||a.right>0&&this.clientX>=a.right)&&this.leave(),a&&this.target){let e=o.ART_HEIGHT/a.height,i=this.clientX*e,r=(s-a.top)*e;this.scene!==a.name&&(this.x=this.trailX=i,this.y=this.trailY=r,this.pressure=this.speed=this.illumination=0,this.scene=a.name);let l=1-Math.exp(-(17*t));this.x+=(i-this.x)*l,this.y+=(r-this.y)*l,this.illumination=Math.min(1,this.illumination+t/.9)}let r=1-Math.exp(-(5.8*t));this.trailX+=(this.x-this.trailX)*r,this.trailY+=(this.y-this.trailY)*r;let l=(0,o.clamp)(Math.hypot(this.x-this.trailX,this.y-this.trailY)/178);this.speed+=(l-this.speed)*(1-Math.exp(-(11*t)));let n=Number(null!==this.target);this.pressure+=(n-this.pressure)*(1-Math.exp(-t*(n?8.4:5.4))),!this.target&&this.pressure<.001&&this.reset()}}let h=new WeakMap;function c(e){let i,c=h.get(e);if(c)return c;let d=e.closest(".edit0-pixel-journey");if(!d||!e.isConnected)return;let p=!1;function m(){p||(p=!0,i?.(),h.delete(e))}return(async()=>{let h,[{createScrollCityRenderer:c},{createLandscapeRenderer:u}]=await Promise.all([t.A(686170),t.A(302153)]);if(p)return;let f=e.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,stencil:!1,premultipliedAlpha:!0});if(!f){d.dataset.scenery="off";return}let v=window.matchMedia("(prefers-reduced-motion: reduce)"),g=window.matchMedia("(forced-colors: active)"),x=window.matchMedia("(pointer: coarse)"),y=null,b=null,w=0,M=0,L=!0,k=!1,A=!1,E=0,S=0,z=0,T=0,q=0,Y=0,X=0,F=0,H=new n,P=new a.PrismHover,R=null,I=(t,e=!1)=>R&&t instanceof Element&&t.closest("[data-hero-root], [data-pixel-scene]")&&!t.closest(l)?(e?P.ignite(R.x,R.y):P.move(R.x,R.y),!0):(P.leave(),!1),_=1,j=1,C=d.querySelector("[data-hero-root]"),G=d.closest("main")?.parentElement?.querySelector(':scope > [data-pixel-scene="home"]')??null,W=()=>!document.hidden&&!g.matches&&!A&&!p,V=()=>{w&&cancelAnimationFrame(w),w=0,y?.dispose(),b?.dispose(),y=null,b=null,e.removeAttribute("data-studio-3d")},O=()=>{A=!0,V(),d.dataset.scenery="off"};function B(t){if(w=0,k=!1,!e.isConnected)return m();if(W())try{(t=>{if(!y||!b)return;if(L){let t,i,a,s;_=Math.max(1,e.clientWidth),j=Math.max(1,e.clientHeight),t=x.matches?83e4:23e5,i=Math.min(devicePixelRatio||1,x.matches?1.35:1.75,Math.sqrt(t/(_*j))),a=Math.max(1,Math.floor(_*i)),s=Math.max(1,Math.floor(j*i)),e.width!==a&&(e.width=a),e.height!==s&&(e.height=s),h=function(t,e,i){let a,s,o=i?.offsetHeight?i:null,r=e<=900,l=[],n=[],h=[],c=window.scrollY,d=Array.from(t.querySelectorAll("[data-hero-root], [data-pixel-scene]"));o&&d.push(o);let p=t.querySelector("#models > div"),m=t=>{let e=t.getBoundingClientRect();return[e.left,e.top+c,e.right,e.bottom+c]};for(let t of d){let i,[c,d,,u]=m(t),f=u-d,v=t.dataset.pixelScene,g=t.querySelector("[data-scenic-copy]"),x=g?m(g):[0,0,0,0],y=t.hasAttribute("data-hero-root"),b="clouds"===v,w=t===o,M=t.querySelector(".journey-accordion"),L=M?m(M):null,k=d,A=u;if(y||w){let a=w?f*(e<640?.82:.46):0;i={top:d,height:f,copy:x,right:0,overscan:a};let s=new Float32Array(20);s[16]=-a/(f+a);let o=y&&t.querySelector(".edit0-hero-title");o&&(s[1]=(m(o)[1]-d)/f),l.push({top:d,height:f,subject:s,overscan:a,hero:y})}else{if(r&&!b&&(k=x[3]-13,L&&(A=L[1]-25)),!r&&L){let t=Math.min(f,.69*e);A=Math.min(u,(k=Math.max(d,x[3]-.237*t))+t)}let t={name:v,top:k,height:Math.max(1,A-k),copy:x,right:!r&&L?L[0]-8:0,cardInset:b?c:0};if(n.push(t),b)continue;i=t}if(s&&a){let o=s.nextElementSibling;s.hasAttribute("data-hero-root")&&(o=p),w&&(o=t.previousElementSibling?.querySelector("nav")??null);let l=o?m(o):null,n=l?Math.min(l[0],e-l[2]):.064*e,c=g?Math.min(n,x[0],e-x[2]):n,u=a.top+a.height,f=w?d:Math.max(d-108,l?l[3]+30:d),v=Math.max(f,x[3]+24),y=!r&&x[0]>=.49*e,b=!r&&x[2]<=.51*e;h.push({from:a,to:i,clearStart:w?u:Math.min(u+88,(l?.[1]??u)-28),leftTurn:y?f:v,rightTurn:!r&&L?L[3]+24:b?f:v,inset:Math.max(10,c-8)})}s=t,a=i}return{cities:l,views:n,passages:h,bottom:m(o??t)[3]}}(d,_,G),L=!1}let i=v.matches,a=M?Math.min(.075,(t-M)/1e3):0;M=t;let o=window.scrollY,l=h.cities[0];if(!l||(f.bindFramebuffer(f.FRAMEBUFFER,null),f.clearColor(0,0,0,0),f.clear(f.COLOR_BUFFER_BIT),o+j<l.top||o>=h.bottom))return;i||(E+=a),S<1&&(S=i?1:Math.min(1,E/1.55));let n=Number(C?.getAttribute("data-hero-focused")==="true"&&o<l.height),c=(t,e,i)=>e+(t-e)*Math.exp(-a*i),p=1-.72*(T=i?n:c(T,n,6));X=i?0:c(X,q*p,6.2),F=i?0:c(F,Y*p,6.2),z=i?0:z*Math.exp(-(5.2*a));let m=document.documentElement.classList.contains("dark"),u=i?0:E;i?P.reset():(H.step(a,o,h.views),P.step(a));let g={width:_,height:j,scroll:o,x:X,y:F,time:u,entrance:S,dark:m,still:i,pulse:z,brush:H,prism:P};for(let t of h.cities){let e=t.top-o;if(e>=j||e+t.height<=0)continue;let a=S+Math.max(0,u-1.55),s=i?0:(0,r.dispersion)(t,j,o);if(!y.draw(_,j,e-t.overscan,t.height+t.overscan,t.subject,X,-F,t.hero?T:0,m,n?0:z,a,t.hero?Math.max(0,s):Math.min(0,s),P.sample(e-t.overscan)))return void O()}if(b.draw(g,h.views,h.passages),"1"!==e.style.opacity){let t=h.views.some(t=>t.cardInset&&t.top<o+j&&t.top+t.height>o)?1:Math.min(1,S/.55);e.style.opacity=String(t*t*(3-2*t))}e.hasAttribute("data-studio-3d")||e.setAttribute("data-studio-3d",s.HERO_STYLE),!i&&W()&&(w=requestAnimationFrame(N))})(t)}catch(t){O()}}function N(t){if(w=0,W()){if(!(k||L||S<1||H.moving||z>.01||Math.abs(X-q*(1-.72*T))>.006||Math.abs(F-Y*(1-.72*T))>.006)&&t-M<33.333333333333336-1){w=requestAnimationFrame(N);return}B(t)}}let D=()=>{W()&&(k=!0,w||(w=requestAnimationFrame(B)))},U=()=>{L=!0,D()},$=()=>{(A=!1,delete d.dataset.scenery,(b=(y=c(f))&&u(f,y.photograph))&&y)?(M=0,U()):O()},K=()=>{H.reset(),R=null,P.reset(),w&&cancelAnimationFrame(w),w=0,M=0,W()&&U()},J=()=>{q=0,Y=0,H.leave(),R=null,P.leave(),D()},Q=new ResizeObserver(U);for(let t of(Q.observe(d),G&&(Q.observe(G),G.previousElementSibling&&Q.observe(G.previousElementSibling)),d.querySelectorAll("[data-hero-root], [data-pixel-scene], [data-scenic-copy], .journey-body, .edit0-hero-content > *")))Q.observe(t);let Z=new MutationObserver(D);Z.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),C&&Z.observe(C,{attributes:!0,attributeFilter:["data-hero-focused"]});let tt=new AbortController,te={passive:!0,signal:tt.signal};window.addEventListener("scroll",()=>{R&&I(document.elementFromPoint(R.x,R.y)),D()},te),window.addEventListener("resize",U,te),window.addEventListener("pointermove",t=>{!v.matches&&"touch"!==t.pointerType&&W()&&(q=2*(0,o.clamp)(t.clientX/_)-1,Y=2*(0,o.clamp)(t.clientY/j)-1,H.move(t),R={x:t.clientX,y:t.clientY},I(t.target),D())},te),window.addEventListener("pointerdown",t=>{if("touch"===t.pointerType&&(R=null,P.reset()),v.matches||t.target instanceof Element&&t.target.closest(l))return;let e=!1;"touch"!==t.pointerType&&0===t.button&&W()&&(R={x:t.clientX,y:t.clientY},e=I(t.target,!0)),H.move(t,"touch"===t.pointerType),e||(z=1),D()},te),window.addEventListener("pointercancel",J,te),window.addEventListener("blur",J,te),document.addEventListener("mouseleave",J,te),document.addEventListener("visibilitychange",K,te),g.addEventListener("change",K,te),v.addEventListener("change",K,te),e.addEventListener("webglcontextlost",t=>{t.preventDefault(),O()},{signal:tt.signal}),e.addEventListener("webglcontextrestored",$,te),i=()=>{tt.abort(),Q.disconnect(),Z.disconnect(),V()},$()})().catch(t=>{p||(i?.(),d.dataset.scenery="off")}),h.set(e,m),m}t.s(["PixelCityScrollStage",0,function(){let t=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let e,i=t.current;if(!i)return;let a=!1;return queueMicrotask(()=>{a||(e=c(i))}),()=>{a=!0,e?.()}},[]),(0,e.jsx)("div",{className:"contents","aria-hidden":"true",children:(0,e.jsx)("canvas",{ref:t,suppressHydrationWarning:!0,className:"edit0-pixel-city-fixed block size-full select-none"})})},"startPixelCity",0,c],152255)};

  var factory_150054 = e=>{"use strict";var t=e.i(353954),a=e.i(257609);e.s(["createScrollCityRenderer",0,function(e){let r=(0,t.createCinemaRenderer)(e,a.pixelCityScrollStudy);if(!r)return null;let o=e.createFramebuffer(),i=e.createTexture();if(!o||!i)return e.deleteFramebuffer(o),e.deleteTexture(i),r.dispose(),null;let l=0,s=0,n=null;return{photograph:r.photograph,draw(t,a,f,c,h,p,d,v,u,m,x,y,b){if(Math.abs(y)>=1)return!0;let g=e.drawingBufferWidth,E=e.drawingBufferHeight;if(n!==h||Math.abs(h[17]-y)>1e-4){if(h[17]=y,!r.resize(g,E,t,c,h))return!1;n=h}r.draw(p,d,v,u,!0,m,x,b);let R=Math.round(E*(1-(f+c)/a)),T=Math.round(E*(1-f/a));if(0===R&&T===E)return!0;if(e.bindTexture(e.TEXTURE_2D,i),l!==g||s!==E){e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,g,E,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0);let t=e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE;if(e.bindFramebuffer(e.FRAMEBUFFER,null),!t)return!1;l=g,s=E}return e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,g,E),e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.READ_FRAMEBUFFER,o),e.blitFramebuffer(0,0,g,E,0,R,g,T,e.COLOR_BUFFER_BIT,e.LINEAR),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),!0},dispose(){e.deleteTexture(i),e.deleteFramebuffer(o),r.dispose()}}}])};

  var factory_360790 = e=>{"use strict";var t=e.i(844442),o=e.i(353954),a=e.i(61241),i=e.i(55545),l=e.i(689767),r=e.i(419406),n=e.i(31951);let s=`
  if(entrance<1.){
    float column=rig==${i.Rig.grove}?pivot.x:rect.x;
    float seed=hash(floor(column*.22)+floor(depth*997.));
    float wave=.5+.5*sin(.016*column+7.2*depth);
    float delay=.017+.036*seed+.086*wave+.061*depth;
    float bud=smoothstep(delay,delay+.56,entrance);
    float bed=depth>.75?946.:depth>.4?808.:748.;
    if(min(rect.z,rect.w)>113.){
      // The lake is one wide foundation. Only the ripples have edges.
      bud=smoothstep(.0,.32,entrance);
    }else if(kind==${i.Motion.water}){
      // Reflections spread sideways across the waterline.
      float wait=.32*abs(rect.x/W-.5)+.08*random;
      bud=smoothstep(wait,wait+.39,entrance);
      voxel.x=mix(center.x,voxel.x,bud);
    }else if(rig==${i.Rig.summit} || rig==${i.Rig.foothill}){
      // The cap and shaft of one column leave the same ledge together.
      bool summit=rig==${i.Rig.summit};
      float axis=summit?rect.x:pivot.x;
      float rim=summit?sat(abs(axis-pivot.x)/scale):sat(abs(axis/W-.5)*2.);
      float row=hash(floor(axis+.3)+depth*317.);
      float wait=(summit?.104:.022)+.109*(1.-rim)+.089*row;
      bud=smoothstep(wait,wait+.646,entrance);
      voxel.y=mix(summit?pivot.y:788.,voxel.y,bud);
    }else if(rig==${i.Rig.whale}){
      // The nose breaks the water first. Successive ribs rise out of
      // the wake, filling out in depth as the fins and flukes unfold.
      float along=sat((voxel.x-pivot.x)/scale+.38);
      float wait=.012+.226*along;
      bud=smoothstep(wait,wait+.737,entrance);
      float rib=voxel.y-pivot.y;
      voxel.y=mix(769.,pivot.y,bud)+rib*(.66+.34*bud);
      voxel.x+=(1.-bud)*scale*.088;
      voxel.z*=.52+.48*bud;
      // A few loose blocks on the back crest ahead of the body.
      if(c<0. && paint.z<.76*rect.z && random>.57){
        float crest=sin(PI*bud);
        voxel.xy+=crest*vec2(46.*(seed-.5),-82.*hash(instance+43.));
        opacity*=.52+.48*bud;
      }
      float waterline=704.+780.*smoothstep(.62,.89,entrance);
      opacity*=smoothstep(.0,13.,waterline-voxel.y);
    }else if(rig==${i.Rig.bridge}){
      // The piers rise from the water. Both halves of the deck and the
      // suspension meet in the middle before the train rolls into view.
      float pier=smoothstep(.018,.414,entrance);
      float upper=smoothstep(.113,.835,entrance);
      float radius=min(abs(center.x-pivot.x),abs(center.x-pivot.y));
      float span=sat(2.*radius/(pivot.y-pivot.x));
      float wait=.077+.49*span+.089*float(kind==${i.Motion.suspension});
      bud=depth>.51?pier:smoothstep(wait,wait+.197,entrance);
      if(kind==${i.Motion.train})bud=smoothstep(.744,.955,entrance);
      float beam=mix(765.,645.,pier);
      float height=voxel.y-645.;
      voxel.y=beam+height*(height<0.?upper:pier)*bud;
    }else if(rig==${i.Rig.island}){
      // A floating shelf forms at the rim. Basalt grows downwards and
      // the town, trees and mill rise from the opposite side.
      float side=sat(abs(rect.x-pivot.x)/(245.*scale));
      float wait=.012+.14*side+.083*seed;
      float rock=smoothstep(wait,wait+.535,entrance);
      float town=smoothstep(.236,.856,entrance);
      bool stone=int(surface.y)==${i.Material.stone};
      bud=stone?rock:town;
      if(kind==${i.Motion.district}){
        float start=.195+.148*hash(a);
        bud=smoothstep(start,start+.61,entrance);
      }
      if(kind==${i.Motion.fall} || kind==${i.Motion.spindrift})
        bud=smoothstep(.399,.918,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud)+scale*137.*(1.-smoothstep(.0,.725,entrance));
    }else if(rig==${i.Rig.coast} || rig==${i.Rig.lighthouse}){
      float rock=smoothstep(.028,.514,entrance);
      float tower=smoothstep(.201,.907,entrance);
      bool shaft=rig==${i.Rig.lighthouse};
      bud=shaft?tower:rock;
      voxel.y=mix(791.,pivot.y,rock)+(voxel.y-pivot.y)*bud;
      if(kind==${i.Motion.beacon})opacity*=smoothstep(.79,.991,entrance);
    }else if(rig==${i.Rig.grove}){
      float root=mix(bed,pivot.y,bud);
      bud=smoothstep(delay+.136,delay+.75,entrance);
      voxel.y=root+(voxel.y-pivot.y)*bud;
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.37,bud));
    }else if(rig==${i.Rig.building}){
      float wait=.038+.188*hash(pivot.x+depth*307.)+.087*depth;
      bud=smoothstep(wait,wait+.636,entrance);
      voxel.y=mix(pivot.y,voxel.y,bud);
      voxel.x=mix(pivot.x,voxel.x,smoothstep(.0,.36,bud));
    }else if(rig==${i.Rig.cable}){
      bud=smoothstep(.283,.877,entrance);
      voxel.y=mix(817.,voxel.y,bud);
    }else if(rig==${i.Rig.cloud} || rig==${i.Rig.balloon}){
      bud=smoothstep(.046+.124*depth,.68+.2*depth,entrance);
      voxel.y=mix(pivot.y+66.*scale,voxel.y,bud);
    }else if(kind==${i.Motion.wing} || depth<.04 || kind==${i.Motion.float}){
      bud=smoothstep(.064,.671,entrance);
      voxel.y+=43.*(1.-bud);
    }else{
      voxel.y=mix(bed,voxel.y,bud);
    }
    opacity*=smoothstep(.0,.23,bud);
    if(flares)opacity*=smoothstep(.62,.95,entrance);
  }
`,c=`
uniform float phase;
uniform float progress;
uniform bool city;
uniform vec4 clearway; // end of open sky, start of left/right sky, gutter

void carry(vec2 anchor,vec3 corner) {
  float index=float(gl_InstanceID);
  float side=mod(index,2.);
  float seed=hash(index+741.);
  float front=hash(index+81.);
  float grain=hash(index+634.);
  float z=hash(index+177.);
  float direction=sign(phase);
  float lag=phase>0.?1.-front:front;
  float start=.023+.34*lag+.125*seed;
  float end=.66+.26*lag+.075*seed;
  float f=smoothstep(start,end,abs(phase));
  float emerge=smoothstep(.0,.27,f);
  float arc=sin(f*3.14159265);
  float gap=clearway.w;

  // The leading cubes leave first and reach the new model first.
  // Increasing scroll advances their positions *down* the screen as
  // well as down the document. There is no wrapping or random respawn.
  float travelY=viewport.y*(.075+.85*progress+1.23*(front-.5));
  float aim=travelY+.032*viewport.y*sin(seed*6.28+6.28*progress);
  float py=mix(anchor.y,aim,f)+direction*arc*viewport.y*(.127+.071*grain);
  // A reload between two scenes may show only the two streams. Feed
  // them from above, respecting the actual gutters at every height.
  float fill=1.;
  if(entrance<1.){
    float wait=.30*sat(aim/viewport.y)+.105*seed;
    fill=smoothstep(wait,wait+.58,entrance);
    py-=(1.-fill)*viewport.y*(.17+.22*z);
    emerge*=smoothstep(0.,.56,fill);
  }
  float angle=progress*7.1-front*6.33+side*1.93;
  float thread=step(.64,grain);
  float spine=sin(angle*1.43+3.14159*thread);
  float section=mix(.098,.28,grain)*cos(seed*6.28+angle*.74);
  float px=gap*(.492+.236*spine+section);
  float edge=mix(clearway.y,clearway.z,side);
  float openAbove=1.-smoothstep(clearway.x-viewport.y*.235,clearway.x,py);
  float openBelow=smoothstep(edge,edge+viewport.y*.22,py);
  float room=max(openAbove,openBelow);
  float wing=sin(progress*3.14159);
  float spray=.405+.234*sin(angle+seed*5.82)+.26*grain;
  float spread=room*min(viewport.x*.27,450.)*spray*(.63+.37*wing);
  float rad=(2.55+9.7*z*z)*clamp(viewport.x/1320.,.51,1.08);
  rad*=.78+.43*arc+.47*room;
  rad=min(rad,gap*.45+room*5.);
  float pad=rad*.93+1.;
  px=clamp(px,pad,max(pad,gap-pad));
  float lane=mix(px,viewport.x-px,side);
  float drift=lane+(1.-2.*side)*spread;
  float eddy=arc*(seed-.5)*min(viewport.x*.23,300.);
  float pxHome=mix(anchor.x,drift,smoothstep(.0,.91,f))+eddy;
  float x=mix(lane,pxHome,room);
  float alpha=emerge*(.39+.55*z)*(.79+.21*sin(11.*seed+angle));
  // The FAQ occupies one bank. Only the coast opposite it can emit or
  // receive cubes. The outside strand evaporates into its far margin.
  if(canvas.w>0. && side>.5) {
    x=mix(lane,x,smoothstep(.8,1.,f));
    alpha*=smoothstep(.41,.92,f);
  }
  vec2 pos=vec2(x,py);
  float size=rad*(.53+.47*emerge)*sqrt(fill);
  vec3 box=(corner-.5)*size;
  box.xz=rot(.43+3.14*seed+1.7*progress)*box.xz;
  box.yz=rot(-.54+.38*spine+2.*arc)*box.yz;
  box.xy=rot(.52*spine+arc*(grain-.5)*3.4+2.3*(1.-fill))*box.xy;
  position=vec3(pos,0.)+box;
  gl_Position=vec4(2.*position.x/viewport.x-1.,1.-2.*position.y/viewport.y,0.,1.);
  tone=vec4(.306+.308*z,0.,z,alpha);
}
`,f=`
  float scatter=0.;
  float spin=0.;
  if(!isFlight && abs(phase)>.001){
    float rim=phase>0.?sat(center.y/H):1.-sat(center.y/H);
    float length3=max(longest,extrusion);
    float tier=smoothstep(17.,74.,length3);
    float ripple=.045*sin(center.x*.021+depth*5.)+.027*sin(center.y*.032-center.x*.009);
    float delay=.27*rim+.278*random+.064*tier+ripple;
    scatter=smoothstep(max(0.,delay),delay+.351,abs(phase));
    if(min(size.x,size.y)>113.){
      // The lake is a single foundation underneath thousands of ripples.
      // Keep its waterline level while those ripples come loose.
      opacity*=1.-smoothstep(.09,.68,abs(phase));
      scatter=0.;
    }
    float grain=hash(instance+235.);
    float drift=hash(instance+485.);
    float bend=.52*sin(.014*center.y+depth*4.)+.34*(grain-.5);
    float radial=tanh((center.x/W-.5)*6.+bend);
    float wind=sin(2.8*scatter+5.83*drift+center.y*.014);
    float spread=min(.174*W,285.);
    // Telescope the long supports into cubes *before* they can rotate.
    // This also handles deep through-columns behind the whale's skin.
    float fold=smoothstep(0.,mix(.69,.22,tier),scatter);
    float loose=smoothstep(.23*tier,.995,scatter);
    float block=min(longest,3.1+6.3*grain);
    size=mix(size,vec2(block),fold);
    extrusion=mix(extrusion,block,fold);
    center.x+=loose*(radial*spread*(.27+.61*drift)+.21*spread*wind);
    center.y+=loose*sign(phase)*(61.+139.*grain+46.*wind);
    rotate+=(random-.5)*6.8*loose;
    spin=loose*4.1*drift;
    opacity*=(1.-smoothstep(.22,.95,scatter))*(1.-.36*loose);
    if(flares)opacity*=1.-smoothstep(.01,.39,scatter);
    if(opacity<.002){
      gl_Position=vec4(-4.,0.,0.,1.);
      gl_PointSize=1.;
      return;
    }
  }
`,p=`
  vec2 behind=trail-tip.xy;
  float moving=tip.w;
  float power=tip.z;
  vec2 contact=mix(tip.xy,trail,.24);
  vec2 pull=clamp(-behind/197.,vec2(-1.),vec2(1.));
  float widthFactor=clamp(W/1480.,.61,1.2);
  vec2 range=vec2(207.*widthFactor,237.);
  float local=power*falloff(center-contact,range);
  float wake=power*falloff(center-trail,range*vec2(.77,1.23));
  float surge=power*(1.-power)*4.;
  float loose=0.;
  float energy=local;
  float yaw=.0;
  float pitch=.0;
  float roll=.0;
  vec2 shift=vec2(0.);
  float magnify=1.;
  bool solid=false;

  if(rig==${i.Rig.summit}){
    // Lift adjacent columns on the same fold. The terraces are anchored
    // at the foot; a second ridge follows behind the first one.
    float xd=(center.x-contact.x)/widthFactor;
    float sweep=contact.x+.28*behind.x;
    float ridge=power*falloff(vec2(xd,(center.y-contact.y)*.7),vec2(218.,388.));
    float crest=power*falloff(vec2(center.x-sweep,center.y-contact.y),vec2(110.*widthFactor,485.));
    float spur=.66+.34*sin(center.x*.042+z*.039);
    float ledge=clamp((pivot.y-voxel.y)/356.,0.,1.);
    float growth=(83.*ridge+121.*crest*(.41+.59*spur))*(1.+.23*moving);
    float room=max(0.,voxel.y-79.);
    voxel.y-=room*(1.-exp(-1.35*growth*ledge/max(room,1.)));
    voxel.x+=(pull.x*52.+(contact.x-center.x)*.24)*ridge*ledge;
    voxel.z+=ridge*(27.+24.*spur)*ledge;
    energy=max(ridge,crest);
    yaw=.087+.14*eye.x+.21*power*clamp((contact.x-pivot.x)/319.,-1.,1.);
    pitch=.19+.061*power+.06*eye.y;
    solid=true;
  } else if(rig==${i.Rig.foothill}){
    // The fast front builds a steep peak; the slower ridge trails the
    // stroke, giving the growing range several connected summits.
    float axis=pivot.x+z*.32;
    float dx=(axis-tip.x)/widthFactor;
    float lead=pow(max(0.,1.-abs(dx)/316.),1.27);
    float drag=falloff(vec2(axis-trail.x,0.),vec2(228.*widthFactor,1.));
    float fold=.9+.06*sin(.054*axis-.57*scale)+.04*sin(.111*axis+.5*scale);
    float reach=power*falloff(vec2(0.,contact.y-467.),vec2(1.,413.));
    float rise=(218.*lead+132.*drag)*reach*fold*(1.-.12*scale);
    float ceiling=max(154.,(copyBox.w-canvas.x+21.)/unit);
    float copy=1.-smoothstep(copyBox.z-6.,copyBox.z+128.,pivot.x*unit);
    float room=max(0.,pivot.y-mix(164.,ceiling,copy));
    rise=room*(1.-exp(-1.36*rise/max(1.,room)));
    float ledge=1.-smoothstep(pivot.y+14.,max(772.,pivot.y+45.),voxel.y);
    voxel.y-=rise*ledge;
    voxel.xy+=vec2(-.43,.29)*voxel.z;
    energy=reach*max(lead,drag);
    ink*=1.+.59*energy;
  } else if(rig==${i.Rig.whale}){
    // The spine bends little at the shoulder and progressively more at
    // the tail. Body sections, pleats, eye and fins all swim on this spine.
    float u=clamp((voxel.x-pivot.x)/scale+.38,0.,1.22);
    float nearBody=power*falloff(vec2(max(0.,abs(contact.x-pivot.x)-.39*scale),
      contact.y-pivot.y),vec2(.33*scale,363.));
    float along=clamp((contact.x-pivot.x)/scale,-.5,.74);
    float sizeK=clamp(scale/698.,.52,1.17);
    float head=clamp((pivot.y-contact.y)/241.,-.91,1.);
    float depthTurn=nearBody*(.71*along+.24*pull.x);
    float flex=sin(1.1*t-u*4.9+1.32);
    float tail=smoothstep(.44,1.12,u);
    float swim=sin(t*.91-.42+u*3.8);
    voxel.y+=sizeK*(tail*(swim*55.+nearBody*(76.*flex+56.*pull.y))
      +max(c,0.)*(22.*sin(t*.92)+nearBody*51.*sin(1.59*t))
      -nearBody*49.*sin(u*4.7)+nearBody*pull.y*61.*(.45-u));
    voxel.z+=tail*nearBody*sizeK*(97.*sin(1.5*t-3.*u)-92.*pull.x);
    shift=vec2(33.*b*sin(t*.23)+pass*W*.052,
      21.*sin(t*.61)-nearBody*(58.+68.*head)+nearBody*10.*sin(1.12*t));
    shift.x+=sizeK*nearBody*(79.*along+42.*pull.x+29.);
    pitch=-.098+.09*sin(.45*t)+nearBody*(head*.27+.19*pull.y);
    yaw=.055+.077*sin(.37*t)+depthTurn;
    roll=.035*cos(t*.43)+nearBody*(.16*head-.29*along+.113*pull.y);
    // Preserve a strip of open sky between the flukes and the heading.
    float border=copyBox.x>viewport.x*.41 ? (copyBox.x-43.)/unit : W*.974;
    magnify=min(1.+nearBody*.075,(border-.024*W)/(scale*1.20));
    float lo=.022*W+.39*scale*magnify-pivot.x;
    float hi=border-.797*scale*magnify-pivot.x;
    shift.x=clamp(shift.x,lo,max(lo,hi));
    shift.y+=min(52.,nearBody*max(0.,-roll)*221.);
    energy=max(nearBody*.72,local);
    solid=true;
  } else if(rig==${i.Rig.building}){
    // Same lot-based growth as the city. A narrow band of tall roofs
    // travels through a wider neighbourhood of smaller responses.
    float seed=hash(floor(pivot.x)+depth*367.);
    float dx=(pivot.x-contact.x)/widthFactor;
    float scan=power*exp(-dx*dx*.000042)*exp(-pow(abs((pivot.y-179.-contact.y)/412.),2.));
    float reach=power*falloff(vec2(pivot.x-trail.x,pivot.y-183.-trail.y),vec2(264.*widthFactor,327.));
    float rise=(1.17*scan+.43*reach)*(.57+.85*seed);
    float h=max(0.,pivot.y-voxel.y);
    voxel.y-=min(248.,rise*(.61*h+117.*(1.-exp(-h/61.))));
    yaw=.57+eye.x*.25+scan*.24;
    pitch=.248+.081*eye.y;
    energy=max(scan,reach);
    solid=true;
  } else if(rig==${i.Rig.bridge} && kind!=${i.Motion.water}){
    // Interpolate the lift *at the vertex*. Even a hanger whose ends
    // follow different parts of the span remains attached to both.
    vec2 v=voxel.xy;
    float h=1.-smoothstep(636.,774.,v.y);
    float dx=(v.x-contact.x)/widthFactor;
    vec2 radius=vec2(248.*widthFactor,415.);
    float left=falloff(vec2(pivot.x,480.)-contact,radius);
    float right=falloff(vec2(pivot.y,480.)-contact,radius);
    float tower=power*mix(left,right,smoothstep(pivot.x,pivot.y,v.x));
    // The catenary takes its end heights from the two towers. Relax
    // the centre of the span when several lines of copy need more sky.
    if(kind==${i.Motion.suspension}){
      float margin=(copyBox.w-canvas.x+56.)/unit;
      float tension=mix(3.6,9.,smoothstep(332.,445.,margin));
      float u=sat((v.x-pivot.x)/(pivot.y-pivot.x));
      tower=power*(left*pow(1.-u,tension)+right*pow(u,tension));
    }
    float deck=power*exp(-dx*dx*.000011)*exp(-pow(abs((599.-contact.y)/418.),2.));
    float approach=power*falloff(vec2(v.x-trail.x,570.-trail.y),vec2(304.*widthFactor,455.));
    float upper=sat((645.-v.y)/(645.-scale));
    float build=mix(86.*deck+37.*approach,142.*tower+19.*approach,upper);
    voxel.y-=h*build;
    voxel.x+=pull.x*34.*upper*tower;
    energy=max(deck,tower*upper);
    voxel.xy+=vec2(-.68-.17*eye.x,.39+.078*eye.y)*voxel.z;
  } else if(rig==${i.Rig.island}){
    vec2 axis=pivot-vec2(0.,42.*scale);
    float reach=power*falloff(axis-contact,vec2(362.,355.)*max(scale,.75));
    float lateral=clamp((contact.x-axis.x)/(304.*scale),-1.,1.);
    float altitude=clamp((axis.y-contact.y)/(239.*scale),-1.,1.);
    float drift=t*(.41+.38*depth)+depth*13.;
    shift=vec2(7.*sin(.56*drift),(7.+9.*depth)*cos(drift));
    float swing=reach*(.86+.14*sin(1.14*t));
    shift.x+=scale*swing*(112.*lateral+54.*pull.x);
    shift.y-=swing*(76.+altitude*39.+23.*pull.y);
    yaw=.11+.059*eye.x+swing*(.58*lateral+.25*pull.x);
    pitch=.15+.037*eye.y+swing*(.185*altitude+.104);
    roll=swing*(.14*lateral+.081*pull.x);
    magnify=1.+.064*reach;
    // The upper courses rise with the village, while deeper stone
    // extends out of the underside as the island comes into view.
    if(kind==${i.Motion.still} || kind==${i.Motion.float}){
      float under=smoothstep(pivot.y,pivot.y+173.*scale,voxel.y);
      voxel.y+=swing*scale*under*(69.+25.*sin(.042*center.x));
    }
    if(abs(depth-.468)<.001){
      float ceiling=(copyBox.w-canvas.x+48.)/unit;
      float fit=clamp((754.-ceiling)/305.,.56,1.);
      shift.y+=28.+reach*44.;
      magnify*=fit;
    }
    energy=max(local,reach*.83);
    if(kind==${i.Motion.district}){
      // Move the floors through the terrace without stretching windows.
      vec2 roof=vec2(a,b-.63*c);
      float stroke=power*falloff(roof-contact,vec2(103.*widthFactor,235.));
      float echo=power*falloff(roof-trail,vec2(168.*widthFactor,286.));
      float limit=max(135.,(copyBox.w-canvas.x+51.)/unit);
      float allowed=max(0.,b-c-limit);
      float rise=min(allowed,scale*(105.+92.*hash(a)))*(.76*stroke+.24*echo);
      if(rect.y-rise>=b)opacity=0.;
      voxel.y=min(b,voxel.y-rise);
      energy=max(stroke,energy*.67);
    }
    solid=true;
  } else if(rig==${i.Rig.balloon}){
    float brush=power*falloff(pivot-contact,vec2(204.,194.));
    float edge=smoothstep(copyBox.z-100.,copyBox.z+51.,pivot.x*unit);
    float under=smoothstep(copyBox.w+27.,copyBox.w+195.,pivot.y*unit+canvas.x);
    shift=brush*vec2(46.*pull.x+56.*(1.-under),-125.*max(edge*.39,under));
    yaw=.27*eye.x+brush*(.87*pull.x+.51);
    roll=.28*brush*pull.x;
    magnify=1.+.28*brush;
    energy=brush;
    solid=true;
  } else if(rig==${i.Rig.coast} || rig==${i.Rig.lighthouse}){
    // Lift the promontory as a whole. The lantern room, lens, light cone
    // and cap share the exact final course of the masonry.
    float island=power*falloff(pivot-vec2(0.,104.*scale)-contact,vec2(282.,302.)*max(.78,scale));
    float beam=power*falloff(pivot-vec2(0.,191.*scale)-contact,vec2(202.,268.)*max(.84,scale));
    float above=kind==${i.Motion.beacon}?1.:sat((pivot.y-voxel.y)/(181.*scale));
    float base=kind==${i.Motion.beacon}?1.:sat((761.-voxel.y)/(761.-pivot.y));
    // Use the open side of the heading for the rising lantern. On a
    // tablet with a long translation keep the whole tower below the type.
    float ceiling=max(95.,(copyBox.w-canvas.x+56.)/unit);
    float room=clamp(pivot.y-ceiling-274.*scale,0.,203.);
    float gap=max(0.,(copyBox.z+85.)/unit-pivot.x);
    float space=canvas.w/unit-pivot.x-211.*scale;
    float sideRoom=smoothstep(gap,gap+45.,space)*(1.-smoothstep(122.,169.,gap));
    float stepOut=sideRoom*max(78.*scale,gap);
    float travel=smoothstep(0.,.78,island);
    float lift=smoothstep(.56,1.,travel);
    float extra=sideRoom*lift*max(0.,197.*scale-room);
    float rise=(room+extra)*.68;
    if(rig==${i.Rig.lighthouse}){
      voxel.y-=rise*beam*above;
      voxel.x+=beam*above*(24.*pull.x+.132*(contact.x-pivot.x));
      yaw=.17+beam*.35*pull.x;
      solid=true;
    }else{
      float side=max(pivot.x-center.x,center.x-pivot.x-103.*scale);
      voxel.y-=local*base*42.*smoothstep(55.*scale,121.*scale,side);
      voxel.xy+=vec2(-.42,.26)*voxel.z;
    }
    // Distribute the horizontal travel across the width of the headland,
    // keeping its basalt columns plumb and the lighthouse on its footing.
    float bank=rig==${i.Rig.lighthouse}?1.:smoothstep(-45.,pivot.x-52.*scale,voxel.x);
    float ledge=rig==${i.Rig.coast}?max(0.,voxel.x-pivot.x-119.*scale):0.;
    float lean=max(0.,stepOut*travel*bank-ledge*.63);
    shift+=vec2(lean,-base*island*(room+extra)*.32);
    energy=max(island,beam);
  } else if(rig==${i.Rig.cloud}){
    float reach=power*falloff(pivot-contact,vec2(267.,202.));
    shift=vec2(66.*pull.x,-56.)*reach*scale;
    shift.y-=local*(24.+26.*random)*scale;
    yaw=.205+eye.x*.12+reach*pull.x*.33;
    pitch=.178+.067*eye.y;
    energy=max(reach*.5,local);
    solid=true;
  } else if(rig==${i.Rig.cable}){
    float lift=power*falloff(vec2(voxel.x-contact.x,603.-contact.y),vec2(279.*widthFactor,263.));
    voxel.y-=lift*101.*(1.-smoothstep(668.,813.,voxel.y));
    energy=lift;
    voxel.xy+=voxel.z*vec2(-.51,.31);
  } else {
    voxel.xy+=voxel.z*vec2(-.51-.11*eye.x,.31+.064*eye.y);
    if(rig==${i.Rig.grove}){
      float rise=power*falloff(pivot-contact,range*1.1);
      float crown=clamp((pivot.y-voxel.y)/max(1.,scale),0.,1.);
      voxel.y-=rise*crown*(.64*scale+27.);
      voxel.x+=rise*crown*pull.x*scale*.25;
    }else if(kind==${i.Motion.water} || kind==${i.Motion.float}){
      shift.y-=local*(kind==${i.Motion.water}?28.:41.);
      shift.x+=pull.x*local*23.;
    }else if(kind==${i.Motion.wing}){
      shift-=local*vec2(32.*sign(contact.x-center.x),81.);
    }
  }
  if(solid){
    voxel.xy-=pivot;
    voxel.xz=rot(yaw)*voxel.xz;
    voxel.yz=rot(-pitch)*voxel.yz;
    voxel.xy=rot(roll)*voxel.xy*magnify+pivot;
  }
  voxel.xy+=shift;
  voxel.y-=pulse*energy*25.;

  // Only physical pieces of the outer skin come free. As the brush slows
  // the wake closes and the same pieces key into their new raised sockets.
  if(power>.001 && rig!=0 && ink>0. && kind!=${i.Motion.water} &&
     kind!=${i.Motion.beacon} && kind!=${i.Motion.train} && kind!=${i.Motion.rotor} &&
     kind!=${i.Motion.district} && rig!=${i.Rig.balloon}){
    float mask=rig==${i.Rig.whale} ? (extrusion<size.x*.76 ? (c<0.?1.:.21) : 0.) : 1.;
    float small=step(longest,39.)*step(1.49,min(size.x,size.y));
    float seed=hash(instance+185.);
    float ribbon=sin(5.*random+center.x*.017+center.y*.012-t*1.87);
    float peel=smoothstep(.65,.99,random)*small;
    if(rig==${i.Rig.bridge} || rig==${i.Rig.cable} ||
       rig==${i.Rig.lighthouse} || rig==${i.Rig.building}) mask=0.;
    if(rig==${i.Rig.foothill})mask*=.65;
    if(rig==${i.Rig.island} && center.y<pivot.y)mask*=.09;
    if(rig==${i.Rig.island} && (kind==${i.Motion.fall}||kind==${i.Motion.spindrift}))mask=0.;
    if(rig==${i.Rig.coast} && center.x>pivot.x && center.y<pivot.y)mask=0.;
    float carry=max(wake,local*.84)*(.15+1.12*moving)+.88*surge*energy;
    loose=sat(peel*mask*carry*(.74+.32*ribbon));
    vec3 tile=(corner-.5)*min(13.,3.+longest*.63);
    tile.xy=rot(random*6.28+loose*3.8)*tile.xy;
    tile.yz=rot(seed*6.28+loose*3.3)*tile.yz;
    vec3 towards=vec3(vec2(pull.x*114.+(seed-.5)*163.+34.*ribbon,
       -86.-125.*seed+51.*pull.y+42.*ribbon),96.+124.*seed);
    voxel+=(towards+tile-vec3((corner.xy-.5)*size,(corner.z-.5)*extrusion))*loose;
  }
  light=vec2(energy,loose);
`,d=`
uniform vec4 canvas;
float clearance(vec2 screen){
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=smoothstep(.026,.112,horizon)*(1.-smoothstep(.839,.999,horizon));
  if(canvas.w>0.)mask*=1.-smoothstep(canvas.w-112.,canvas.w,screen.x);
  return mask;
}
`,h=`
vec3 albedo(int rig,int kind,float ink){
  int material=int(surface.y);
  vec3 gold=vec3(1.,.65,.21);
  vec3 pearl=vec3(1.,.88,.64);
  vec3 slate=vec3(.12,.26,.39);
  vec3 lagoon=vec3(.045,.82,.79);
  if(material==${i.Material.glass})return vec3(.026,.08,.14);
  if(material==${i.Material.water} || kind==${i.Motion.foam})
    return mix(lagoon,vec3(.84,1.,1.),ink<0.?.91:sat(ink));
  if(material==${i.Material.lamp} || ink<0.)return mix(gold,pearl,.44);
  if(kind==${i.Motion.water})return mix(vec3(.05,.41,.72),lagoon,sat(ink*3.));
  if(material==${i.Material.foliage})
    return mix(vec3(.02,.29,.3),vec3(.38,.78,.33),sat(1.2-ink*1.76));
  if(rig==${i.Rig.whale}){
    // The model stores the longitudinal section and its shaded belly.
    float back=smoothstep(.29,.45,ink);
    float wave=.5+.5*sin(9.*motion.y+.027*rect.y);
    vec3 blue=mix(vec3(.031,.14,.49),lagoon,.07+.5*wave);
    return mix(vec3(.52,.79,.97),blue,back);
  }
  if(rig==${i.Rig.cloud} || kind==${i.Motion.wing})
    return mix(vec3(.53,.63,.91),pearl,sat(.58+(joint.z-rect.y)/85.-ink));
  if(rig==${i.Rig.bridge} || rig==${i.Rig.cable}){
    if(kind==${i.Motion.suspension} || kind==${i.Motion.train})return gold;
    return mix(vec3(.32,.075,.064),vec3(1.,.49,.16),sat(.96-ink));
  }
  if(rig==${i.Rig.lighthouse} || rig==${i.Rig.balloon})
    return mix(pearl,vec3(.93,.22,.095),smoothstep(.24,.43,ink));
  if(material==${i.Material.snow})return vec3(.93,.95,1.);
  if(material==${i.Material.stone}){
    if(rig==${i.Rig.island}){
      float rim=smoothstep(-18.,34.,(joint.z-rect.y)/joint.w);
      return mix(vec3(.24,.22,.31),vec3(.15,.64,.39),rim);
    }
    float ridge=smoothstep(275.,620.,joint.z-rect.y);
    return mix(slate,vec3(.35,.49,.77),ridge);
  }
  if(kind==${i.Motion.district} || rig==${i.Rig.building})
    return mix(slate,vec3(.19,.7,.78),hash(floor(joint.y+motion.y)));
  if(rig==${i.Rig.island} || kind==${i.Motion.float})
    return mix(pearl,vec3(.87,.25,.1),smoothstep(.28,.48,ink));
  return paint.y<.04 ? gold : slate;
}
`,x=`#version 300 es
${n.cinemaCoordinates}
${l.foundryLots}
${r.pigmentVertex}
layout(location=0) in vec4 rect;
layout(location=1) in vec4 paint;
layout(location=2) in vec4 motion;
layout(location=3) in vec4 joint;
layout(location=4) in vec2 surface;
uniform vec2 viewport;
uniform float elapsed;
uniform float illumination;
uniform float quiet;
uniform vec4 canvas;
uniform vec4 copyBox;
uniform bool isFlight;
uniform bool flares;
uniform int terrainPass; // 0: single pass, 1: solid rock, 2: remaining surfaces
uniform float firstInstance;
uniform float night;
uniform vec4 tip; // contact in model units, pressure, speed
uniform vec2 trail;
uniform float density;
out vec4 tone;
out vec3 position;
out vec2 light;
out vec3 cell;
const float H=${i.ART_HEIGHT}.;
float falloff(vec2 delta,vec2 extent){
  vec2 q=delta/extent;
  return exp(-dot(q,q));
}
${c}
${h}
void main(){
  pigment=vec3(0.);
  reveal=0.;
  int rig=int(joint.x);
  vec3 corner=vec3(gl_VertexID&1,(gl_VertexID>>1)&1,gl_VertexID>>2);
  if(flares)corner=vec3(.5,.5,1.);
  float instance=flares?float(gl_VertexID):firstInstance+float(gl_InstanceID);
  vec3 vertex=corner;
  if(isFlight)corner=vec3(.5,.5,1.);
  cell=corner;
  float t=elapsed;
  float W=canvas.z;
  float depth=paint.y;
  float ink=paint.x;
  float extrusion=paint.z;
  float opacity=paint.w;
  vec2 center=rect.xy+rect.zw*.5;
  vec2 size=rect.zw;
  float random=hash(instance+6.);
  float rotate=0.;
  float unit=canvas.y/H;
  float path=(viewport.y*.5-canvas.x-canvas.y*.5)/max(canvas.y,viewport.y*.81);
  float pass=path*quiet;
  float a=motion.y,b=motion.z,c=motion.w;
  int kind=int(motion.x);
  vec2 pivot=joint.yz;
  float scale=joint.w;
  float z=surface.x;
  light=vec2(0.);
  if(isFlight && abs(phase)>=1.){
    carry(vec2(0.),vertex);
    return;
  }
  if(isFlight && city){
    // Choose a real lot on the corresponding bank. Reuse the foundry's
    // off-axis projection, including the portrait crop and pointer.
    float id=float(gl_InstanceID);
    float edge=mix(6.,15.,portrait);
    float lane=floor(mix(edge,32.,sq(hash(id+25.))));
    float slot=64.*floor(hash(id+147.)*9.)+mix(lane,63.-lane,mod(id,2.));
    if(id<2.)slot=landmark(1.-id);
    vec3 block;
    panorama=phase<0.?1.:0.;
    vec3 roof=lot(slot,block);
    roof+=axon(vec3(0.,-block.y*(.62+.38*hash(id+453.)),0.));
    vec2 q=(roof.xy+vec2(eye.x,-eye.y)*(.012+.105*roof.z))/(1.-.29*roof.z);
    vec2 socket=(q/vec2(aspect,1.)+.5)*vec2(viewport.x,canvas.y);
    carry(socket+vec2(0.,canvas.x),vertex);
    return;
  }
  if(kind==${i.Motion.wind}) {
    center+=vec2(b*sin(.19*t+a),c*cos(.32*t+a));
  } else if(kind==${i.Motion.water}) {
    center+=vec2(b*sin(.48*t+a),c*sin(.87*t+2.*a));
    size.x*=.87+.28*sin(1.35*t+a);
    opacity*=.76+.24*sin(1.25*t+a);
  } else if(kind==${i.Motion.train}) {
    center.x+=fract(a+t*b+pass*.24)*(W+c)-c*.5;
  } else if(kind==${i.Motion.cable}) {
    float along=fract(a+t*b+.049*pass)*1.16-.08;
    center+=vec2(along*W,659.-166.*along+56.*4.*along*(1.-along)+c);
  } else if(kind==${i.Motion.wing}) {
    center.x+=54.*sin(t*.32+c);
    center.y+=12.*sin(t*.78+c)+.74*abs(b)*sin(t*4.71+a);
  } else if(kind==${i.Motion.fall}) {
    float d=fract(t*195./b+c);
    center.y=a+d*b;
    opacity*=smoothstep(0.,.045,d)*(1.-smoothstep(.94,1.,d));
  } else if(kind==${i.Motion.float}) {
    center+=vec2(b*sin(.29*t+a),c*sin(.58*t+a));
  } else if(kind==${i.Motion.rotor}) {
    float twist=clamp((tip.x-a)/(262.*scale),-1.,1.);
    float reach=tip.z*falloff(vec2(a,b)-tip.xy,vec2(361.,297.)*scale);
    rotate=t*c+pass*.45+reach*(2.88*twist+1.7);
    float blade=smoothstep(.573,.984,entrance);
    center=vec2(a,b)+rot(rotate)*(center-vec2(a,b))*blade;
    opacity*=blade;
  } else if(kind==${i.Motion.beacon}) {
    float beam=tip.z*falloff(vec2(a,b)-tip.xy,vec2(242.,317.)*max(.72,c));
    float sweep=mix(cos(t*.67),tanh((tip.x-a)/63.),beam);
    float gap=center.x-a;
    center.y+=gap*beam*clamp((tip.y-b+56.)/208.,-.65,.62);
    center.x+=beam*gap*.23;
    size.x*=1.+.23*beam;
    center.x=a+(center.x-a)*sweep;
    size.x*=abs(sweep)+.05;
    opacity*=(.66+.34*sin(t*.67)+beam)*abs(sweep);
    ink=mix(.32,ink,night);
  } else if(kind==${i.Motion.spindrift}) {
    float d=fract(a+t*.79);
    center+=vec2((b-18.)*d,-sin(d*3.14159)*c);
    opacity*=sin(d*3.14159);
  } else if(kind==${i.Motion.glint}) {
    opacity*=.7+.3*sin(t*1.36+a);
  } else if(kind==${i.Motion.foam}) {
    float d=fract(a+t*.42);
    center.x+=d*b;
    center.y+=c*sin(d*3.14159);
    opacity*=sin(d*3.14159);
  }
  float longest=max(size.x,size.y);
  ${f}
  // Rock opacity is uniform across the eight corners. Once grown, reject
  // the other pass before doing the pointer deformation a second time.
  if(terrainPass!=0 && entrance>=1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  vec3 piece=vec3(rot(rotate)*((corner.xy-.5)*size),(corner.z-.5)*extrusion);
  if(scatter>0.)piece.yz=rot(spin)*piece.yz;
  vec3 voxel=vec3(center,z-.5*extrusion)+piece;
  ${p}
  ${s}
  // During entry the growth wave also changes the columns' opacity.
  if(terrainPass!=0 && entrance<1. && (terrainPass==1)!=(opacity>=1.)){
    gl_Position=vec4(-4.,0.,0.,1.);
    return;
  }
  // Off-axis camera. Nearer banks travel faster than the horizon.
  float zoom=1.+pass*(depth-.2)*.16;
  vec2 origin=vec2(.5*W,.69*H);
  voxel.xy=origin+(voxel.xy-origin)*zoom;
  voxel.xy+=eye*vec2(18.,10.)*(depth-.2);
  voxel.xy+=pass*vec2((depth-.35)*47.,(.39-depth)*135.);
  if(isFlight) {
    carry(voxel.xy*unit+vec2(0.,canvas.x),vertex);
    return;
  }
  position=voxel;
  // Local Z orders the visible faces. Break ties between coplanar details
  // with their creation order so windows stay on the wall without shimmer.
  float order=(depth-.5)*3800.+voxel.z+instance*.0009;
  if(flares){
    float radius=rig==${i.Rig.cable}?79.:rig==${i.Rig.lighthouse}?202.:133.;
    gl_PointSize=clamp(unit*density*radius*(1.+.38*light.x),1.,266.);
    opacity*=.84+.13*cos(t*1.83+random*8.);
  }
  vec2 screen=voxel.xy*unit+vec2(0.,canvas.x);
  if(tipLight.z>0. && !flares){
    pigment=albedo(rig,kind,ink);
    // Use the same contact field that bends the spine, lifts the crags
    // and tensions the cables. A moving surface can leave the pointer.
    float influence=light.x;
    if(rig==${i.Rig.bridge} || rig==${i.Rig.cable}){
      float span=abs(voxel.x-contact.x)/widthFactor;
      influence=max(influence,power*bell(span/415.)*bell((contact.y-511.)/378.));
    }
    if(rig==${i.Rig.whale})influence*=1.33;
    // Background layers collect reflected light without flattening the
    // contrast between the landmark and the distant shore.
    float layer=rig==0?.45:rig==${i.Rig.building}?.72:1.;
    float contactLight=smoothstep(.10,.88,influence);
    float direct=revealAt(screen,screen);
    reveal=max(contactLight,direct*.62)*layer;
    if(illumination<1. && reveal>0.){
      // Run along a spine or a cable, but climb terraces from below.
      bool span=rig==${i.Rig.whale} || rig==${i.Rig.bridge} || rig==${i.Rig.cable};
      vec2 offset=center-tip.xy;
      float delay=span ? abs(offset.x)/max(540.,.44*W) :
        (abs(offset.x)*.63+max(0.,-offset.y))/455.;
      float arrival=illumination*1.24-min(1.,delay+.045*random);
      pigment=mix(vec3(1.,.76,.32),pigment,smoothstep(.05,.23,arrival));
      reveal*=smoothstep(-.06,.13,arrival);
    }
    reveal=max(reveal,front(length(screen-LIGHT_WAVE.xy)));
  }
  tone=vec4(mix(ink,.48,scatter*.65),surface.y,depth,opacity);
  gl_Position=vec4(2.*screen.x/viewport.x-1.,1.-2.*screen.y/viewport.y,-order*.00032,1.);
}
`,m=`#version 300 es
precision highp float;
in vec4 tone;
in vec3 position;
in vec2 light;
in vec3 cell;
uniform bool isFlight;
uniform bool flares;
uniform float night;
uniform vec2 viewport;
uniform vec2 eye;
uniform vec4 tip;
uniform float density;
${d}
${r.pigmentFragment}
layout(location=0) out vec4 color;
void main(){
  paintLayer=vec4(0.);
  if(flares){
    vec2 p=(gl_PointCoord-.5)*2.;
    float r=length(p);
    vec2 screen=vec2(gl_FragCoord.x/density,viewport.y-gl_FragCoord.y/density);
    vec2 q=abs(mat2(.873,.488,-.488,.873)*p);
    float crossLight=.51*exp(-abs(p.y)*125.-abs(p.x)*4.2)
       +.26*exp(-min(q.x,q.y)*106.-max(q.x,q.y)*7.5);
    float core=exp(-r*r*1350.)+.38*exp(-r*r*81.);
    float halo=core+crossLight+.079*exp(-r*r*5.2);
    float a=clamp(halo*tone.w*(1.+light.x)*(1.-smoothstep(.6,1.,r)),0.,1.);
    a*=clearance(screen);
    color=vec4(mix(vec3(1.),vec3(1.,.93,.79),night*.68)*a,a);
    return;
  }
  vec3 normal=cross(dFdx(position),dFdy(position));
  vec3 N=normal*inversesqrt(max(1e-10,dot(normal,normal)));
  if(N.z<0.)N=-N;
  float opacity=tone.w;
  if(opacity<.003)discard;
  vec3 key=normalize(vec3(-.57+.33*eye.x,-.78-.19*eye.y,.58));
  float sun=max(0.,dot(key,N));
  float ink=tone.x;
  if(isFlight){
    opacity*=smoothstep(16.,86.,position.y)*(1.-smoothstep(viewport.y-46.,viewport.y,position.y));
    vec3 day=vec3(250.,251.,252.)/255.-vec3(.645,.622,.569)*ink*(1.29-.64*sun);
    vec3 dark=vec3(22.,23.,26.)/255.+vec3(.655,.683,.737)*ink*(.56+.78*sun);
    color=vec4(mix(day,dark,night)*opacity,opacity);
    return;
  }

  // Let the turning faces and individual lifted blocks catch the light.
  vec2 delta=position.xy-tip.xy;
  float near=tip.z*exp(-dot(delta,delta)*.000021);
  float silver=max(0.,dot(N,normalize(vec3(.47-.28*eye.x,-.74,.54))));
  int material=int(tone.y);
  float gloss=material==${i.Material.metal} ? .84 :
              material==${i.Material.snow} ? .62 : material==${i.Material.skin} ? .72 : .33;
  float keyLight=.46*sun+.29*silver+.25*max(0.,-N.y);
  float edge=pow(max(0.,1.-abs(N.z)),2.);
  float shine=gloss*(pow(silver,6.)*.36+edge*.24+near*.18);
  float ripple=light.x*.13+light.y*.47;
  float body=clamp(ink,0.,1.);
  vec3 band=min(cell,1.-cell);
  // The two coordinates on a face vary; the third is constant. Avoid
  // hairlines and aliasing on elements already smaller than a pixel.
  vec3 pixels=band/max(fwidth(cell),vec3(.00001));
  vec3 aa=step(vec3(.0001),fwidth(cell));
  float rim=1.-smoothstep(.05,.76,min(min(pixels.x+2.*(1.-aa.x),pixels.y+2.*(1.-aa.y)),pixels.z+2.*(1.-aa.z)));
  float seam=rim*(material==${i.Material.skin}?.13:material==${i.Material.stone}?.076:.036);
  float value=body*(1.13-.57*keyLight);
  float day=1.-1.19*value+body*(shine+.22*ripple+seam);
  if(material==${i.Material.snow})day+=.07;
  if(material==${i.Material.foliage})day-=.044;
  float dark=body*(.71+.65*keyLight+shine+seam)+ripple*min(.74,body*2.);
  if(material==${i.Material.snow})dark+=.35;
  if(material==${i.Material.glass}){day=.014; dark=.061;}
  if(ink<0.){
    day=.97;
    dark=.12+.88*abs(ink);
  }
  float base=clamp(mix(day,dark,night),.016,1.);
  vec3 colorBank=mix(vec3(.91,.954,1.),vec3(1.,.961,.887),ink<0.? .94 : .15+near*.46);
  color=vec4(colorBank*base*opacity,opacity);
  paintLayer=blockPaint(opacity);
  if(reveal>.001){
    // Glancing sunlight runs across the exposed facets as the model rises.
    float top=max(0.,-N.y);
    float glint=pow(silver,5.);
    float bandPhase=.022*position.y+.009*position.x-.015*position.z;
    float crest=pow(.5+.5*cos(bandPhase+LIGHT_WAVE.w*1.94),10.);
    float sunlit=clamp(.69*top+.42*glint+.29*rim*top,0.,1.);
    float diffuse=.26+.53*sun+.23*body+.28*silver;
    vec3 surfaceColor=pigment*diffuse;
    vec3 dawn=vec3(1.,.68,.29);
    float fleck=(.16+.74*crest)*sunlit;
    surfaceColor=mix(surfaceColor,dawn,.25*sunlit);
    surfaceColor+=dawn*(.89*fleck+.19*rim*glint);
    if(material==${i.Material.snow})
      surfaceColor=mix(vec3(.38,.56,.87),vec3(1.,.82,.57),min(1.,.77*top+.52*sun+.29*crest));
    if(material==${i.Material.skin}){
      float caustic=.5+.5*sin(.044*position.x+.063*position.y+LIGHT_WAVE.w*2.);
      surfaceColor+=vec3(.12,.87,1.)*crest*(.19+.65*top)*caustic;
    }
    if(ink<0. || material==${i.Material.water})surfaceColor=pigment;
    surfaceColor=mix(surfaceColor,vec3(1.,.81,.38),light.y);
    paintLayer.rgb=clamp(surfaceColor,0.,1.)*paintLayer.a;
  }
}
`,v=`#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 viewport;
${d}
uniform float cardInset;
uniform vec4 tip;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${t.silverPrint}

void main(){
  vec2 screen=vec2(tex.x,1.-tex.y)*viewport;
  float horizon=(screen.y-canvas.x)/canvas.y;
  float mask=clearance(screen);
  if(cardInset>0.){
    // Clip the drifting banks to the inside of the real rounded card.
    vec2 halfSize=vec2(viewport.x*.5-cardInset,canvas.y*.5);
    vec2 local=screen-vec2(viewport.x*.5,canvas.x+halfSize.y);
    vec2 corner=abs(local)-halfSize+16.;
    float edge=length(max(corner,vec2(0.)))-16.;
    mask=1.-smoothstep(-1.6,-.2,edge);
  }
  if(mask<=0.){color=vec4(0.);return;}
  vec2 p=vec2(tex.x,horizon);
  vec2 scale=vec2(viewport.x/canvas.y,1.);
  vec2 a=(p-lamps.xy)*scale;
  vec2 b=(p-lamps.zw)*scale;
  float hover=tip.z*spot((p*scale-tip.xy/${i.ART_HEIGHT}.)*3.9);
  float mainLight=spot(a*3.);
  float key=.67+.255*mainLight+.19*spot(b*3.2);
  float illumination=key+(.36+.19*tip.w)*hover;
  vec4 plate=texture(film,tex);
  if(cardInset>0.)mask*=plate.a;
  vec3 rgb=develop(plate,texture(tight,tex),texture(soft,tex),texture(wide,tex),
    a,b,mainLight,illumination,hover);
  // Blend the fine edge information from the undiffused negative back
  // into the print. Faint masonry joints survive even on a white page.
  float fresnel=dot(plate.rgb,vec3(.29,.53,.18));
  vec3 chalk=vec3(250.,251.,252.)/255.-vec3(.72,.695,.636)*max(plate.a-fresnel,0.);
  vec3 slate=vec3(22.,23.,26.)/255.+vec3(.60,.633,.708)*fresnel;
  rgb=mix(rgb,mix(chalk,slate,dark),mix(.5,.33,dark));
  rgb=prismLight(rgb,plate,screen,viewport,cardInset>0.?.76:1.,true);
  if(cardInset>0.) {
    // Clouds rise out of the card surface in both themes.
    vec3 card=mix(vec3(1.),vec3(30.,31.,35.)/255.,dark);
    vec3 base=mix(vec3(250.,251.,252.),vec3(22.,23.,26.),dark)/255.;
    rgb=card+(rgb-base)*mix(.91,1.58,dark);
  }
  color=vec4(rgb*mask,mask);
}
`;var g=e.i(146289);function u(e,t,o,a,l){let r=e.width,n=e.random,s=l*e.unit,c=24*s;e.plane=o;for(let o=-80;o<r+70;o+=c){let l=2*Math.abs(o/r-.5),c=.69*(0,i.bell)((l-.86)*6)+.39*l,f=(0,i.snap)(s*(25+(n()**2*.76+.48)*235*c+52*n()),6),p=s*(16+24*n()),d=a*(.733+.339*n()),h=t-f;e.rig(i.Rig.building,o+p/2,t,p),e.box(o,h,p,f,d,13*s),e.box(o,h,Math.max(2.4*s,.16*p),f,1.16*d,5*s),e.box(o+.81*p,h,Math.max(2.2*s,.19*p),f,.8*d,8*s),e.box(o-1.4*s,h,p+2.8*s,3.2*s,.9*d,15*s);for(let t=0;t<p/s-6;t+=7)for(let a=6;a<f/s-6;a+=11){if(n()>.54)continue;let i=n()>.84;e.box(o+(t+3)*s,h+a*s,3.4*s,5*s,i?-.826:.32*d,s,i?.78:.61)}let x=h,m=o,v=p,g=1+Number(n()>.4)+Number(n()>.74);for(let t=0;t<g;t++){let o=v*(.11+.08*n()),a=Math.max(5*s,f*(.075+.065*n())/(1+.5*t));m+=o,v-=2*o,x-=a,e.box(m,x,v,a+1,d*(1.01+.05*t),s*(11-2*t)),e.box(m-1.2*s,x,v+2.4*s,2.6*s,.88*d,s*(13-2*t)),e.box(m+.22*v,x+4*s,.5*v,2.2*s,.55*d,3*s)}let u=.58*v,b=m+(v-u)*.5;if(e.box(b,x-6*s,u,7*s,.93*d,9*s),e.box(b-s,x-7*s,u+2*s,2*s,.78*d,10*s),n()>.48&&(e.box(b+.2*u,x-13*s,.44*u,6*s,1.06*d,6*s),e.box(b+.16*u,x-14*s,.52*u,1.8*s,.84*d,7*s)),n()>.56){let t=m+v*(.34+.3*n()),a=(20+32*n())*s;e.box(t,x-a-6*s,2*s,a,.92*d,s),e.box(t-3*s,x-.62*a,8*s,1.8*s,.86*d,s),e.moving(i.Motion.glint,.1*o),e.box(t-s,x-a-8*s,4*s,3*s,-.93,1),e.still()}}e.rig()}function b(e,t,o,a,i,l,r){let n=o-t,s=a!==i||e.stacked?.75:2.46,c=Math.cosh(s)-1;for(let o=0;o<=n;o+=3){let f=o/n,p=1-(Math.cosh((1-2*f)*s)-1)/c,d=a+(i-a)*f+l*p;e.box(t+o,d,3.52,4.2*r,.587,3*r),e.box(t+o,d+9*r,3.64,2.6*r,.419,2*r),Math.round(o/3)%9==0&&e.box(t+o,d,2.7*r,645-d,.371,1.7*r)}}function y(e,t,o,a){let l=e.random,r=765-o,n=29*a;for(let l=0;l<2;l++){let s=t+36*l*a,c=o-18*l*a,f=c+r;e.box(s-12*a,c-8,23*a,13*a,.481,11*a),e.box(s-7*a,c-16,15*a,9*a,.626,8*a),e.box(s-4*a,c-22,6*a,6*a,-.93,3*a,1,1,1===l?i.Material.lamp:i.Material.metal);let p=0;for(let t=c;t<f-2;t+=n,p++){let o=Math.min(n+1.5,f-t);e.box(s-12*a,t,26*a,o,.549,13*a),e.box(s-9*a,t+2.6*a,6*a,Math.max(2,o-5*a),.332,3*a),e.box(s+6.5*a,t+2*a,5.5*a,Math.max(2,o-4*a),.635,7*a),e.box(s-14*a,t+o-3.4*a,30*a,4.4*a,.664,15*a),e.box(s-11*a,t,24*a,2.6*a,.44,10*a),p%2==0&&e.box(s-3*a,t+9*a,2.4*a,4*a,.3,2*a)}e.box(s-15*a,c+5*a,31*a,8*a,.664,14*a)}let s=[.08,.274,.47,.802];for(let i=0;i<s.length;i++){let l=o+s[i]*r;if(e.box(t-4*a,l,42*a,8.5*a,.58,14*a),e.box(t-4*a,l,42*a,2.4*a,.42,7*a),e.box(t-a,l+8.5*a,36*a,2.8*a,.667,9*a),i+1<s.length){let n=o+s[i+1]*r;e.line(t+6*a,l+9*a,t+32*a,n,3.3*a,.61,9*a),e.line(t+32*a,l+9*a,t+6*a,n,3.3*a,.44,6*a),e.box(t+4*a,n-3*a,30*a,3.2*a,.52,8*a)}}e.box(t-24*a,737,86*a,39,.57,22),e.box(t-30*a,756,98*a,22,.666,20);for(let o=0;o<18;o++)e.moving(i.Motion.water,t+o,9,3),e.box(t+(l()-.5)*62*a,765+7*o,18+61*l()*a,4,.29,3,.68-.028*o);e.still()}function w(e,t,o,a,l,r,n){let s=e.random,c=e.compact?9:r>.4?11:15,f=.5*a,p=Math.ceil(f/c),d=l-o,h=Math.round(Math.min(26,.62*f/c));e.rig(i.Rig.summit,t,l,f);for(let a=-Math.round(.69*h);a<=h;a++){let f=a/h,x=a*c;for(let a=-p;a<=p;a++){let h=a/p,m=t+(a-.5)*c,v=h+.19*f+.036*Math.sin(8.2*f),g=Math.hypot(h,.91*f),u=Math.atan2(f,h),b=Math.cos(7*u+n+.17*Math.sin(11*g)),y=Math.sin(14*u+n+.44*Math.sin(6*g)),w=g*(.96+(.11*b+.045*y+.037*Math.sin(21*u+n))+.089*Math.sign(v)),M=(11*Math.sin(32*h+6*f+n)+7*Math.cos(24*f-11*h))*(0,i.clamp)(6*g),k=(0,i.snap)(o+w*d+M+c*s()*.75,.76*c);if(k>=l-6)continue;let $=k<o+d*(.28+.139*b+.071*y+.062*s()),z=r*(v>0?.97:.62)*(.86+.11*y+.18*s())*(1-.35*(0,i.clamp)((g-.4)*1.7)),R=c*(.76+.61*s());e.box(m,k+.6*R,c+1,l-k+c,z,c+1,1,x,i.Material.stone);let A=$?z*(.24+.24*s()):.83*z;if(e.box(m-.1,k,c+1.2,R,A,c+1.7,1,x+.5,$?i.Material.snow:i.Material.stone),s()>.68){let t=c*(.31+.48*s());e.box(m+s()*(c-t),k-.68*t,t,t,.79*A,t,1,x-s()*(c-t),i.Material.snow)}}}e.rig()}function M(e,t,o,a,l,r,n){let s=e.random;for(let c=-50;c<e.width*l;c+=10){let f=c/(e.width*l),p=t<0?c:e.width-c-10,d=(0,i.snap)(o(f)+8*s(),6),h=r*(.83+.22*s()+.12*Math.sin(.033*c)),x=a+7*Math.cos(.035*c)+(0,i.snap)(8*s());e.box(p,d,10.75,x-d,h,9);for(let t=0;t<5;t++){let t=d+14*Math.floor(s()*(a-d)*.068);e.box(p,t,4+8*s(),Math.min(x-t,15+34*s()),h*(.61+.32*s()),5,.88)}e.box(p,d,11,5+8*s(),.6*h,9),x<870&&(e.box(p-2,x-7,15,7,1.07*h,5),e.reflection(p,x,10,.8*h)),.73>s()&&e.pine(p,d+1,(.3+.95*s())*n,1.12*h)}}function k(e,t,o,a){let l=(t,o,i,l,r,n)=>{e.box(t*a,o*a,i*a,l*a,r,n*a)};e.moving(i.Motion.cable,t,o,o<0?7*a:0),l(-5,-3,12,6,.78,3),l(-1,0,4,26,.7,3),l(-15,21,31,5,.7,4),l(-19,26,39,22,.69,9),l(-16,48,33,5,.63,8),l(-14,53,29,2,.47,5);for(let e=0;e<3;e++)l(-16+12*e,29,9,11,1===e?-.91:.12,1.5);l(-17,43,33,2,.24,1),e.box(12*a,42*a,4*a,3*a,-.98,2*a,1,a,i.Material.lamp),e.still()}function $(e,t,o,a,l){let r=(i,l,r,n,s,c=1)=>{e.box(t+i*a,o+l*a,r*a,n*a,s,c*a)};e.moving(i.Motion.float,l,18*Math.sqrt(a),3*a),r(-2,-91,2,89,.68,2),r(-37,-9,73,6,.591,4),r(-32,-3,62,5,.667,3),r(-26,0,52,4,.568,2),r(-7,-94,15,4,.54);for(let e=0;e<23;e++){let t=1+Math.floor(1.56*e);r(-t-4,-86+3.1*e,t,3.8,.36-.09*Math.sin(.13*e),2),e>6&&r(1,-86+3.1*e,(e-5)*1.67,3.6,.192,2)}r(-18,-14,33,5,.385);for(let e=0;e<10;e++)r(-22+6*Math.sin(e),7+4*e,43-3*e,2,.18-.013*e);e.still()}function z(e,t,o,a,l,r,n,s,c,f,p=!1){let d=e.random,h=Math.hypot(l,r),x=Math.ceil(h);for(let m=0;m<=x;m++){let v=m/x,g=n*Math.sin(Math.PI*v),u=s*(.6*(1-v)+.75*Math.sin(v*Math.PI));for(let n=-Math.floor(u);n<=u;n++){let s=n+g,x=l*v-r*s/h,m=r*v+l*s/h,b=Math.abs(n)/Math.max(.01,u);e.moving(i.Motion.whale,f+(p?0:x/149),e.unit,p?v:0),e.box(t+(0,i.snap)(x,.5)*a,o+(0,i.snap)(m,.5)*a,1.52*a,1.52*a,c*(.92-.23*b+.12*d()),a*(1.05+2*(1-b)),1,e.z+a*(p?8*v:.26*x))}}}function R(e,t,o,a,i){e.box(t,o-23*a,51*a,24*a,.55*i,13*a);for(let l=0;l<5;l++)e.box(t+(3*l-4)*a,o-(26+3*l)*a,(59-6*l)*a,4*a,i,14*a);for(let l of(e.box(t+35*a,o-48*a,6*a,14*a,.89*i,5*a),e.box(t+19*a,o-16*a,9*a,17*a,i,3*a),[7,32,41]))e.box(t+l*a,o-15*a,5*a,8*a,-.84,a)}function A(e,t,o,a,l,r){let n=e.random,s=10*a;e.rig(i.Rig.island,t,o,a),e.material=i.Material.stone;for(let r=-24;r<=24;r++){let c=r/24,f=t+s*r,p=s*(6*Math.sqrt(1-c*c)+.6*Math.sin(7*c));e.z=p;let d=(37+151*(0,i.bell)(2.29*c)+38*n()+48*(0,i.bell)((c+.51)*7))*Math.sqrt(1-c*c),h=l*(.67+.16*Math.sin(13*c)+.26*n()+.135*c),x=o+(11*Math.sin(5*c)+(0,i.snap)(5*n(),4)-11*c*c)*a;e.box(f,x,s+1,d*a,h,2*p+s);for(let t=0;t<d/13;t++){let o=s*(.6+.38*Math.sin(3.12*r+.21*t)),i=x+13*t*a;e.box(f,i,.96*s,Math.min(13*a,x+d*a-i),h*(.87+.16*Math.cos(t+.59*r)),o,1,p+o)}for(let t=0;t<3;t++)e.box(f,x+d*a*.57*n(),.52*s,(.24*d*n()+4)*a,.788*h,.53*s);if(e.box(f,x-3*a,s+1,17*a,.54*h,s),e.box(f,x-5*a,s+1,6*a,.33*h,s),n()>.38){e.moving(i.Motion.float,.11*r,3,12*n()+4);let t=s*(.25+n());e.box(f,x+d*a+(9+43*n())*a,t,t,.83*h,.92*t),e.still()}}for(let i=-23;i<=23;i++){let c=i/24,f=t+i*s,p=Math.round(6*Math.sqrt(1-c*c));for(let t=-p;t<=p;t++){e.z=t*s;let p=o+a*(-55+1.27*Math.max(0,t)**2+8*c*c+4*Math.cos(1.2*i+t)),d=l*(.46+.18*n()+.09*Math.sin(.4*i+.6*t));e.box(f,p,s+.83,o-p+15*a,d,s+a),e.box(f,p-2*a,s+.88,4*a,.69*d,s+a,1,e.z+a),t<0&&("forest"===r||Math.abs(c)>.45)&&n()>.38&&e.pine(f,p+3*a,(22+68*n())*a,l*(.68+.4*n()))}}e.material=i.Material.block,e.z=0,"town"===r?function(e,t,o,a,l){let r=e.random,n=o-49*a;for(let o=0;o<12;o++){let s=t+(o-6)*21*a,c=a*(34+90*r()+121*(0,i.bell)((o-7)*.47)),f=n-c,p=l*(.713+.25*r()),d=7===o||3===o||10===o,h=a*(15+6*Math.cos(2.4*o)),x=6*a*Math.sin(1.6*o);if(e.moving(i.Motion.district,s+12*a,n,c+(d?41:19)*a),e.box(s,f,24*a,c+201*a,p,h,1,x),e.box(s-a,f,26*a,3*a,1.21*p,h+a,1,x+a),e.box(s+3*a,f-9*a,18*a,10*a,.9*p,.7*h,1,x-a),e.box(s+6*a,f-13*a,12*a,5*a,1.05*p,.52*h,1,x-2*a),d){e.box(s+10*a,f-21*a,5*a,9*a,1.13*p,6*a,1,x-3*a),e.box(s+12*a,f-38*a,1.5*a,19*a,p,a,1,x-4*a);let t=e.plane>.4&&7===o;e.box(s+11*a,f-40*a,3.5*a,3.5*a,-.94,2*a,1,x-3*a,t?i.Material.lamp:i.Material.metal)}for(let t=0;12*t*a<c+195*a;t++){let o=f+(12*t+5)*a;for(let t=0;t<3;t++){let i=r(),l=i>.73?-.87:p*(.16+.43*i);e.box(s+(6.4*t+3)*a,o,3.5*a,6*a,l,1.5*a,.92,x+.9*a)}t%3==2&&e.box(s-a,o+7*a,26*a,2*a,1.12*p,h+2*a,1,x+1.4*a)}}e.still()}(e,t,o,a,l):"farm"===r&&(e.z=18*a,R(e,t-112*a,o-44*a,.95*a,l),e.z=31*a,R(e,t+63*a,o-36*a,1.21*a,l),e.z=8*a,function(e,t,o,a,l){let r=e.random,n=o-109*a;for(let o=0;o<22;o++){let i=a*(24+.87*o);e.box(t-.5*i,n+5*o*a,i,5.65*a,l*(.68+.108*r()),11*a);let s=n+5*o*a;e.box(t-.5*i,s,.14*i,5.6*a,.53*l,4*a,1,e.z+a),e.box(t+.36*i,s,.14*i,5.6*a,.91*l,4*a,1,e.z+a),o%6==0&&(e.box(t-3*a,s,8*a,10*a,l,3*a,1,e.z+a),e.box(t-2*a,s+a,5*a,7*a,-.87,2*a,1,e.z+2*a))}for(let o=0;o<6;o++)e.box(t-(18-3*o)*a,n-4*o*a,(36-6*o)*a,4.42*a,l,7*a);let s=n+49*a;e.box(t-24*a,s,48*a,6*a,l,22*a,1,e.z+8*a);for(let o=-5;o<=5;o++)e.box(t+(4.6*o-.5)*a,s-7*a,1.35*a,8*a,l,a,1,e.z+8*a);e.box(t-24*a,s-8*a,48*a,1.65*a,l,2*a,1,e.z+8*a),e.box(t-6*a,o-18*a,12*a,19*a,1.25*l,2*a);let c=e.z;e.z+=26*a,e.box(t-5*a,n-5*a,10*a,10*a,.68,21*a);let f=r()*i.TAU;e.moving(i.Motion.rotor,t,n,.45+.18*r());for(let o=0;o<4;o++){let r=f+o*i.TAU/4;for(let o=0;o<27;o++){let i=3.6*o*a;for(let s=0;s<(o>6?4:1);s++){let c=Math.cos(r)*i-Math.sin(r)*s*3.8*a,f=Math.sin(r)*i+Math.cos(r)*s*3.8*a;e.box(t+c,n+f,4.2*a,4.2*a,0===s||o%5==0?1.21*l:.7*l,3*a)}}}e.still(),e.z+=6*a,e.box(t-6*a,n-6*a,13*a,13*a,1.13*l,7*a),e.box(t-3*a,n-3*a,5*a,5*a,-.89,4*a,1,e.z+a,i.Material.lamp),e.z=c}(e,t+4*a,o-48*a,1.21*a,l),e.z=8*s,e.waterfall(t-76*a,o-7*a,o+242*a,26*a),e.waterfall(t-42*a,o-11*a,o+186*a,10*a)),e.z=4.9*s;for(let i=0;i<13;i++){let r=t+(i%2?1:-1)*(116+65*n())*a;e.pine(r,o-15*a,(24+39*n())*a,l*(.84+.21*n()))}e.z=0,e.rig()}function T(e,t,o,a,l,r){e.rig(i.Rig.balloon,t,o,a),e.moving(i.Motion.float,r,26*a,16*a);for(let i=-9;i<=13;i++){let r=Math.round(Math.sqrt(Math.max(0,92.16-(i<=0?i*i:i*i*.431))));for(let n=-r;n<=r;n++){let s=4*a*Math.sqrt((r+.5)**2-n*n),c=Math.abs(n)/r,f=c>.66?.86:c<.25?1:.53;e.box(t+4*n*a,o+4*i*a,4.3*a,4.3*a,l*f*(.81+.18*(i+9)/22),2*s,1,s)}}for(let i of(e.box(t-8*a,o+67*a,18*a,13*a,l,4*a),[-1,1]))e.box(t+7*i*a,o+54*a,2*a,15*a,l,a);e.still(),e.rig()}let B={peaks:function(e){let t=e.width,o=e.random,a=e.unit;e.sun(.603*t,305,94*a,.153),e.plane=.08,e.cloud(.49*t,253,.68*a,.113,.7),e.cloud(.9*t,216,1.25*a,.115,4.3),e.ridge([[0,360],[.09,468],[.22,495],[.4,462],[.454,405],[.52,472],[.72,300],[.91,355],[1,239]],799,.108,7,9),e.plane=.12,w(e,.535*t,357,.66*t,694,.242,1),w(e,.942*t,256,.54*t,685,.294,5),e.plane=.24,w(e,.747*t,139,.62*t,680,.478,2.56),e.plane=.28,e.cloud(.94*t,388,.87*a,.15,3),e.cloud(.605*t,433,.47*a,.082,2),e.ridge([[0,408],[.17,556],[.26,529],[.36,581],[.52,566],[.61,475],[.73,559],[.91,437],[1,469]],755,.211,8,9,26),e.plane=.34,function(e){let t=e.compact?9:11,o=e.random;for(let a=0;a<7;a++){let l=t*(a-3);for(let r=-68;r<e.width+76;r+=t){let n=r/e.width,s=(0,i.snap)(550+104*(0,i.bell)((n-.39)*5.9)-77*(0,i.bell)((n-.845)*7.2)+22*Math.sin(41*n)+9*Math.cos(.11*r)+7*a+9*o(),6),c=.74+.25*o()+.13*Math.sin(.044*r-.37*a),f=(.21+.009*a)*c;e.rig(i.Rig.foothill,r,s,a),e.box(r,s,t+1,788-s,f,t+1,1,l,i.Material.stone);for(let a=0;a<4;a++){let n=0===a?.74:1;e.box(r,s+a*t,t+1,t+1,f*n*(.89+.22*o()),t+1,1,l+1+2*o(),0===a?i.Material.snow:i.Material.stone)}if(6===a)for(let a=s+4*t;a<746;a+=1.44*t){let s=t*(.53+.64*o()),c=f*(.78+.34*o()+.099*Math.cos(17*n+.03*a));e.box(r,a,t+.82,1.55*t,c,s,1,l+s,i.Material.stone)}a>4&&.53>o()&&(e.z=l+4,e.pine(r,s+2,13+26*o(),1.19*f),e.z=0)}}e.rig()}(e),e.birds(.43*t,467,6,3.35*a,1.55),e.lake(744,.403*t,.163),e.plane=.49,M(e,1,e=>527+32*Math.sin(7*e)+47*Math.min(3,Math.floor(4*e))+.5*e*60,756,.48,.35,51);let l=.694*t;e.waterfall(l,606,753,51*a),e.waterfall(l+57*a,606,756,13*a),e.plane=.56,M(e,-1,e=>535+243*e-60*(0,i.bell)((e-.33)*6),800,.348,.42,69),e.plane=.64,e.rig(i.Rig.cable);let r=e=>659-166*e+224*e*(1-e);for(let o=-48;o<t+48;o+=3.2){let i=r(o/t);e.box(o,i,3.65,2.35,.616,1),e.box(o,i+7*a,3.65,1.8,.493,.62)}for(let o of[.085,.854]){let a=o*t,i=r(o);e.box(a-5,i-16,11,244,.537,7),e.box(a-23,i-5,46,5,.61,5),e.line(a-22,i+2,a,i+33,3,.69,1),e.line(a+22,i+2,a,i+33,3,.67,1),e.box(a-9,i-20,19,6,.66,3)}k(e,.25,.036,a),k(e,.778,-.0245,.88*a),e.rig(),e.plane=.82,M(e,1,e=>625+38*Math.floor(5*Math.max(0,e))+32*Math.sin(6*e),960,.196,.587,104),M(e,-1,e=>706+29*Math.floor(6*Math.max(0,e))+10*Math.sin(8*e),970,.329,.588,80);for(let a=-32;a<t+32;a+=12){let l=2*Math.abs(a/t-.54),r=(0,i.snap)(958-96*l**1.6+15*Math.sin(.023*a)+13*o());e.box(a,r,13,1e3-r,.49+.19*o(),14),l>.26&&.59>o()&&e.pine(a,r+3,(.42+o())*82*l,.49+.22*o())}e.plane=.98,e.pine(.035*t,908,302*a,.74),e.pine(.079*t,917,204*a,.65),e.pine(.964*t,910,336*a,.807),e.pine(.913*t,910,205*a,.78),e.pine(.857*t,947,154*a,.73)},tide:function(e){let t=e.width,o=e.unit,a=e.random;e.sun(t*(e.stacked?.416:.296),354,201*(e.stacked?1.31*o:o),.132),e.plane=.065,e.cloud(.079*t,329,1.26*o,.093,.2),e.cloud(.898*t,488,1.37*o,.084,2.2),e.cloud(.646*t,511,.51*o,.132,3.7),e.cloud(.385*t,160,.54*o,.098,1),e.ridge([[0,539],[.1,568],[.24,637],[.35,594],[.49,687],[.71,555],[.78,591],[.92,498],[1,519]],725,.103,6,7),e.plane=.22,e.ridge([[0,577],[.11,565],[.25,687],[.43,716],[.6,685],[.69,614],[.81,670],[.929,578],[1,585]],738,.169,7,5,11),e.birds(.698*t,556,7,2.87*o,4.1),e.lake(700,.286*t,.189);for(let o=0;o<144;o++){let l=a(),r=.298*t+(a()-.5)*t*.43;e.moving(i.Motion.water,.7*o,12,2+4*l),e.box(r,706+147*l,9+54*a(),2+3*a(),.08+.113*a(),1,.95-.46*l)}e.still(),e.plane=.43;let l=Math.min((e.stacked?.695:.446)*t,820);for(let r of(!function(e,t,o){let a=e.random;e.rig(i.Rig.whale,t+.38*o,421,o),e.material=i.Material.skin;let l=o/149,r=e=>421+l*(7.2*Math.sin(4.52*e)-10*e*e),n=e=>l*Math.sqrt(1-(0,i.clamp)(1-e/.15)**2)*(14*(0,i.bell)((e-.275)*2.6)+4.2*(0,i.bell)((e-.22)*4.2)+3.5);e.z=-(11*l),z(e,t+.32*o,r(.32)+10*l,l,22,24,3,4.7,.34,.32,!0),e.z=0,z(e,t+.62*o,r(.62)-9*l,l,8,-8,-1,3,.474,.62),z(e,t+.974*o,r(.974),l,26,-14,5,6,.49,.974),z(e,t+.974*o,r(.974),l,-20,-17,-5,5.7,.48,.974);for(let o=0;o<149;o++){let s=o/148,c=r(s),f=Math.max(1,Math.round(n(s)/l)),p=-.22+.46*(0,i.clamp)(3.85*s)-.085*Math.sin(12*s),d=.54+.049*Math.sin(.22*o);for(let r=-f;r<=f;r++){let n=r/f,h=t+o*l,x=n>p+.32*Math.max(0,s-.45),m=Math.sin(1.44*o-r*(.74+1.27*s)-8*s),v=.37+.63*Math.sqrt(Math.max(0,1-n*n)),g=x?.148+.068*m+.083*v:d*(.69+.385*v+.18*n);n<-.81&&.19>a()&&(g*=.71),.052>Math.abs(n-p)&&s<.208&&(g=.695),s<.18&&n<0&&.086>a()&&(g+=.18),n>0&&s>.63&&(g*=.825),e.moving(i.Motion.whale,s,e.unit,n<-.68?-1:0);let u=l*(.54+Math.round(.82*f*Math.sqrt(1-n*n))),b=(0,i.snap)(c+r*l,l),y=g*(.87+.24*a());e.box(h,b,1.14*l,1.22*l,.96*y,2*u,1,u),e.box(h,b,1.14*l,1.22*l,y,.56*l,1,u+.48*l)}}e.z=19.2*l,e.material=i.Material.glass,e.moving(i.Motion.whale,.22,e.unit,0),e.box(t+.22*o,r(.22)+1.2*l,3.7*l,2.85*l,.99,l),e.box(t+.22*o,r(.22)+1.3*l,1.29*l,1.19*l,-.993,.39*l,1,e.z+.38*l),e.material=i.Material.skin,e.z=18*l,z(e,t+.34*o,r(.34)+6*l,l,44,30,6,4.53,.639,.34,!0),e.still(),e.rig(),e.z=0,e.material=i.Material.block}(e,t*(e.stacked?.082:.057),l),e.birds(.491*t,221,5,3.1*o,.47),e.plane=.52,$(e,.485*t,731,.42*o,3),$(e,.37*t,765,.68*o,-2),$(e,.696*t,803,1.06*o,1),e.plane=.695,[-1,1])){let o=t*(r<0?.163:.219);for(let l=-51;l<o;l+=10){let n=(0,i.clamp)(l/o),s=r<0?l:t-l,c=r<0?129:207,f=(0,i.snap)(789-c*(1-n)**.75+17*Math.sin(14*n)+15*a(),9),p=r>0?Math.sqrt(Math.max(0,1-((n-.601)/.213)**2)):0,d=(0,i.snap)(818-105*p+10*Math.sin(16*n),6),h=Math.min(f,d-26),x=.335+.152*a();e.box(s,h,11,d-h,x,10),e.box(s,h+4,6,Math.min(d-h-6,61*a()+8),.74*x,5),e.box(s,d-9,11,9,1.13*x,8),p||(e.reflection(s,d,14,x),e.box(s-7,d-12,16,10,1.22*x,9)),.49>a()&&e.pine(s,h+4,(29+64*a())*(1-n),.426+.15*a())}}e.plane=.88;for(let o=0;o<385;o++){let o=a()*t,l=(0,i.snap)(927-104*(0,i.bell)(o/(.19*t))-131*(0,i.bell)((t-o)/(.139*t))+59*a(),9),r=8+17*a();e.box(o,l,2.3*r,r+22,.347+.26*a(),r)}},crossing:function(e){let t=e.width,o=Math.max(.72,e.unit),a=e.random;e.sun(.851*t,216,79*o,.152),e.plane=.065,e.cloud(.069*t,254,.89*o,.141,.6),e.cloud(.874*t,335,1.13*o,.122,2.2),e.cloud(.283*t,439,.47*o,.106,.1),e.ridge([[0,427],[.19,507],[.37,613],[.49,578],[.6,612],[.79,461],[.932,476],[1,503]],728,.128,6,8),e.birds(.574*t,451,6,2.77*o,.96),u(e,711,.175,.191,.85),u(e,728,.255,.267,1.1),e.lake(724,.65*t,.161),e.plane=.417,function(e,t,o){let a=e.random;e.moving(i.Motion.float,1.64,68*o,2.4);let l=(a,i,l,r,n)=>e.box(t+a*o,794+i*o,l*o,r*o,n,3*o);l(-61,-12,125,8,.549),l(-55,-4,110,5,.613),l(-47,-25,88,13,.404),l(-24,-34,42,9,.456),l(17,-42,11,18,.608),l(-18,-47,2,14,.64),l(-19,-48,5,3,-.71);for(let e=0;e<10;e++)l(-42+8*e,-22,5,6,e%4==0?.202:-.863);for(let e=0;e<27;e++)l(-60+94*a(),16*a()+3,8+29*a(),2,.096+.17*a());e.still()}(e,.574*t,.82*o),e.plane=.48;let l=(e.stacked?.19:.128)*t,r=(e.stacked?.79:.849)*t,n=e.stacked?362:312,s=(607-n)*.87;e.rig(i.Rig.bridge,l,r,n),e.material=i.Material.metal,e.moving(i.Motion.suspension),b(e,-58,l,568,n,22,o),b(e,l,r,n,n,s,o),b(e,r,t+52,n,568,22,o),e.still();for(let o=0;o<109;o++){let a=o*t/108;e.box(a,643,2,27,.7,1),e.line(a,668,a+t/108,644,2.67,.537,1),o%7==0&&(e.box(a,595,2.6,48,.49,1.2),e.box(a,595,10,2,.55,1.3),e.box(a+7,597,5,4,-.81))}let c=t+120;for(let t=-120;t<c;t+=18){let o=Math.min(18.9,c-t);e.box(t,668,o,6,.596,6),e.box(t,642,o,10,.631,10),e.box(t,640,o,3,.3,3)}for(let s of(!function(e){let t=Math.max(.76,e.unit),o=e.random;e.moving(i.Motion.train,.456,.066,522*t);for(let a=0;a<5;a++){let i=(100*a-242)*t,l=(o,a,l,r,n,s=1)=>e.box(i+o*t,641-a*t,l*t,r*t,n,s*t);l(0,31,98,27,.658,7),l(3,35,89,4,.49,6),l(3,27,93,12,.19,2),l(0,10,97,2,.239);for(let e=0;e<8;e++)l(5+11*e,26,8,9,o()>.31?-.94:.41);for(let e of[8,68])l(e,5,21,7,.71,3);if(4===a){for(let e=0;e<10;e++)l(97+3*e,26-2.05*e,3.5,23-2.05*e,.481,4);l(120,9,7,4,-1,4)}}e.still()}(e),e.plane=.54,y(e,l,n-5,o),y(e,r,n-5,o),e.rig(),e.material=i.Material.block,e.plane=.79,[-1,1])){let l=t*(s<0?.122:.106);for(let r=-60;r<l;r+=13){let n=s<0?r:t-r,c=(0,i.clamp)(r/l),f=(0,i.snap)(574+202*c**2+9*Math.sin(24*c)+7*a(),11),p=.45+.107*a();e.box(n,f,14,896-f,p,12),e.box(n,f-1,14,18,.687*p,8);for(let t=0;t<3;t++)e.box(n,f+142*a(),6+9*a(),57*a(),.84*p,6);a()>.26&&e.pine(n,f+6,(27+58*a())*o,1.23*p)}}e.plane=.96;for(let o=0;o<44;o++){let o=a()*t,i=2*Math.abs(o/t-.51),l=935-i**2*133+41*a();e.box(o,l,21+62*a(),96,.484+.24*a(),18),i>.74&&e.pine(o,l+7,45+87*a(),.672)}},islands:function(e){let t=e.width,o=e.unit;e.sun(.837*t,232,87*o,.137),e.plane=.075,e.cloud(.857*t,272,.89*o,.084,.4),e.cloud(.168*t,509,.67*o,.127,.9),e.cloud(.423*t,591,1.38*o,.108,1.56),e.ridge([[0,700],[.07,621],[.26,743],[.38,687],[.56,746],[.61,622],[.71,712],[.91,532],[1,707]],970,.089,6,10),e.plane=.203,A(e,.483*t,573,.49*o,.25,"forest"),A(e,.961*t,479,.479*o,.302,"town"),e.plane=.303,e.cloud(.841*t,607,1.28*o,.127,4.4),e.cloud(.274*t,708,1.65*o,.139,4.74),e.birds(.603*t,281,5,3.8*o,2.3),T(e,.466*t,416,.79*o,.383,.125),e.plane=.468,A(e,.191*t,726,(e.stacked?1.04:.841)*o,.44,"town"),e.plane=.649,A(e,(e.stacked?.658:.726)*t,e.stacked?480:561,Math.min(1.31,(e.stacked?1.77:1.32)*o),.543,"farm"),e.plane=.744,T(e,.385*t,698,1.04*o,.525,1.3),e.cloud(.089*t,838,1.48*o,.222,3.2),e.cloud(.571*t,878,1.53*o,.173,2.61),e.cloud(.93*t,828,1.43*o,.257,4),e.plane=.91,e.cloud(-.08*t,939,2.64*o,.331,2.4),e.cloud(1.05*t,962,2.48*o,.322,5)},harbor:function(e){let t=e.width,o=e.stacked?t:.49*t,a=Math.min(1,o/727),l=e.random,r=.396*o;e.sun(.675*o,490,87*a,.123),e.plane=.103,e.cloud(.07*o,470,1.14*a,.098,.6),e.birds(.754*o,549,5,2.61*a,1.32),e.ridge([[0,512],[.1,576],[.24,658],[.42,618],[.56,711],[1,586]],728,.168,7,9),e.lake(714,.65*o,.173),e.plane=.481,$(e,o*(e.stacked?.821:.748),788,.68*a,2.4),e.plane=.574,e.rig(i.Rig.coast,r,658,a);for(let t=-44;t<.644*o;t+=9){let n=(0,i.clamp)(t/o),s=t>=r-51*a&&t<=r+132*a,c=705-79*(0,i.bell)((n-.32)*6.2)+13*Math.sin(44*n),f=s?656:(0,i.snap)(c-24*l()+47*(0,i.clamp)((n-.55)*12),7),p=(0,i.snap)(807-82*n+14*Math.sin(21*n)+12*l(),6),d=.376+.16*l()+.054*Math.sin(58*n);e.box(t,f,10,p-f,d,10);for(let o=f+8;o<p-9;o+=12){let a=6+4*Math.sin(.131*t+.044*o);e.box(t,o,9.3,11.9,d*(.76+.37*l()),a,.94,a,i.Material.stone)}e.box(t,f-2,10,11,.68*d,12);for(let o=0;o<4;o++){let o=f+(0,i.snap)((p-f)*l(),7);e.box(t,o,5+5*l(),Math.min(11+42*l(),p-o),d*(.65+.28*l()),5)}e.box(t-6,p-15,18,14,1.11*d,13),e.reflection(t,p,11,d),l()>.46&&!s&&e.pine(t,f+3,a*(27+63*l()),.464)}e.box(r-45*a,658-3*a,175*a,10*a,.586,11*a),e.box(r-48*a,658-6*a,181*a,4*a,.327,10*a),e.rig(i.Rig.lighthouse,r,658,a),e.material=i.Material.metal;let n=658-204*a;for(let t=0;t<23;t++){let o=(19+.631*t)*a,i=Math.floor(t/5)%2==0?.59:.21,l=658-(23-t)*8*a,n=Math.ceil(o/(4*a)),s=o/n;for(let c=-n;c<n;c++){let f=(c+.5)/n,p=Math.sqrt(1-f*f)*o,d=i*(.91+.27*f+.043*Math.cos(2*c+t));e.box(r+c*s,l,s+.32,8.45*a,d,2*p,1,p)}t%6==1&&(e.box(r-6*a,l,12*a,15*a,.69,4*a,1,o+2*a),e.box(r-4*a,l+2*a,8*a,11*a,-.96,3*a,1,o+3*a),e.box(r-7*a,l+13*a,14*a,2.6*a,.456,6*a,1,o+5*a))}e.box(r-35*a,n+16*a,71*a,10*a,.662,53*a,1,26*a),e.box(r-30*a,n+25*a,60*a,6*a,.443,45*a,1,22*a),e.box(r-21*a,n-12*a,42*a,29*a,.754,36*a,1,19*a),e.box(r-16*a,n-9*a,32*a,23*a,-.99,6*a,1,21*a,i.Material.lamp);for(let t=-3;t<=3;t++){let o=32*Math.sqrt(1-(t/3.32)**2)*a;e.box(r+10*t*a,n+6*a,2*a,12*a,.71,2*a,1,o),e.box(r+(10*t-4)*a,n+5*a,10.1*a,2.3*a,.74,2*a,1,o)}for(let t=0;t<8;t++){let o=(32-4*t)*a;e.box(r-o,n-(16+4*t)*a,2*o,4.55*a,.64+t%2*.069,1.58*o,1,.79*o)}e.box(r-a,n-69*a,3*a,25*a,.718,2*a),e.box(r-2*a,n-70*a,5*a,5*a,-.995,4*a),e.rig(i.Rig.coast,r,658,a),R(e,r+51*a,658-5*a,1.37*a,.593),e.rig(i.Rig.lighthouse,r,658,a),e.moving(i.Motion.beacon,r,n,a);for(let t=0;t<79;t++){let o=t/80;e.box(r+a*t*4,n-(5+34*o)*a,4.5*a,(9+68*o)*a,-.883,0,.38*(1-o),21*a)}e.still(),e.rig(),e.material=i.Material.block,e.plane=.872;for(let t=0;t<194;t++){let t=l()*o,a=911-129*(0,i.bell)(t/(.364*o))+45*l();e.box(t,a,19+39*l(),83,.474+.21*l(),14)}},clouds:function(e){let t=e.width/2,o=Math.min(e.width,2470),a=Math.min(1,o/1520),i=(i,l,r,n)=>{e.cloud(t+(i-.5)*o,l,r*a,n,13*i)};e.plane=.16,i(.163,565,.79,.126),i(.86,504,.71,.131),i(.23,832,1.1,.156),i(.79,819,1.47,.161),e.plane=.43,i(.1,881,2.58,.229),i(.947,869,2.56,.247),i(.311,920,1.52,.17),i(.674,922,1.33,.196);for(let e=0;e<7;e++){let t=Math.abs(e-3)/3;i(.073+.144*e,961-32*t,1.18+.68*t,.155+.014*e)}e.plane=.75,i(.128,986,2.38,.347),i(.883,987,2.38,.351),i(.32,1014,1.57,.284),i(.64,1021,1.3,.264),i(.49,1014,1.34,.218)}},F={peaks:[.738,.34,.16,.71],tide:[.204,.451,.496,.34],crossing:[.819,.494,.18,.48],islands:[.729,.432,.178,.64],harbor:[.193,.5,.09,.696],clouds:[.16,.87,.84,.88]},E=new Uint8Array([0,2,1,1,2,3,4,5,6,6,5,7,0,4,2,2,4,6,1,3,5,3,7,5,0,1,4,1,5,4,2,6,3,3,6,7]);e.s(["createLandscapeRenderer",0,function(e,l){let r=(0,a.createShaderProgram)(e,x,m);if(!r)return null;let n=(0,a.createShaderProgram)(e,t.plateVertex,v),s=e.createBuffer();if(!n||!s)return e.deleteBuffer(s),e.deleteProgram(r),e.deleteProgram(n),null;e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,s),e.bufferData(e.ELEMENT_ARRAY_BUFFER,E,e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,null);let c=(t,...o)=>Object.fromEntries(o.map(o=>[o,e.getUniformLocation(t,o)])),f=c(r,"canvas","viewport","eye","elapsed","illumination","phase","progress","city","pulse","entrance","aspect","portrait","quiet","clearway","isFlight","flares","terrainPass","firstInstance","density","copyBox","night","prism","tip","trail"),p=c(n,"canvas","viewport","dark","lamps","cardInset","prism","tip","bloom");for(let[t,o]of(e.useProgram(n),e.uniform1i(e.getUniformLocation(n,"pigments"),4),["film","tight","soft","wide"].entries()))e.uniform1i(e.getUniformLocation(n,o),t);e.uniform1f(p.bloom,1.13);let d=(t,o)=>{let a=[];if(o)for(let e=0;e<t.length;e+=i.INSTANCE_FLOATS)t[e+17]===i.Material.lamp&&a.push(e/i.INSTANCE_FLOATS);let l=e.createVertexArray(),n=[],c=e.createBuffer(),p=a.length?e.createVertexArray():null,d=a.length?e.createBuffer():null,h=()=>{for(let t of(e.deleteVertexArray(l),n))t.array!==l&&e.deleteVertexArray(t.array);e.deleteVertexArray(p),e.deleteBuffer(c),e.deleteBuffer(d)};if(!c||!l||a.length&&(!p||!d))throw h(),Error("Unable to allocate landscape");e.bindBuffer(e.ARRAY_BUFFER,c),e.bufferData(e.ARRAY_BUFFER,t,e.STATIC_DRAW);let x=(t,o,a,l=0)=>{e.bindVertexArray(t),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,o);for(let t=0;t<5;t++)e.enableVertexAttribArray(t),e.vertexAttribPointer(t,Math.min(4,i.INSTANCE_FLOATS-4*t),e.FLOAT,!1,4*i.INSTANCE_FLOATS,l*i.INSTANCE_FLOATS*4+16*t),e.vertexAttribDivisor(t,a)};if(x(l,s,1),"peaks"===o)for(let o=0;o<t.length;o+=i.INSTANCE_FLOATS){let a=t[o+12],r=(a===i.Rig.summit||a===i.Rig.foothill)&&1===t[o+7]&&t[o+8]===i.Motion.still,c=a===i.Rig.summit&&t[o+13]!==t[o+13-i.INSTANCE_FLOATS],f=n[n.length-1];if(f?.rock===r&&!c){f.count++;continue}let p=o/i.INSTANCE_FLOATS,d=p?e.createVertexArray():l;if(!d)throw h(),Error("Unable to allocate terrain range");p&&x(d,s,1,p),n.push({array:d,start:p,count:1,rock:r})}p&&d&&(x(p,d,0),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint32Array(a),e.STATIC_DRAW)),e.bindVertexArray(null),e.bindBuffer(e.ARRAY_BUFFER,null);let m=t.length/i.INSTANCE_FLOATS,v=t=>e.drawElementsInstanced(e.TRIANGLES,E.length,e.UNSIGNED_BYTE,0,t);return{dispose:h,drawLights(){p&&(e.useProgram(r),e.uniform1i(f.flares,1),e.bindVertexArray(p),e.drawElements(e.POINTS,a.length,e.UNSIGNED_INT,0),e.uniform1i(f.flares,0))},draw(t=m){e.bindVertexArray(l),v(t)},drawTerrain(t){for(let o of n){if(e.bindVertexArray(o.array),e.uniform1f(f.firstInstance,o.start),o.rock){if(e.disable(e.BLEND),t&&e.uniform1i(f.terrainPass,1),v(o.count),e.enable(e.BLEND),!t)continue;e.uniform1i(f.terrainPass,2)}v(o.count),o.rock&&e.uniform1i(f.terrainPass,0)}e.uniform1f(f.firstInstance,0)}}},h=new Map,u=d(new Float32Array(g.TRAVELLERS*i.INSTANCE_FLOATS)),b=(e,t,o)=>{let a=h.get(e);if(!a||a.stacked!==o||Math.abs(a.width/t-1)>.015){a?.mesh.dispose(),a?.pieces?.dispose();let l=function(e,t,o=t<1240){let a=new i.Landscape(t,345+197*Object.keys(B).indexOf(e),o,"peaks"===e?40960:void 0);return B[e](a),a.data}(e,t,o);a={width:t,stacked:o,mesh:d(l,e),pieces:"clouds"===e?null:d((0,g.takeSamples)(l,t))},h.set(e,a)}return a};return{draw(t,a,s){let{width:c,height:d,scroll:h,time:x,dark:m,still:v,brush:y}=t;e.viewport(0,0,e.drawingBufferWidth,e.drawingBufferHeight),e.useProgram(r),e.uniform2f(f.viewport,c,d),e.uniform2f(f.eye,t.x,t.y),e.uniform1f(f.elapsed,x),e.uniform1f(f.illumination,y.illumination),e.uniform1f(f.pulse,t.pulse),e.uniform1f(f.night,Number(m));let w=t.prism.sample();for(let o of(e.uniform4fv(f.prism,w),e.uniform1i(f.isFlight,0),e.uniform1i(f.flares,0),e.uniform1f(f.density,e.drawingBufferHeight/d),a)){let a=o.top-h;if(a>=d||a+o.height<=0)continue;let s=i.ART_HEIGHT*c/o.height,x="clouds"===o.name,u=v||x?0:(0,g.dispersion)(o,d,h);if(Math.abs(u)>=1)continue;let{mesh:M}=b(o.name,s,c<=900),k=o.name!==y.scene||v?0:y.pressure*(x?.22:1),[$,z,R,A]=o.copy,T=t=>{e.uniform4f(t.canvas,a,o.height,s,o.right),e.uniform4f(t.tip,y.x,y.y,k,y.speed)};if(!l(()=>{e.useProgram(r),T(f),e.uniform4f(f.copyBox,$,z-h,R,A-h),e.uniform1f(f.entrance,x?1:t.entrance),e.uniform1f(f.quiet,Number(!v&&!x)),e.uniform1f(f.phase,u),e.uniform2f(f.trail,y.trailX,y.trailY),e.enable(e.CULL_FACE),e.frontFace(e.CW),e.enable(e.BLEND),"peaks"===o.name?M.drawTerrain(t.entrance<1||0!==u):M.draw(),e.frontFace(e.CCW),e.disable(e.CULL_FACE)},t=>{e.useProgram(n),T(p),e.uniform2f(p.viewport,c,d),e.uniform1f(p.cardInset,o.cardInset??0),e.uniform4fv(p.prism,t),e.uniform1f(p.dark,Number(m));let[a,i,l,r]=F[o.name];e.uniform4f(p.lamps,c<=900&&"harbor"===o.name?.396:a,i,l,r),e.enable(e.BLEND),e.drawArrays(e.TRIANGLES,0,3),M.drawLights()},w))throw Error("Unable to develop landscape")}let M=v?null:(0,g.transit)(s,d,h);if(M){e.useProgram(r),e.disable(e.DEPTH_TEST),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.uniform1i(f.isFlight,1),e.uniform1f(f.entrance,t.entrance),e.uniform1f(f.quiet,1),e.frontFace(e.CW),e.enable(e.CULL_FACE);let{path:a,endpoint:l,phase:n,progress:s}=M,{name:p,height:d,overscan:x=0,right:m,copy:[v,w,k,$]}=l,z=i.ART_HEIGHT*c/d,R=p&&1>Math.abs(n)?b(p,z,c<=900).pieces??u:u;if(e.uniform1i(f.city,Number(!p)),!p){let a=c/(d+x);e.uniform1f(f.aspect,a),e.uniform1f(f.portrait,(0,o.portraitBlend)(a)),e.uniform2f(f.eye,t.x,-t.y)}e.uniform1f(f.progress,s),e.uniform1f(f.phase,n),e.uniform4f(f.canvas,l.top-h-x,d+x,z,m),e.uniform4f(f.copyBox,v,w-h,k,$-h),e.uniform4f(f.tip,y.x,y.y,p===y.scene?y.pressure:0,y.speed),e.uniform2f(f.trail,y.trailX,y.trailY),e.uniform4f(f.clearway,a.clearStart-h,a.leftTurn-h,a.rightTurn-h,a.inset),R.draw(Math.min(g.TRAVELLERS,Math.ceil((c<=900?.33:.36)*c)))}e.frontFace(e.CCW),e.disable(e.CULL_FACE),e.bindVertexArray(null),e.disable(e.BLEND)},dispose(){for(let e of(u.dispose(),h.values()))e.mesh.dispose(),e.pieces?.dispose();h.clear(),e.deleteBuffer(s),e.deleteProgram(r),e.deleteProgram(n)}}}],360790)};

  var factory_353954 = e=>{"use strict";var t=e.i(61241),a=e.i(253375),r=e.i(844442),o=e.i(419406);let i=`
precision highp float;
precision highp int;
uniform vec2 eye;
uniform float dark;
uniform float pulse;
uniform float aspect;
uniform float portrait;
uniform vec3 cool;
uniform vec3 warm;
uniform int part;
const float PI = 3.14159265359;
const float TAU = 6.28318530718;
float sat(float a){ return clamp(a,0.,1.); }
float sq(float a){ return a*a; }
float bell(float a){ return exp(-a*a); }
float peak(vec3 c){return max(c.x,max(c.y,c.z));}
float hash(float n){
  vec3 p = fract(vec3(n)*vec3(.1031,.1030,.0973));
  p += dot(p,p.yzx + 33.33);
  return fract((p.x+p.y)*p.z);
}
mat2 rot(float a) {float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 circle(float a) {return vec2(cos(a),sin(a));}
vec3 ramp(float t) { return .54+.46*cos(TAU*(t+vec3(.0,.68,.34))); }
vec3 at(float x,float y,float z){return vec3((x-.5)*aspect,y-.5,z);}
vec3 tilt(vec3 p,vec3 r) {
  p.yz=rot(r.x)*p.yz;
  p.zx=rot(r.y)*p.zx;
  p.xy=rot(r.z)*p.xy;
  return p;
}
vec3 ball(vec2 st) {
  vec2 e=circle(PI*st.y);
  return vec3(circle(TAU*st.x)*e.y,e.x);
}
vec3 bezier(vec3 a,vec3 b,vec3 c,vec3 d,float t){
  float s=1.-t;
  return a*(s*s*s)+b*(3.*s*s*t)+c*(3.*s*t*t)+d*(t*t*t);
}
vec3 sweep(vec3 tangent,float theta) {
  vec3 along = normalize(tangent);
  vec3 across = normalize(cross(along,vec3(0.,0.,1.)));
  return across*cos(theta) + cross(along,across)*sin(theta);
}
float nearEye(vec3 p, float range){
  vec2 d = p.xy - vec2(eye.x*aspect,-eye.y)*.5;
  return exp(-dot(d,d)/(range*range));
}
`;function l(e){return`#version 300 es
${i}
${e.shared??""}
// Same measured boxes as the fragment mask, in normalized page space.
uniform vec4 areas[5];
uniform vec2 css;
${o.pigmentVertex}
uniform bool swapY;
uniform ivec2 divisions;
uniform float pixelRatio;
out vec3 vP;
out vec3 vN;
out vec3 vColor;
out vec4 vFinish;
out vec2 vUV;
flat out float vId;

vec3 P=vec3(0.), N=vec3(0.), col=vec3(1.);
float metal=1., gloss=.72, energy=0., alpha=1.;
float radius=2., sprite=0.;
float id;
vec2 uv;
${e.model}

void dust(){
  ${e.particles}
}
void main(){
  pigment=vec3(0.);
  reveal=0.;
  if(part<0) {
    id=float(gl_VertexID);
    uv=vec2(hash(id+211.),hash(id+3245.));
    dust();
    metal=sprite;
    if(part==-2) radius=min(radius,414.)*(1.-.39*portrait);
    gl_PointSize=max(1.,radius*pixelRatio);
  } else {
    id=float(gl_InstanceID);
    int row=divisions.x+1;
    uv=vec2(gl_VertexID%row,gl_VertexID/row)/vec2(divisions);
    model();
    gl_PointSize=1.;
  }
  vP=P;
  vN=N;
  vUV=uv;
  vId=id;
  vColor=col;
  vFinish=vec4(metal,gloss,energy,alpha);
  // Off-axis projection preserves straight lines and separates depth planes.
  vec2 screen=P.xy+vec2(eye.x,-eye.y)*(.012+.105*P.z);
  gl_Position=vec4(screen*vec2(2./aspect,-2.),-.63*P.z,1.-.29*P.z);
}
`}function s(e){return`#version 300 es
${i}
${e.shared??""}
in vec3 vP;
in vec3 vN;
in vec3 vColor;
in vec4 vFinish;
in vec2 vUV;
flat in float vId;
layout(location=0) out vec4 result;
${o.pigmentFragment}
uniform vec2 drawingSize;
${r.subjectMask}

vec2 uv;
float id;
vec3 col, N, V, R;
float metal, gloss, energy, alpha;

float line(float x,float halfWidth) {
  float aa=max(fwidth(x)*.55,.000001);
  return 1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(x));
}
float bars(float x,float halfWidth) {
  float aa=max(fwidth(x)*.55,.000001);
  float v=abs(fract(x+.5)-.5);
  return mix(1.-smoothstep(halfWidth-aa,halfWidth+aa,v),2.*halfWidth,smoothstep(.25,.56,aa));
}
vec3 coat();
void finish(){
  ${e.finish??""}
}

// A photographic studio reflected in the curved surface. Large banks shape
// the form, smaller slit lights trace the bevels as the viewpoint changes.
vec3 coat(){
  vec3 r=R;
  r.xy=rot(.18*eye.x-.12)*r.xy;
  r.yz=rot(.24*eye.y+.18)*r.yz;
  float edge=pow(1.-sat(dot(N,V)),3.);
  float rough=1.-gloss;
  float key=r.y+.26*r.x+.21*r.z;
  float h=r.x-.34*r.z+.16*r.y;
  float soft=bell((key+.62)/( .27+.25*rough));
  float strip=bell((key+.56)/(.032+.24*rough*rough));
  float box=smoothstep(-.18,.4,-h)*bell((key+.07)/(.085+.15*rough));
  float sweepLight=bell((h-.58)/(.028+.18*rough*rough));
  float cut=bell((h+.79)/(.016+.12*rough*rough));
  float hair=bell((key-.65)/(.018+.14*rough*rough));
  float low=bell((key-.82)/.25);
  float facing=sat(dot(N,normalize(vec3(-.58,-.81,.52))));
  vec3 fill=mix(cool,warm,smoothstep(-.68,.78,r.x+.28*r.y));
  vec3 silver=mix(vec3(.99,.99,1.),fill,.17);
  vec3 base=col*mix(.47+.45*facing,.13+.2*facing+.25*low+.22*soft,metal);
  vec3 reflection=soft*(fill*.46+.17)+low*(fill*.2+.075)
    + (strip*1.3+box*.92+hair*.84)*silver
    + (sweepLight*mix(cool,silver,.42)+cut*mix(warm,silver,.55))*1.6;
  reflection*=mix(vec3(1.),col,.58*metal)*(.45+.62*gloss);
  vec3 rim=(.31+.56*gloss)*edge*mix(fill,silver,.5);
  return base + (reflection*(.23+.77*metal)+rim)*mix(1.12,.81,dark);
}

vec4 particle() {
  vec2 p=(gl_PointCoord-.5)*2.;
  float d=length(p);
  float a;
  float type=vFinish.x;
  vec3 c=vColor;
  if(type<.5) {
    a=1.-smoothstep(.12,1.,d);
  } else if(type<1.5){
    // Star diffraction, with a tight white core and two reflected spikes.
    vec2 q=abs(rot(.48+.18*eye.x)*p);
    float ray=exp(-abs(p.y)*125.-abs(p.x)*4.2);
    float spike=exp(-min(q.x,q.y)*106.-max(q.x,q.y)*7.5);
    a=bell(d*33.)+.54*bell(d*9.)+.14*bell(d*3.6)+1.1*ray+.8*spike;
    c=mix(c,vec3(1.),sat(a*.65));
  } else if(type<2.5){
    a=(.54+.46*bell((d-.79)*8.))*(1.-smoothstep(.76,1.,d));
  } else {
    // Anamorphic streak.
    a=.98*bell(p.y*156.)*exp(-3.8*abs(p.x))+.34*bell(p.y*41.)*bell(p.x*3.4)
      + .23*bell(d*7.) + 1.4*bell(d*58.);
    c=mix(c,vec3(1.),sat(a*.74));
  }
  a=sat(a*vFinish.w)*(1.-smoothstep(.81,1.,d));
  return vec4(c*a,a);
}

// Re-expose the first two model markers as point light sources, after the
// restrained surface grade. Their cores are only a few CSS pixels wide.
vec4 diffraction(){
  vec2 point=gl_FragCoord.xy/drawingSize;
  float mask=clearance(vec2(point.x,1.-point.y));
  if(mask<=0.) return vec4(0.);
  vec2 p=(gl_PointCoord-.5)*2.;
  float d=length(p);
  vec2 diagonal=abs(rot(.48+.11*eye.x)*p);
  float core=.63*bell(d*73.)+.268*bell(d*24.);
  float blade=.374*bell(p.y*196.)*exp(-5.9*abs(p.x));
  float spikes=.23*exp(-min(diagonal.x,diagonal.y)*191.-max(diagonal.x,diagonal.y)*15.);
  float haze=.144*bell(d*10.5)+.046*bell(d*4.1);
  float luminance=(core+blade+spikes+haze)*(1.-smoothstep(.67,1.,d));
  float brightness=vId<.5?.9:.49;
  float alpha=sat(luminance*vFinish.w*brightness*(1.+pulse*.35))*mask;
  vec3 silver=mix(vec3(.832,.874,.973),vec3(1.,.985,.924),float(vId<.5));
  vec3 shade=mix(vec3(1.),silver,dark);
  return vec4(shade*alpha,alpha);
}

void main(){
  paintLayer=vec4(0.);
  if(part==-2) { result=diffraction(); return; }
  if(part<0) {
    result=particle();
    paintLayer=blockPaint(result.a);
    return;
  }
  uv=vUV;
  id=vId;
  col=vColor;
  metal=vFinish.x;
  gloss=vFinish.y;
  energy=vFinish.z;
  alpha=vFinish.w;
  vec3 face=cross(dFdx(vP),dFdy(vP));
  N=normalize(dot(vN,vN)>.0001?vN:face);
  V=normalize(vec3(.37*eye.x,-.37*eye.y,3.45)-vP);
  if(dot(V,N)<0.) N=-N;
  R=reflect(-V,N);
  finish();
  vec3 color=metal<0.?col:coat();
  color+=col*energy;

  // A travelling key light follows the pointer over the actual surface.
  // Pressing the backdrop launches a second highlight across the contours.
  // Both contributions vanish at rest and never light the empty ground.
  vec2 plane=(vP.xy+vec2(eye.x,-eye.y)*(.012+.105*vP.z))/(1.-.29*vP.z);
  vec2 delta=plane-vec2(eye.x*aspect,-eye.y)*.5;
  float distanceFromEye=length(delta);
  float reach=smoothstep(.19,.64,length(eye));
  float hit=bell(distanceFromEye*5.8);
  float band=bell((R.x+.24*R.z-.32*eye.x)*9.);
  float sweepLight=(.083+.32*band)*hit;
  if(pulse>.002){
    float wave=1.21*(1.-sqrt(pulse));
    sweepLight+=.72*sqrt(pulse)*bell((distanceFromEye-wave)*19.);
  }
  vec3 accent=mix(mix(cool,warm,.5+.5*R.x),vec3(1.),.58);
  color+=accent*reach*sweepLight;
  color=clamp(color,0.,1.);
  result=vec4(color*alpha,alpha);
  paintLayer=blockPaint(alpha);
}
`}function n(e,t){let a=Math.max(0,Math.min(1,t??(1.29-e)/.66));return a*a*(3-2*a)}e.s(["cinemaCoordinates",0,i,"fragmentShader",0,s,"vertexShader",0,l],31951),e.s(["createCinemaRenderer",0,function(e,o){let i=[];function f(e,t){if(!e)throw Error("Unable to create WebGL resource");return i.push(()=>t(e)),e}let c=()=>{for(let t of(e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindVertexArray(null),e.useProgram(null),i.splice(0)))t()},h=(a,r)=>f((0,t.createShaderProgram)(e,a,r),t=>e.deleteProgram(t)),p=()=>f(e.createRenderbuffer(),t=>e.deleteRenderbuffer(t)),d=()=>f(e.createFramebuffer(),t=>e.deleteFramebuffer(t)),v=(t,a)=>e.getUniformLocation(t,a),u=()=>e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE,m=t=>{e.bindFramebuffer(e.FRAMEBUFFER,t?.framebuffer??null),e.viewport(0,0,t?.width??e.drawingBufferWidth,t?.height??e.drawingBufferHeight)};try{let t,i,R=h(l(o),s(o)),T=h(r.plateVertex,r.diffusionFragment),w=h(r.plateVertex,r.printFragment),k=f(e.createVertexArray(),t=>e.deleteVertexArray(t)),F=d(),A=p(),P=p(),_=Math.min(4,e.getParameter(e.MAX_SAMPLES)),z=_>=2,U=f(e.createTexture(),t=>e.deleteTexture(t)),B=z?p():null,L=[e.COLOR_ATTACHMENT0],N=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1],D=[e.NONE,e.COLOR_ATTACHMENT1],M=!1,S=Array.from({length:6},()=>{let t=f(e.createTexture(),t=>e.deleteTexture(t));return e.bindTexture(e.TEXTURE_2D,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),{texture:t,framebuffer:d(),width:0,height:0}}),I=new Map;e.bindVertexArray(k);let C=o.surfaces.map((t,r)=>{let o=`${t.u}:${t.v}`,i=I.get(o);return i||(i=f(e.createBuffer(),t=>e.deleteBuffer(t)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,i),e.bufferData(e.ELEMENT_ARRAY_BUFFER,(0,a.gridIndices)(t.u,t.v),e.STATIC_DRAW),I.set(o,i)),{...t,index:r,indices:i}});e.bindVertexArray(null),e.bindTexture(e.TEXTURE_2D,null),e.useProgram(R);let[O,X,q,V,G,H]=o.banks;e.uniform3f(v(R,"cool"),O,X,q),e.uniform3f(v(R,"warm"),V,G,H),e.useProgram(w);let W=v(w,"lamps");e.uniform1f(v(w,"bloom"),o.bloom);let $=[0,2,4,5];for(let[t,a]of(e.uniform1i(v(w,"pigments"),$.length),["film","tight","soft","wide"].entries()))e.uniform1i(v(w,a),t);let j=v(R,"part"),Y=v(R,"eye"),K=v(R,"dark"),Q=v(R,"pulse"),J=v(R,"entrance"),Z=v(R,"divisions"),ee=v(R,"aspect"),et=v(R,"portrait"),ea=v(R,"swapY"),er=v(R,"pixelRatio"),eo=v(T,"extract"),ei=v(w,"css"),el=v(w,"areas[0]"),es=v(R,"areas[0]"),en=v(R,"css"),ef=v(R,"drawingSize"),ec=v(R,"focus"),eh=v(w,"eye"),ep=v(w,"dark"),ed=v(w,"focus"),ev=v(w,"prism"),eu=v(R,"prism"),em=new Float32Array(12);function x(){e.bindFramebuffer(e.FRAMEBUFFER,S[0].framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,null,0),B&&(e.bindFramebuffer(e.FRAMEBUFFER,F),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.RENDERBUFFER,null))}function y(a,r){for(let[o,i]of(t&&x(),t=void 0,S.entries()))if(i.width=Math.max(1,a>>o),i.height=Math.max(1,r>>o),e.bindTexture(e.TEXTURE_2D,i.texture),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,i.width,i.height,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,i.framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i.texture,0),!u())return!1;e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,z?F:S[0].framebuffer),z&&(e.bindRenderbuffer(e.RENDERBUFFER,A),e.renderbufferStorageMultisample(e.RENDERBUFFER,_,e.RGBA8,a,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,A)),e.bindRenderbuffer(e.RENDERBUFFER,P),e.renderbufferStorageMultisample(e.RENDERBUFFER,z?_:0,e.DEPTH_COMPONENT24,a,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,P);let o=u();return e.bindRenderbuffer(e.RENDERBUFFER,null),e.bindFramebuffer(e.FRAMEBUFFER,null),o}function b(a){let{width:r,height:o}=S[0];a&&void 0===t&&(e.bindTexture(e.TEXTURE_2D,U),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAX_LEVEL,5),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,o,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindTexture(e.TEXTURE_2D,null),e.bindFramebuffer(e.FRAMEBUFFER,S[0].framebuffer),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,U,0),(t=u())&&B&&(e.bindFramebuffer(e.FRAMEBUFFER,F),e.bindRenderbuffer(e.RENDERBUFFER,B),e.renderbufferStorageMultisample(e.RENDERBUFFER,_,e.RGBA8,r,o),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.RENDERBUFFER,B),e.bindRenderbuffer(e.RENDERBUFFER,null),t=u()),t||x()),e.bindFramebuffer(e.FRAMEBUFFER,z?F:S[0].framebuffer),e.viewport(0,0,r,o),(M=a&&!0===t)&&e.drawBuffers(N),e.depthMask(!0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.disable(e.CULL_FACE),e.disable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA)}function g(){let{width:t,height:a}=S[0];M&&e.drawBuffers(L),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),z&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,S[0].framebuffer),M&&(e.readBuffer(e.COLOR_ATTACHMENT1),e.drawBuffers(D),e.blitFramebuffer(0,0,t,a,0,0,t,a,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(L),e.readBuffer(e.COLOR_ATTACHMENT0)),e.blitFramebuffer(0,0,t,a,0,0,t,a,e.COLOR_BUFFER_BIT,e.NEAREST)),e.useProgram(T),e.activeTexture(e.TEXTURE0),M&&(e.bindTexture(e.TEXTURE_2D,U),e.generateMipmap(e.TEXTURE_2D));for(let t=1;t<S.length;t++)m(S[t]),e.bindTexture(e.TEXTURE_2D,S[t-1].texture),e.uniform1i(eo,Number(1===t)),e.drawArrays(e.TRIANGLES,0,3)}function E(){m(null),e.activeTexture(e.TEXTURE0+$.length),e.bindTexture(e.TEXTURE_2D,M?U:S[0].texture);for(let t=0;t<$.length;t++)e.activeTexture(e.TEXTURE0+t),e.bindTexture(e.TEXTURE_2D,S[$[t]].texture);e.activeTexture(e.TEXTURE0)}return{photograph(t,a,r){let o=e.drawingBufferWidth,l=e.drawingBufferHeight;return(S[0].width===o&&S[0].height===l||!!y(o,l))&&(i=void 0,b(r[2]>0),t(),e.bindVertexArray(k),g(),E(),a(M?r:em),e.bindVertexArray(null),!0)},resize(t,a,r,l,s){i=void 0,e.useProgram(w),e.uniform2f(ei,r,l),e.uniform4fv(el,s);let f=r/l,c=o.frame?.(r,l,s),h=n(f,c?.portrait),{wide:p,tall:d}=o.keyLights;return e.uniform4fv(W,p.map((e,t)=>{let a=e+h*(d[t]-e);return c?.swapY&&t%2?1-a:a})),e.useProgram(R),e.uniform2f(en,r,l),e.uniform2f(ef,t,a),e.uniform4fv(es,s),e.uniform1f(ee,f),e.uniform1f(et,h),e.uniform1i(ea,Number(c?.swapY??!1)),e.uniform1f(er,a/l*Math.min(1,l/670)),S[0].width===t&&S[0].height===a||y(t,a)},draw(t,a,r,l,s,n=0,f=1,c=em){let h=!i||c[2]>0||M||f!==i.progress||l!==i.dark||Math.abs(t-i.x)>6e-4||Math.abs(a-i.y)>6e-4||Math.abs(n-i.pulse)>.002;if(!(!h&&!s&&i&&6e-4>Math.abs(i.focus-r))){if(e.bindVertexArray(k),h){for(let r of(b(c[2]>0),e.useProgram(R),e.uniform4fv(eu,M?c:em),e.uniform2f(Y,t,a),e.uniform1f(K,Number(l)),e.uniform1f(Q,n),e.uniform1f(J,f),C))r.translucent&&(e.enable(e.BLEND),e.depthMask(!1)),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,r.indices),e.uniform1i(j,r.index),e.uniform2i(Z,r.u,r.v),e.drawElementsInstanced(e.TRIANGLES,r.u*r.v*6,e.UNSIGNED_SHORT,0,r.count);e.enable(e.BLEND),e.depthMask(!1),e.uniform1i(j,-1),e.drawArrays(e.POINTS,0,o.sparks),g(),i={x:t,y:a,focus:r,dark:l,pulse:n,progress:f}}i&&(i.focus=r),E(),e.useProgram(w),e.uniform2f(eh,t,a),e.uniform1f(ep,Number(l)),e.uniform1f(ed,r),e.uniform4fv(ev,M?c:em),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(R),e.uniform1f(ec,r),e.uniform1i(j,-2),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.drawArrays(e.POINTS,0,2),e.disable(e.BLEND),e.bindVertexArray(null)}},dispose:c}}catch(e){return c(),null}},"portraitBlend",0,n],353954)};

  var factory_689767 = e=>{"use strict";let t=`
uniform float entrance;
// Each vertex of a roof, beacon or tower samples its own lot's growth.
float growth=1.;
float panorama=0.;
vec3 lotFoot, lotRoof;
vec3 axon(vec3 p) {
  p.xz=rot(.66+.23*eye.x)*p.xz;
  p.yz=rot(-.306-.103*eye.y)*p.yz;
  return p;
}
float landmark(float i) {return i<1.?373.:268.;}

vec3 lot(float i, out vec3 size){
  float row=floor(i/64.);
  float lane=mod(i,64.);
  float layer=row*.1;
  float stagger=mod(row,2.)*.51;
  float x=(lane+stagger)/63.;
  float seed=hash(i+183.);
  float width=.0105+.0128*hash(i+72.);
  float tall=seed*seed*seed;
  float side=smoothstep(.10,.46,abs(x-.49));
  float y=.989+.017*sin(x*12.+row*.186)+.014*(row-5.);
  y-=side*(1.-layer)*.188;
  float height=.031+.068*tall+side*(.058+.251*tall);
  float span=1.192+.62*portrait;
  x=.5+(x-.5)*span;
  // Leave a low-rise plaza between the taller blocks for the wheel.
  float plaza=bell((x-.867)*13.5)*(1.-portrait);
  y+=.071*plaza;
  height*=1.-.47*plaza;
  // The closing city has no title to frame. Build two more districts in
  // its open centre while keeping a pocket of light around the wheel.
  if(panorama>0.){
    float towers=bell((x-.445)*12.)+.78*bell((x-.632)*15.);
    height+=towers*(.066+.18*tall)*(1.-.53*layer);
    y+=side*(1.-layer)*.055;
  }
  // Two isolated staggered crowns. Keep them near the edges in both crops.
  if(i==373.||i==268.){
    x=i==373.?mix(.938,.783,portrait):mix(.116,.163,portrait);
    width=i==373.?.028:.024;
    height=i==373.?.342:.259;
  }
  float z=(row-5.)*.043;
  vec3 p=at(x,mix(y,.981+.008*(row-5.),portrait),z*(1.-.52*portrait));
  p.x+=(row-5.)*(.008+.0082*eye.x)*(1.-.62*portrait);
  float scan=bell((p.x/aspect-.478*eye.x)*13.);
  float reach=nearEye(p-vec3(0.,height*.54,0.),.318);
  float rise=.083*scan*(.14+.7*seed)+.067*reach+.042*pulse;
  rise*=1.+panorama*.66;
  height=(height+rise*(1.-.793*plaza))*(.88+.15*hash(i+937.)+.088*eye.y);
  size=vec3(width,height,width*(.75+.31*hash(i+5.)));
  size*=mix(vec3(1.),vec3(.56,.569,.56),portrait);
  if(entrance<1.){
    float delay=.16*layer+.13*hash(i+317.)+.09*(1.-side);
    growth=smoothstep(delay,delay+.62,entrance);
    size.y*=growth;
    size.xz*=smoothstep(0.,.16,growth);
  }
  lotFoot=p;
  lotRoof=p+axon(vec3(0.,-size.y,0.));
  #ifdef CITY_LIGHT
  // The same deformation drives the shaft, rooftop fixtures and sparks.
  if(tipLight.z>0.){
    vec2 foot=projectLot(p),roof=projectLot(lotRoof);
    lotReveal=revealAt(foot,roof);
    float wave=front(lotDistance(LIGHT_WAVE.xy,foot,roof));
    float heightGain=(.024+.077*hash(i+723.))*lotReveal*lotReveal+.055*wave;
    size.y+=heightGain*growth*tipLight.z*(1.-.6*portrait);
    lotRoof=p+axon(vec3(0.,-size.y,0.));
  }
  #endif
  return p;
}
`,a={banks:[.47,.62,.84,1,.804,.568],keyLights:{wide:[.856,.749,.116,.761],tall:[.774,.874,.201,.896]},bloom:1.13,surfaces:[{u:8,v:10,count:704},{u:4,v:4,count:352},{u:8,v:4,count:104},{u:4,v:3,count:1080},{u:4,v:3,count:858},{u:4,v:3,count:45},{u:4,v:3,count:170},{u:8,v:10,count:22},{u:4,v:3,count:25}],sparks:862,model:`${t}vec3 spire(float i,float h){
  vec3 size;
  vec3 base=lot(i,size);
  float mast=(.028+.048*hash(i+515.))*(1.-portrait*.58);
  return base+axon(vec3(0.,-size.y-h*mast*growth,0.));
}
vec2 corner(float a){
  // Four planar walls with a midpoint on each one.
  vec2 q=circle(a+PI*.25);
  return q/max(abs(q.x),abs(q.y));
}
// A closed voxel, with end caps at the first and last grid rows.
vec3 pixelBox(){
  vec2 q=corner(uv.x*TAU)*.5*step(.15,uv.y)*step(uv.y,.85);
  return vec3(q.x,step(.5,uv.y)-.5,q.y);
}
vec3 skyPosition(vec2 anchor,float depth,vec3 offset,vec2 parallax){
  vec2 aim=vec2(eye.x,-eye.y);
  vec3 p=at(anchor.x,anchor.y,0.)*(1.-.29*depth)+offset;
  p.z+=depth;
  p.xy+=aim*(parallax-.012-.105*depth);
  return p;
}
// Position the little airborne craft within the actual gap above the title.
float skyRoom(){
  return smoothstep(.208,.306,areas[0].y-areas[0].w);
}
// Build four banks from interlocking columns. Each bank has its own
// screen-space anchor and a quantised, multi-lobed cumulus crest.
float puff(vec2 p,vec2 center,vec2 extent){
  vec2 d=(p-center)/extent;
  return sqrt(max(0.,1.-dot(d,d)));
}
void cloudBank(){
  const float bankSize=30.*9.;
  float bank=floor(id/bankSize);
  bool left=bank==0.||bank==2.;
  bool farBank=bank>=2.;
  float seed=hash(id+643.);
  float local=mod(id,bankSize);
  vec2 cell=vec2(mod(local,30.)-14.5,floor(local/30.)-4.);
  float side=left?1.:-1.;
  vec2 q=vec2(cell.x*side,cell.y);
  float offset=3.2*sin(bank*4.46);
  float height=2.7*puff(q,vec2(-.8,0.),vec2(13.4,3.7));
  height=max(height,7.2*puff(q,vec2(-4.7+offset,-.1),vec2(5.6,4.1)));
  height=max(height,4.6*puff(q,vec2(-10.2,.61),vec2(3.65,3.31)));
  height=max(height,4.9*puff(q,vec2(1.4+offset,.55),vec2(3.76,3.31)));
  height=max(height,3.1*puff(q,vec2(7.4,1.11),vec2(3.51,2.57)));
  float t=fract(bank*.618);
  float top=floor(height*mix(1.,.76,t)+.24+.61*seed);
  float flake=1.-step(1.,top);
  if(flake>0. && (seed<.947||q.x<-6.)){
    P=vec3(-12.,0.,0.);
    return;
  }
  float bottom=floor(.29+height*.132+.25*sin(.63*q.x+bank)+.25*seed);
  float headroom=skyRoom();
  float pitch=mix(.0168,.00645,portrait)*mix(1.,.744+.256*headroom,portrait);
  pitch*=farBank?.474:(left?1.01:.903);
  vec2 anchor=bank==0.?vec2(.086,.286):bank==1.?vec2(.934,.239):
              bank==2.?vec2(.238,.157):vec2(.839,.337);
  vec2 narrow=bank==0.?vec2(.095,.211):bank==1.?vec2(.944,.199):
              bank==2.?vec2(.371,.14):vec2(.805,.265);
  narrow.y=mix(narrow.y*.781+.013,narrow.y,headroom);
  anchor=mix(anchor,narrow,portrait);
  float depth=farBank?-.65:(left?-.25:-.36);
  float layer=farBank?.36:1.;
  vec2 edge=pixelBox().xz;
  vec3 box=vec3(cell.x+edge.x,mix(-top,bottom,step(.5,uv.y)),cell.y+edge.y);
  // Small fragments break away from the leading edge. They respond
  // to the pointer independently of the connected mass.
  if(flake>0.){
    float drift=hash(id+761.);
    box=vec3(cell.x+side*3.,2.-8.*drift,cell.y)
      +vec3(edge.x,step(.5,uv.y)-.5,edge.y)*(.38+.45*hash(id+115.));
    box.x+=side*(.57+1.7*drift)*pulse;
  }
  float lift=nearEye(at(anchor.x,anchor.y,0.)+pitch*box,.25);
  box.xz=rot(side*.22+.068*eye.x)*box.xz;
  box.yz=rot(.145-.053*eye.y)*box.yz;
  box.y-=.75*lift+.432*pulse+flake*(1.96*lift+eye.y);
  uv.y=mix(0.,top+bottom,step(.5,uv.y));
  // Distant banks have very little apparent motion.
  P=skyPosition(anchor,depth,pitch*box,vec2(.034*layer*(1.-.63*portrait)));
  float volume=top/7.;
  float glow=bell((q.x-3.+7.*eye.x)*.188);
  col=vec3(.163+.077*seed+.116*glow,volume,flake);
  gloss=layer;
  metal=-1.;
}
// One column through the hull per pixel. Fins, engine pod, cabin and
// windows live at different depths, so the nose can turn into the light.
void airship(){
  vec2 q=vec2(mod(id,39.)-19.,floor(id/39.)-10.);
  float x=q.x;
  float y=q.y;
  float h=y+1.;
  float body=1.-sq((x-2.)/16.48)-sq(h/(6.18+.052*x));
  float halfDepth=.77;
  float ink=.42;
  if(body>0.){
    halfDepth=floor(sqrt(body)*6.2)+.5;
    float rib=step(.83,fract((x+sq(h*.236)*sign(x-2.))*.19));
    float polish=bell((h+3.)*.79)*(.52+.46*bell((x-6.)*.142));
    ink=.526-.048*h+.057*hash(id+19.)+.28*polish-.193*rib;
    if(h==1.)ink=.194;
    if(h==2.&&x>-10.&&x<15.) ink=mod(x,2.)==0.?1.:.238;
    if(x==18.&&h==0.) ink=1.;
  }else if(x<=-9.&&x>=-17.&&abs(h)<=min(8.,-x*.59)&&abs(h)>=-x-16.){
    // Stepped tail vanes, with an inset stripe on the tips.
    ink=abs(h)>6.?.84:.411;
  }else if((h==8.||h==7.)&&(x==-3.||x==6.)){
    ink=.427;
  }else if(h==9.&&x>=-5.&&x<=8.){
    halfDepth=1.78;
    ink=.67;
  }else if(h>9.&&h<=11.&&x>=-4.&&x<=(h==10.?7.:6.)){
    halfDepth=1.59;
    ink=h==10.&&mod(x,3.)!=1.?.978:.352;
  }else if(x<=-17.&&abs(h)<=(x==-19.?2.:0.)){
    ink=.66;
  }else{
    P=vec3(-12.,0.,0.);
    return;
  }
  if(x<-10.&&abs(h)<1.5){
    halfDepth=4.5;
    ink=h==0.?.33:.61;
  }
  float room=skyRoom();
  float scale=mix(.00465,.00218*(.75+.25*room),portrait);
  vec2 center=mix(vec2(.124,.384),vec2(.364,.164+.078*room),portrait);
  vec3 p=vec3(q,0.)+pixelBox()*vec3(1.,1.,halfDepth*2.);
  float lift=nearEye(at(center.x,center.y,0.),.224);
  p.xz=rot(.179+.201*eye.x)*p.xz;
  p.yz=rot(-.125+.089*eye.y)*p.yz;
  p.xy=rot(-.084-.049*eye.y+.07*pulse)*p.xy;
  p.y-=lift*2.+.95*pulse;
  center.y+=.045*(1.-smoothstep(.08,.94,entrance));
  P=skyPosition(center,.037,p*scale,vec2(.036,.013)*(1.-.612*portrait));
  col=vec3(ink);
  metal=-1.;
}
// The two wings turn independently around a common breast.
void flock(){
  float i=floor(id/9.);
  float wing=mod(id,9.)-4.;
  float along=abs(wing);
  float d=i-2.;
  float pitch=mix(.004,.00171,portrait)*(.78+.32*hash(i+1.));
  vec2 point=vec2(.781-.032*abs(d)-.011*hash(i),.199+.026*d+.013*hash(i+3.));
  vec2 small=vec2(.702-.054*abs(d),.159+.016*d+.039*skyRoom());
  point=mix(point,small,portrait);
  float flap=.85*sin(3.7*i+4.*eye.x+2.*eye.y)+.62*pulse;
  float rise=along*(1.56+flap-.315*along);
  vec3 bird=vec3(wing,-round(rise),along*.34)+pixelBox()*vec3(1.,1.11,1.2);
  bird.xy=rot(.42*(hash(i+5.)-.5))*bird.xy;
  bird.y-=nearEye(at(point.x,point.y,0.),.26)*(2.1+3.*hash(i));
  P=skyPosition(point,-.116,bird*pitch,vec2(.023,.013)*(1.-.53*portrait));
  col=vec3(.725+.24*hash(i));
  metal=-1.;
}
// The stepped rim, spokes and twelve hanging cars share one axle.
// Each pivot follows the wheel while its cabin stays vertical.
void wheel(){
  vec3 cube=pixelBox();
  vec2 center=mix(vec2(.862,.751),vec2(.602,.872),portrait);
  float radius=mix(.082,.043,portrait);
  float reveal=smoothstep(.19,.88,entrance);
  float spin=.42*eye.x-.12*eye.y+.27*pulse-.38*(1.-reveal);
  float partIndex=mod(id,12.);
  vec2 axis=circle(partIndex*TAU/12.+spin);
  vec3 p;
  float ink;
  if(id<112.){
    vec2 rim=round(circle(id*TAU/112.+spin)*19.);
    p=vec3(rim,0.)+cube*vec3(1.42,1.42,1.68);
    ink=mod(id,4.)==0.?.986:.606;
  }else if(id<124.){
    p.z=cube.z*.67;
    p.xy=axis*9.46+mat2(axis,vec2(-axis.y,axis.x))*(cube.xy*vec2(18.75,.46));
    ink=.49;
  }else if(id<160.){
    float level=floor((id-124.)/12.);
    vec3 size=level==0.?vec3(.44,2.8,.49):
      level==1.?vec3(3.1,1.95,2.):vec3(3.,1.25,1.71);
    p=vec3(axis*19.,1.93)+size*cube;
    p.y+=level==0.?1.23:level==1.?2.47:3.98;
    ink=level==1.?1.:.57;
    if(level==1.&&mod(partIndex,3.)==0.)ink=.718;
  }else if(id<162.){
    float side=id==160.?1.:-1.;
    p=vec3(0.,0.,3.18)+cube*vec3(1.14,35.,1.35);
    p.x+=side*(p.y+17.5)*.338;
    p.y+=17.5;
    ink=.512;
  }else if(id<165.){
    vec2 hub=id==162.?vec2(4.64,2.88):id==163.?vec2(2.88,4.64):vec2(2.24);
    p=cube*vec3(hub,id==164.?9.6:8.5);
    ink=id==164.?1.:.527;
  }else if(id<167.){
    float roof=step(165.5,id);
    p=cube*vec3(28.+2.*roof,32.-30.*roof,9.+roof);
    p.y+=50.-15.*roof;
    ink=.283+.28*roof;
  }else{
    p=cube*vec3(2.8,1.59,10.1);
    p.xy+=vec2((id-168.)*6.,37.54);
    ink=.933;
  }
  p.xz=rot(-.417+.186*eye.x)*p.xz;
  p.yz=rot(-.124+.046*eye.y)*p.yz;
  // Raise the axle from the foot of the supports, keeping the rim circular.
  center.y+=(1.-reveal)*35.*radius/19.;
  vec3 axle=skyPosition(center,.178,vec3(0.),vec2(.034,.019)*(1.-.61*portrait));
  P=axle+p*radius*reveal/19.;
  #ifdef CITY_LIGHT
  if(tipLight.z>0.){
    // One footprint for the wheel and its supports, in the same cropped
    // projection as the model. All cars remain lit as they rotate away.
    vec2 hub=projectLot(axle);
    float reach=radius*reveal*css.y/(1.-.29*axle.z);
    wheelReveal=revealAt(hub+vec2(0.,1.17*reach),hub,reach);
  }
  #endif
  col=vec3(ink);
  metal=-1.;
}
// Stilt-mounted reservoirs use the same roof positions as the spires.
void tank(){
  float i=mod(id*167.+123.,704.);
  vec3 size;
  vec3 base=lot(i,size);
  float s=round(uv.y*10.);
  float radius=s<2.?.258:s<4.?.632:s<6.?.553:s<8.?.663:s<9.?.483:s<10.?.307:0.;
  float level=s<1.?0.:s<3.?.55:s<5.?.72:s<7.?1.61:s<9.?1.74:s<10.?1.91:2.04;
  vec2 cap=circle(uv.x*TAU)*radius;
  float unit=size.x*(1.+.227*hash(i+27.));
  P=base+axon(vec3(0.,-size.y,0.)+unit*vec3(cap.x,-level,cap.y));
  col=vec3(s<3.?.322:s<5.?.62:s<7.?.49:s<9.?.69:.386);
  metal=-1.;
}
// One strip of blocks per row. The night crop cuts the far side into
// a crescent. By day the same place in the sky holds the full sun.
void skylight(){
  float y=id-12.;
  float extent=round(sqrt(156.25-y*y));
  float cut=round(sqrt(max(0.,151.-sq(y+2.))));
  float right=dark>.5?clamp(5.-cut,-extent,extent):extent;
  float width=right+extent;
  vec3 p=pixelBox()*vec3(width,1.,2.);
  p.xy+=vec2(.5*(right-extent),y);
  vec2 center=mix(vec2(.853,.164),vec2(.815,.13+.024*skyRoom()),portrait);
  P=skyPosition(center,-.897,p*mix(.00616,.00264,portrait),vec2(.006));
  col=vec3(.841-.007*id);
  metal=-1.;
}
void model(){
  float a=uv.x*TAU;
  float s=uv.y;
  vec3 size;
  if(part==0){
    vec3 base=lot(id,size);
    float row=round(s*10.);
    float crown=step(.55,hash(id+35.));
    float h=row==0.?0.:row<3.?.74:row<5.?.83:row<7.?.91:row<9.?.95:1.;
    float cap=row<2.?1.:row<4.?.89:row<6.?.744:row<8.?.628:.45;
    cap=mix(cap,row<8.?1.:.86,crown);
    vec2 offset=corner(a)*(cap*step(row,9.));
    P=base+axon(size*vec3(offset.x,-h,offset.y));
    // Each floor keeps its physical height across the setbacks.
    uv.y=h;
    col=mix(vec3(.094,.126,.208),vec3(.29,.38,.443),hash(id+725.));
    metal=.74;
    gloss=.59;
  }else if(part==1){
    float i=mod(id*79.+11.,704.);
    vec3 base=lot(i,size);
    vec2 offset=corner(a)*(.209+.14*hash(i+19.))*step(s,.75);
    vec2 inset=vec2(hash(i+89.),hash(i+6.))*.57-.285;
    vec3 block=vec3(offset.x+inset.x,-1.,offset.y+inset.y)*size;
    block.y-=min(s*2.,1.)*(.004+.024*hash(i+852.))*(1.-.66*portrait)*growth;
    P=base+axon(block);
    col=vec3(.34,.382,.46);
    gloss=.62;
  }else if(part==2){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    vec2 ring=circle(a)*(.00122-.001*s)*(1.-.48*portrait);
    P=spire(i,s);
    P+=axon(vec3(ring.x,0.,ring.y)*growth);
    col=mix(cool,warm,hash(i+2.));
    energy=.06+.65*step(.95,s);
  }else if(part==3){
    cloudBank();
  }else if(part==4){
    airship();
  }else if(part==5){
    flock();
  }else if(part==6){
    wheel();
  }else if(part==7){
    tank();
  }else{
    skylight();
  }
}
`,finish:`
  if(part==0){
    float row=floor(id/64.);
    float building=hash(id+47.);
    vec2 panes=vec2(3.+floor(5.*building),11.+floor(hash(id+193.)*31.));
    float wall=floor(uv.x*4.);
    vec2 q=vec2(fract(uv.x*4.),uv.y)*panes;
    vec2 cell=floor(q);
    float seed=hash(id*23.+wall*11.+cell.x*5.7+cell.y*8.17);
    float level=hash(id*49.+cell.y*1.618);
    float district=bell((vP.x/aspect-.478*eye.x)*10.);
    float power=step(.78-.196*district-.071*level-.037*pulse,seed);
    // Fa\xe7ades resolve into square pixels, then a distance-filtered glow.
    float halfWidth=mix(.268,.363,step(.7,building));
    float pane=bars(q.x-.5,halfWidth)*bars(q.y-.5,.274);
    float floorSeam=bars(q.y,.042);
    float corner=line(fract(uv.x*4.)-.5,.49);
    float beacon=step(.91,level)*step(.62,uv.y);
    float depth=.46+.515*row*.1;
    float light=power*(.262+.836*seed*seed)+.262*beacon;
    float station=step(.963,seed)*(.48+.19*level);
    vec3 windowTint=mix(cool,warm,step(.59,hash(id*4.1+cell.x+level)));
    float grazing=sat(dot(N,normalize(vec3(-.61,-.21,.43))));
    vec3 body=coat()*.513+col*(.286+.42*grazing);
    body+=.085*grazing*grazing;
    if(abs(N.y)>.73){
      body=body*.66+.14*(.6+building);
    } else {
      body+=.064*floorSeam+.24*(1.-corner);
      body+=windowTint*pane*(.064+light*(.948+.74*district)+station);
    }
    // Light climbs the glass with a narrow lead line and a slower wake.
    if(reveal>.001){
      float phase=fract(.21*LIGHT_WAVE.w+.29*building-.34*(1.-reveal));
      float stripe=bell((uv.y-1.48*phase+.2)*9.);
      float edge=1.-smoothstep(.0,.065,min(fract(uv.x*4.),1.-fract(uv.x*4.)));
      float rim=max(edge*.55,step(.985,uv.y)*.68);
      body+=vec3(.87,.96,1.)*tipLight.z*reveal*
        (.36*rim+.31*stripe+.13*pane*(.5+level)+.13*floorSeam);
    }
    vec3 fog=mix(vec3(.405,.433,.497),vec3(.081,.097,.136),dark);
    col=mix(fog,body,depth)+.097*(1.-dark);
    metal=-1.;
  }else if(part==3){
    // Resolve individual square facets within the taller columns.
    float rim=sat(dot(N,normalize(vec3(.62-.31*eye.x,-.57,.433))));
    float front=sat(N.z);
    float under=smoothstep(.69,.91,N.y);
    float cell=hash(id+floor(uv.y)*.3763);
    float shelf=1.-step(1.,uv.y);
    float crest=col.y;
    float flake=col.z;
    float facing=sat(-sign(vP.x)*N.x);
    float noise=.083*hash(floor(id*.71))+.153*cell;
    float key=.163*rim+.092*front+.159*facing+.164*crest;
    float edge=shelf*(.208+.101*cell)+.114*pow(cell,6.);
    float light=col.x+key+noise-.137*under+edge;
    float paper=.33+.44*key+.291*under+.617*noise+.36*edge;
    col=mix(cool,vec3(1.),.694+.27*rim)*mix(paper,light,dark);
    alpha=mix(.694,.916,gloss)*(1.-.168*flake);
  }else{
    float value=col.x;
    float silver=sat(dot(N,normalize(vec3(.42-.43*eye.x,-.66,.54))));
    float face=abs(N.z);
    float shine=.046+.18*silver+.12*face;
    float bright=step(.89,value);
    float enamel=mix(.128+.73*value,.084+.69*value,face)+shine;
    float day=.92-.693*value+.13*silver;
    col=mix(cool,warm,bright*.66+.21)*mix(day,enamel,dark)+.061*bright;
    if(part==4){
      float ink=.99-.89*value+.046*silver;
      col=vec3(mix(ink,.859*value+.56*shine+.088,dark));
    }else if(part==5){
      alpha=.913;
    }else if(part==6){
      col=mix(vec3(.82-.773*value),col+.032,dark);
      // Preserve the enamel under the window highlights of the city print.
      float lamp=step(.89,value);
      float enamelValue=mix(.31,.53,dark)+.095*silver+.065*lamp;
      col=mix(col,vec3(enamelValue),reveal*tipLight.z);
    }else if(part==8){
      col=vec3(mix(.183,1.,dark)*value);
    }
  }
`,particles:`
  if(id<104.){
    float i=id<2.?landmark(id):mod(125.*id+65.,704.);
    P=spire(i,1.);
    col=mix(cool,warm,hash(i+2.));
    sprite=id<2.?3.:1.;
    radius=(id<2.?216.:12.+uv.x*39.)*(1.-.31*portrait);
    alpha=(id<2.?.88:.39)*smoothstep(.58,1.,growth);
  }else{
    // Neighbourhood lighting stays attached to the lots, never to the sky.
    float i=floor(uv.x*704.);
    vec3 size;
    vec3 base=lot(i,size);
    P=base+axon(vec3(.94*size.x,(uv.y*.61-.8)*size.y,.89*size.z));
    float near=nearEye(P,.232);
    col=mix(cool,warm,hash(id+87.));
    alpha=(.21+.31*uv.y+.22*near)*growth;
    radius=(1.2+2.4*uv.y)*(1.+.44*near);
  }
`};e.s(["default",0,a,"foundryLots",0,t])};

  var factory_257609 = e=>{"use strict";var t=e.i(689767);let a={...t.default,model:`
#define CITY_LIGHT
float lotReveal=0.;
float wheelReveal=0.;
vec2 projectLot(vec3 p){
  vec2 screen=p.xy+vec2(eye.x,-eye.y)*(.012+.105*p.z);
  return (screen/(1.-.29*p.z)/vec2(aspect,1.)+.5)*css;
}
#define model buildFoundry
${t.default.model}
#undef model

void animateFoundry(){
  float crop=-areas[4].x;
  panorama=step(.001,crop);
  buildFoundry();
  if (P.x < -8.) return;
  if(crop>0. && (part==3 || part==4 || part==5 || part==8)){
    // Lower the flying objects into the retained sky without stretching
    // their voxels. The airship crosses the gap between the two skylines.
    float w=1.-.29*P.z;
    if(part==4){
      P.y+=w*(crop+(1.-crop)*.356-mix(.384,.164,portrait));
      P.x+=aspect*mix(.204,-.038,portrait);
    }else{
      P.y+=crop*w*((part==3?.77:.862)+.105*portrait);
      if(part==5)P.x-=aspect*(.113+.06*portrait);
      if(part==8)P.x-=aspect*.093;
    }
  }
  float t = max(0., entrance - 1.);
  if(part==3) {
    float bank=floor(id / 270.);
    P.x += .040 * (sin(.17*t + bank) - sin(bank));
    P.y += .005 * (cos(.24*t + bank) - cos(bank));
  } else if(part==4) {
    P.x += .059 * sin(t*.25) * (1.-.6*portrait);
    P.y += .012 * sin(t*.63);
  } else if(part==5) {
    float bird=floor(id/9.);
    float wing=abs(mod(id,9.)-4.);
    P.x -= .105 * sin(.255*t);
    P.y += (.018*sin(t*.71)+.0026*wing*(sin(t*4.2+bird)-sin(bird))) * (1.-.53*portrait);
  } else if(part==6 && id<160.) {
    // The rim keeps its pixel silhouette. Move the cabin pivots with the
    // spokes while keeping all twelve cabins upright.
    float radius=mix(.082,.043,portrait);
    float reveal=smoothstep(.19,.88,entrance);
    float angle=mod(id,12.)*TAU/12.+.42*eye.x-.12*eye.y+.27*pulse-.38*(1.-reveal);
    float turn=t*.154;
    vec3 stepBy;
    if(id<112.) {
      return;
    } else if(id<124.) {
      vec3 cube=pixelBox();
      vec2 axis=circle(angle);
      vec2 spoke=axis*9.46+mat2(axis,vec2(-axis.y,axis.x))*(cube.xy*vec2(18.75,.46));
      stepBy=vec3(rot(turn)*spoke-spoke,0.);
    } else {
      stepBy=vec3(19.*(circle(angle+turn)-circle(angle)),0.);
    }
    stepBy.xz=rot(-.417+.186*eye.x)*stepBy.xz;
    stepBy.yz=rot(-.124+.046*eye.y)*stepBy.yz;
    P += stepBy * radius * reveal / 19.;
  }
}

float crumble(float slot){
  float seed=hash(slot+125.);
  float start=.016+.37*seed+.107*hash(42.+slot);
  return smoothstep(start,start+.379,abs(areas[4].y));
}
vec3 wheelPigment(){
  vec3 brass=vec3(1.,.6,.055);
  vec3 amber=vec3(1.,.35,.025);
  if(id<112.){
    // Chase the light along the physical bulbs of the stepped rim.
    float lamp=pow(.5+.5*cos(3.*TAU*id/112.-LIGHT_WAVE.w*2.4),5.);
    return mix(brass,vec3(1.,.96,.54),lamp);
  }
  if(id<136.)return brass; // spokes and hangers
  if(id<160.){
    // The window and lower panel travel on the same cabin pivot.
    vec3 cabin=mod(id,2.)<1.?vec3(.015,.96,.92):vec3(1.,.09,.075);
    return id<148.?mix(cabin,vec3(1.),.21):cabin;
  }
  return id<162.?amber:brass;
}
void model(){
  vec2 grid=uv;
  animateFoundry();
  if(P.x < -8.)return;
  // Assign the shaft, equipment and antenna of a single lot one release
  // time. Its feet and crown then fold into a rotating cube, rather than
  // dragging an entire tower through the product examples.
  bool tower=part<3 || part==7;
  float key=part==0?id:part==1?mod(id*79.+11.,704.):
    part==2?(id<2.?landmark(id):mod(125.*id+65.,704.)):
    part==7?mod(id*167.+123.,704.):id+float(part)*1087.;
  if(tipLight.z>0.){
    if(tower){
      pigment=pigmentFor(key);
      reveal=lotReveal;
    }else if(part==6){
      pigment=wheelPigment();
      reveal=wheelReveal;
    }else{
      vec2 point=projectLot(P);
      pigment=part==3?vec3(.66,.76,1.):
        part==4?vec3(.92,.41,.16):vec3(1.,.84,.53);
      reveal=revealAt(point,point)*((part==3||part==8)?.52:.85);
    }
  }
  if(areas[4].y==0.)return;
  float fly=crumble(key);
  if(fly<=0.)return;
  if(fly>.98){ P=vec3(-12.,0.,0.);return; }
  float seed=hash(key+16.);
  float wave=hash(key+923.);
  vec3 cube=vec3(corner(grid.x*TAU)*.5,step(.5,grid.y)-.5).xzy;
  cube.xz=rot(.58+4.1*fly*wave)*cube.xz;
  cube.yz=rot(-.38+1.6*fly)*cube.yz;
  float radius=(.005+.012*wave)*(1.-portrait*.49);
  if(tower) {
    vec3 size;
    vec3 base=lot(key,size);
    vec3 joint=base+axon(vec3(0.,-size.y*.65,0.));
    P=mix(P,joint+cube*radius,smoothstep(.0,.81,fly));
    P.x+=sign(base.x)*aspect*fly*(.045+.23*seed);
  } else {
    // A cloud column and a wheel spoke can be much longer than one
    // block. Fold them around their own end cap before releasing them.
    vec3 body=P;
    vec2 surfaceUV=uv;
    uv=vec2(0.);
    animateFoundry();
    vec3 cap=P;
    uv=surfaceUV;
    P=mix(body,cap+cube*radius*.75,smoothstep(.0,.52,fly));
    P.x+=aspect*(seed-.5)*fly*.31;
  }
  P.x+=sin(wave*TAU+fly*3.)*.043*fly;
  P.y+=sign(areas[4].y)*fly*(.08+.209*wave);
  P.z+=sin(PI*fly)*.16;
  if(tipLight.z>0.){
    vec2 point=projectLot(P);
    reveal=mix(reveal,revealAt(point,point),smoothstep(0.,.5,fly));
  }
  alpha*=1.-smoothstep(.31,.97,fly);
}
`,particles:`
  panorama=step(.001,-areas[4].x);
  ${t.default.particles}
  float socket=id<104.?(id<2.?landmark(id):mod(125.*id+65.,704.)):floor(uv.x*704.);
  if(id>=104. && tipLight.z>0. && lotReveal>.02){
    float life=fract(LIGHT_WAVE.w*(.20+.22*uv.x)+uv.y);
    float lift=lotReveal*tipLight.z;
    vec3 peakPos=lotRoof;
    peakPos.y-=life*(.066+.158*uv.y);
    peakPos.x+=life*(.056*sin(id+life*3.2)+.037*eye.x);
    peakPos.z+=life*.062;
    P=mix(P,peakPos,smoothstep(.0,.46,lift));
    float flame=sin(PI*life);
    sprite=uv.x>.96?1.:0.;
    radius=mix(radius,uv.x>.96?39.:1.4+2.8*uv.y,lift);
    alpha=mix(alpha,.43*flame*flame,lift)*growth;
    pigment=pigmentFor(socket);
    reveal=lotReveal;
    col=vec3(1.);
  }
  alpha*=1.-smoothstep(.0,.27,crumble(socket));
  `};e.s(["pixelCityScrollStudy",0,a])};

  var factory_55545 = t=>{"use strict";function e(t){let e=t;return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/0x100000000}let i=(t,e=4)=>Math.round(t/e)*e,a=t=>Math.exp(-t*t),s=t=>Math.min(1,Math.max(0,t)),o=2*Math.PI,r={still:0,wind:1,water:2,train:3,cable:4,wing:5,fall:6,float:7,rotor:8,beacon:9,spindrift:10,whale:11,glint:12,foam:13,suspension:14,district:15},l={none:0,summit:1,whale:2,building:3,bridge:4,island:5,coast:6,lighthouse:7,cloud:8,grove:9,cable:10,foothill:11,balloon:12},n={block:0,stone:1,snow:2,skin:3,metal:4,foliage:5,glass:6,lamp:7,water:8};t.s(["ART_HEIGHT",0,960,"INSTANCE_FLOATS",0,18,"Landscape",0,class{width;stacked;instances;used;random;unit;compact;plane;motion;pivot;z;material;constructor(t,i,a,s=16384){this.width=t,this.stacked=a,this.used=0,this.plane=0,this.motion=[0,0,0,0],this.pivot=[0,0,0,0],this.z=0,this.material=n.block,this.instances=new Float32Array(18*Math.max(1,s)),this.random=e(i),this.compact=t<1240,this.unit=Math.min(1.2,t/1480)}get data(){return this.instances.subarray(0,this.used)}moving(t,e=0,i=0,a=0){this.motion=[t,e,i,a]}still(){this.moving(r.still)}rig(t=l.none,e=0,i=0,a=1){this.pivot=[t,e,i,a]}box(t,e,i,a,s,o=0,r=1,l=this.z,n=this.material){if(a<=0||i<=0||r<=0)return;let h=this.used;if(h===this.instances.length){let t=new Float32Array(2*h);t.set(this.instances),this.instances=t}let c=this.instances;c[h]=t,c[h+1]=e,c[h+2]=i,c[h+3]=a,c[h+4]=s,c[h+5]=this.plane,c[h+6]=o,c[h+7]=r,c[h+8]=this.motion[0],c[h+9]=this.motion[1],c[h+10]=this.motion[2],c[h+11]=this.motion[3],c[h+12]=this.pivot[0],c[h+13]=this.pivot[1],c[h+14]=this.pivot[2],c[h+15]=this.pivot[3],c[h+16]=l,c[h+17]=n,this.used+=18}line(t,e,i,a,s,o,r=0){let l=Math.max(1,Math.ceil(Math.max(Math.abs(i-t),Math.abs(a-e))/s));for(let n=0;n<=l;n++)this.box(t+(i-t)*n/l,e+(a-e)*n/l,s+.25,s+.25,o,r)}sun(t,e,i,a=.16){this.plane=.035;let s=i/18;for(let i=-18;i<=18;i++){let o=s*Math.round(Math.sqrt(342.25-i*i));for(let r=-o;r<o-.1*s;r+=s)this.box(t+r,e+s*i,s+.44,s+.5,a*(.93-.009*i))}}cloud(t,e,i,s,o){let n=this.random,h=10*i;this.rig(l.cloud,t,e,i),this.moving(r.wind,o,29*i,6*i);for(let i=-20;i<=20;i++){let o=Math.floor(Math.max(3.8*a((i+11)/6),8.4*a((i+3)/5.3),5.7*a((i-3)/5),3.1*a((i-12)/6))+.93*n());if(o<1)continue;let r=Math.min(4,Math.ceil(.64*o));for(let a=-r;a<=r;a++){let l=a/(r+.45),n=Math.max(1,Math.round(o*Math.sqrt(1-l*l)+.51*Math.sin(5*a+i))),c=Math.floor(.9+.49*Math.sin((i+a)*.65)+.49*l),d=s*(.86+.12*Math.cos(2.8*i+a)+.17*l),p=t+i*h,m=a*h;this.box(p,e-n*h,h+.44,(n+c)*h,d,h+.41,1,m),n>1&&this.box(p,e-n*h,h+.51,.94*h,.72*d,h+.48,1,m+.24)}}for(let i=0;i<12;i++){let i=t+(n()-.5)*47*h,a=(.35+.7*n())*h;this.box(i,e+(n()-.45)*h*4,a,a,.82*s,.5*a,.7)}this.still(),this.rig()}birds(t,e,i,a,s){for(let o=0;o<i;o++){let l=o-Math.floor(i/2),n=a*(.68+.45*this.random()),h=t-Math.abs(l)*a*13+5*this.random()*a,c=e+l*a*8+3*this.random()*a;for(let t=-4;t<=4;t++)this.moving(r.wing,s+1.43*o,t*n,s),this.box(h+t*n,c-n*Math.round(2*Math.sin(.67*Math.abs(t))),n+.25,1.12*n,.356+.12*this.random(),.4*n)}this.still()}pine(t,e,i,a){let s=this.pivot;s[0]||this.rig(l.grove,t,e,i);let o=this.material;this.material=n.foliage;let r=i/22,h=this.random,c=.76+.38*h();this.box(t-.5*r,e-i,r,i,a,.68*r);let d=i<42?4:2;for(let s=1;s<20;s+=d){let o=r*(.48+.217*s)*c*(.68+.42*h()),l=e-i+r*s,n=a*(.76+.24*h());if(this.box(t-o,l,2*o,r*(d+.24),n,1.35*r),i>42&&(this.box(t-o,l,o*(.35+.64*h()),1.8*r,.71*n,.7*r),i>90&&s>4)){let e=(s%4==1?-1:1)*o*.92;this.box(t+e-r,l+r,2*r,r*(1+h()),.9*n,.72*r)}}this.pivot=s,this.material=o}ridge(t,e,a,o,r=10,l=0){let n=this.random,h=0;for(let c=-52;c<this.width+56;c+=o){let d=c/this.width;for(;h<t.length-2&&d>t[h+1][0];)h++;let[p,m]=t[h],[u,f]=t[h+1],v=i(m+(f-m)*s((d-p)/(u-p))+r*(Math.sin(.047*c)+.5*Math.sin(.12*c)+.75*(n()-.5)),.63*o),g=a*(.94+.045*Math.sin(.042*c)+.095*n());this.box(c,v,o+.55,e-v,g,.67*o),l&&.45>n()&&this.pine(c,v+6,(.35+n())*l,1.12*g)}}lake(t,e,i=.15){this.plane=.39,this.box(-100,t,this.width+200,1e3-t,.059);let s=this.random;for(let o=0;o<Math.floor(.78*this.width);o++){let l=s(),n=s()*(this.width+140)-70,h=t+l*(975-t),c=a((n-e)/(62+150*l)),d=1+2.5*l;this.moving(r.water,6.18*o,2+18*l,1+3*l),this.box(n,h,8+s()*(21+52*l),d,c>.48&&.83>s()?-.58*c:i*(.44+s()),.42*d,.28+.68*s())}this.still()}reflection(t,e,i,a){let s=this.random;for(let l=0;l<7;l++){let n=s()*o;this.moving(r.water,n,2+1.21*l,1),this.box(t-6-l*s(),e+l*(3+2*s()),i*(.75+1.5*s()),2+2*s(),a,1,.64-.085*l)}this.still()}waterfall(t,e,i,a){let s=this.random,o=this.material;this.material=n.water;let l=i-e,h=a/10;for(let i=0;i<10;i++){let a=t+h*i;this.box(a,e,h+.6,l,.07+.1*s(),.39*h,.97);for(let t=0;t<7;t++)this.moving(r.fall,e,l,s()),this.box(a,e,h+.4,2+24*s(),t%2?-.58:.26,.3*h,.5+.45*s());this.still()}for(let e=0;e<95;e++){let o=7*s()+2;this.moving(r.spindrift,s(),35*s(),37*s()),this.box(t+a*(2*s()-.5),i,o,o,e%3?-.55:.26,.35*o,.8)}this.still(),this.material=o}},"Material",0,n,"Motion",0,r,"Rig",0,l,"TAU",0,o,"bell",0,a,"clamp",0,s,"randomStream",0,e,"snap",0,i],55545);let h=t=>t.top+.5*t.height;function c(t,e){let i=Math.min(e,t.height);return{rest:.5*Math.abs(e-t.height)+.035*i,span:.73*i}}t.s(["TRAVELLERS",0,640,"dispersion",0,function(t,e,i){let a=i+.5*e-h(t),{rest:s,span:o}=c(t,e);return Math.sign(a)*Math.min(1,Math.max(0,(Math.abs(a)-s)/o))},"takeSamples",0,function(t,i){let a=[[],[]];for(let e=0;e<t.length;e+=18){let s=t[e+2],o=t[e+3],l=t[e]+.5*s,n=t[e+1]+.5*o;l<0||l>i||n<92||n>842||s>86||o>94||t[e+4]<=.105||t[e+7]<.65||t[e+8]===r.train||t[e+8]===r.cable||a[Number(l>.5*i)].push(e)}let s=new Float32Array(11520),o=e(1236);for(let e=0;e<640;e++){let i=e%2,r=a[i].length?a[i]:a[1-i],l=r[Math.floor(o()*r.length)]??0;s.set(t.subarray(l,l+18),18*e)}return s},"transit",0,function(t,e,i){let a=i+.5*e;for(let i of t){let t=h(i.from),s=i.to.overscan?.5*Math.max(0,e-i.to.height):0,o=h(i.to)-s;if(a<=t||a>=o)continue;let r=o-t,l=(a-t)/r,n=l<=.5,d=n?i.from:i.to,{rest:p,span:m}=c(d,e),u=Math.min(p-(n?0:s),.23*r),f=Math.min(.5*r-u,m),v=Math.min(1,(Math.min(a-t,o-a)-u)/f);if(v<=0)break;return{path:i,endpoint:d,progress:l,phase:n?v:-v}}return null}],146289)};

  var factory_419406 = t=>{"use strict";class e{x=0;y=0;targetX=0;targetY=0;midX=0;midY=0;tailX=0;tailY=0;originX=0;originY=0;age=-1;clock=0;active=!1;strength=0;light=new Float32Array(12);move(t,e){this.active||(this.x=this.midX=this.tailX=t,this.y=this.midY=this.tailY=e,this.age=-1),this.targetX=t,this.targetY=e,this.active=!0}ignite(t,e){this.move(t,e),this.originX=t,this.originY=e,this.age=0}leave(){this.active=!1}reset(){this.leave(),this.strength=0,this.age=-1}step(t){if(!this.active&&!this.strength)return;this.clock+=t,this.age>=0&&(this.age+=t,this.age>1.55&&(this.age=-1));let e=1-Math.exp(-(32*t)),i=1-Math.exp(-(7*t)),a=1-Math.exp(-(3.3*t));this.x+=(this.targetX-this.x)*e,this.y+=(this.targetY-this.y)*e,this.midX+=(this.x-this.midX)*i,this.midY+=(this.y-this.midY)*i,this.tailX+=(this.midX-this.tailX)*a,this.tailY+=(this.midY-this.tailY)*a,this.strength+=(Number(this.active)-this.strength)*(1-Math.exp(-t*(this.active?12:5.8))),!this.active&&this.strength<.002&&this.reset()}sample(t=0){let e=this.light;return e[0]=this.x,e[1]=this.y-t,e[2]=this.strength,e[3]=145,e[4]=this.midX,e[5]=this.midY-t,e[6]=this.tailX,e[7]=this.tailY-t,e[8]=this.originX,e[9]=this.originY-t,e[10]=this.age,e[11]=this.clock,e}}let i=`
uniform vec4 prism[3]; // point/strength/reach, stroke, click/age/time
#define tipLight prism[0]
#define wakeLight prism[1]
#define LIGHT_WAVE prism[2]
float front(float d) {
  if(LIGHT_WAVE.z<0.)return 0.;
  float x=(d-460.*LIGHT_WAVE.z)/48.;
  return exp(-x*x)*(1.-smoothstep(.78,1.55,LIGHT_WAVE.z));
}
`,a=`
${i}
flat out vec3 pigment;
out float reveal;
vec3 pigmentFor(float key){
  float h=float((uint(key)*40501u+11783u)&65535u)/65536.;
  float value=1.-.08*float((uint(key)*97u)&255u)/255.;
  const vec3 dyes[8]=vec3[8](
    vec3(.04,.98,.76),vec3(.02,.79,.91),vec3(.08,.52,1.),vec3(.23,.27,.96),
    vec3(.55,.34,.93),vec3(.89,.35,.42),vec3(1.,.65,.19),vec3(.4,.92,.67));
  int k=int(h*8.);
  return value*mix(dyes[k],dyes[(k+1)%8],fract(h*8.));
}
float lotDistance(vec2 p,vec2 foot,vec2 roof){
  vec2 ray=roof-foot;
  vec2 d=p-foot;
  float t=clamp(dot(d,ray)/max(dot(ray,ray),.001),0.,1.);
  return length(d-t*ray);
}
float revealAt(vec2 foot,vec2 roof,float extent){
  float r=max(tipLight.w,1.);
  float d=lotDistance(tipLight.xy,foot,roof)-extent;
  float a=1.-smoothstep(.09,.96,d/r);
  float b=.73*(1.-smoothstep(.0,.92,(lotDistance(wakeLight.xy,foot,roof)-extent)/r));
  float c=.36*(1.-smoothstep(.0,.76,(lotDistance(wakeLight.zw,foot,roof)-extent)/r));
  float ring=front(max(0.,lotDistance(LIGHT_WAVE.xy,foot,roof)-extent));
  return max(max(a,b),max(c,ring));
}
float revealAt(vec2 foot,vec2 roof){return revealAt(foot,roof,0.);}
`,s=`
${i}
flat in vec3 pigment;
in float reveal;
layout(location=1) out vec4 paintLayer;
vec4 blockPaint(float opacity) {
  return vec4(pigment,1.)*(opacity*reveal);
}
`,o=`
${i}
uniform sampler2D pigments;
// Only a few motes catch the light above the rooftops.
float glints(vec2 point,float time,float size){
  vec2 uv=(point+vec2(-.10,1.)*time*size)/size;
  vec2 id=floor(uv);
  vec3 p=fract(id.xyx*vec3(.0983,.1071,.1143));
  p+=dot(p,p.yzx+33.33);
  vec3 seed=fract((p.xxy+p.yzz)*p.zyx);
  float blink=.5+.5*cos(time*2.3+seed.x*6.28);
  vec2 v=abs((fract(uv)-.23-.54*seed.yz)*size);
  float d=length(v);
  float star=smoothstep(.93,1.,seed.y)*blink;
  float speck=exp(-d*d/(.32+seed.z*1.15));
  float crossRay=exp(-min(v.x,v.y)*2.7-d*.31);
  return (.13+blink*blink)*(speck+star*(1.8*crossRay+.34*exp(-d*.52)));
}

// Project light from the exposed lots onto the underside of visible shapes.
// Sample the film at its current projection so moving clouds and air traffic
// can cross the light without a second geometry pass.
vec3 skyBounce(vec3 base,vec2 q,vec2 viewportSize,vec3 tint,float power,
               float coverage,float painted){
  float rise=-q.y;
  float reach=max(480.,viewportSize.y*.92);
  float spread=75.+.27*rise;
  if(rise<58. || rise>=reach || abs(q.x)>2.3*spread)return base;
  vec2 dy=vec2(0.,1./viewportSize.y);
  vec2 origin=vec2(tipLight.x,viewportSize.y-tipLight.y);
  vec2 source=(origin+vec2(.19*q.x,0.))/viewportSize;
  vec4 light=.65*textureLod(pigments,source,5.)
            +.35*textureLod(pigments,source-54.*dy,5.);
  if(light.a<.01)return base;
  float fade=smoothstep(58.,162.,rise)*(1.-smoothstep(.54*reach,reach,rise));
  float slope=q.x/spread;
  float flux=power*fade*exp(-slope*slope)*smoothstep(.01,.62,light.a);
  vec3 hue=mix(light.rgb/light.a,tint,.74);
  // An exposed lower edge receives more light than a sheltered upper face.
  float surface=0.;
  if(coverage>.01){
    vec2 down=vec2(-.45*slope/viewportSize.x,-dy.y);
    float below=.40*textureLod(film,tex+3.*down,0.).a
               +.26*textureLod(film,tex+9.*down,0.).a
               +.20*textureLod(film,tex+18.*down,0.).a
               +.14*textureLod(film,tex+32.*down,0.).a;
    surface=coverage*(1.-painted)*(.24+.76*(1.-below));
  }
  // Follow the gaps between lit rooftops as the shafts fan out overhead.
  vec2 roof=(origin+vec2(slope*82.,min(125.,rise*.54)))/viewportSize;
  float shaft=textureLod(pigments,roof,4.3).a;
  float air=(1.-coverage)*(.04+.105*shaft*exp(-slope*slope*2.));
  vec3 reflected=hue*hue*(surface*.98+air);
  vec3 night=base+(1.-base)*reflected;
  vec3 day=base*(1.-(1.-hue)*(surface*.71+air*.68));
  return mix(base,mix(day,night,dark),flux);
}

vec3 prismLight(vec3 base,vec4 plate,vec2 screen,vec2 viewportSize,
                float gain,bool landscape){
  if(tipLight.z<=0. || gain<=0.)return base;
  vec2 q=screen-tipLight.xy;
  float d=length(q);
  vec4 paint=textureLod(pigments,tex,0.);
  vec4 haze=textureLod(pigments,tex,4.8);
  float ring=front(length(screen-LIGHT_WAVE.xy));
  float power=tipLight.z*gain;
  // Cycle the incident light, leaving the colour of the material intact.
  float phase=LIGHT_WAVE.w*(6.2831853/16.);
  vec3 dawn=vec3(1.,.68,.26);
  vec3 sky=mix(vec3(.27,.9,1.),vec3(.84,.49,1.),.5+.5*sin(phase));
  vec3 tint=mix(sky,dawn,.5+.5*cos(phase));
  vec3 rgb=base;
  if(paint.a>.004){
    vec3 dye=paint.rgb/paint.a;
    if(landscape){
      // Preserve the original depth, then trace the exposed contour. The
      // highlight follows the silhouette even when the figure is in motion.
      float value=dot(base,vec3(.28,.52,.2));
      float relief=mix(1.-value,value,dark);
      float height=textureLod(pigments,tex+vec2(0.,3.6/viewportSize.y),0.).a;
      float rim=max(0.,paint.a-height);
      float crest=.5+.5*cos(.018*screen.x+.013*screen.y+LIGHT_WAVE.w*2.);
      vec3 albedo=dye*(.8+.2*tint);
      vec3 surface=albedo*(.57+1.1*relief)+base*.115;
      surface+=mix(dawn,tint,.48)*rim*(.49+.46*crest);
      rgb=mix(base,surface,power*paint.a);
    }else{
      // Skylight on the glass, warm light behind the windows.
      dye=mix(dye,vec3(.07,.43,.7),.29);
      float value=clamp(dot(plate.rgb,vec3(.28,.52,.2))/max(plate.a,.01),0.,1.);
      float luma=dot(base,vec3(.28,.52,.2));
      float shine=smoothstep(.44,.98,value);
      vec3 window=mix(vec3(1.,.72,.29),vec3(.91,.99,1.),.5-.47*cos(phase));
      vec3 night=vec3(.018,.051,.126)+dye*dye*(.16+.81*value+.92*luma*luma);
      night+=dye*(.19*value+.16*shine)+window*shine*(.68+.46*shine);
      vec3 day=vec3(.034,.067,.139)+dye*(.27+.44*luma+.34*value);
      day=mix(day,window,.1*luma+.85*shine);
      vec3 crystal=mix(day,night,dark);
      rgb=mix(base,crystal,paint.a*.96*power);
    }
  }
  rgb=skyBounce(rgb,q,viewportSize,tint,power,plate.a,paint.a);
  if((abs(q.x)>245. || q.y>215. || q.y< -450.) && ring<.001 && haze.a<.002)
    return rgb;
  vec3 spill=textureLod(pigments,tex,2.6).rgb;
  vec3 radiance=spill*.066+mix(haze.rgb,haze.a*tint,.58)*(landscape?.07:.15);
  // Fall off across the skyline sooner than above it. Progressively
  // broader samples let the individual columns dissolve into mist.
  vec2 dy=vec2(0.,1./viewportSize.y);
  float driftPhase=LIGHT_WAVE.w*(6.2831853/11.);
  vec2 up=vec2(.039*sin(driftPhase+q.x*.013)/viewportSize.x,dy.y);
  float lift=5.*sin(driftPhase);
  vec4 mist=textureLod(pigments,tex-up*(19.+lift),3.)*.26
           +textureLod(pigments,tex-up*(42.+lift),3.5)*.24
           +textureLod(pigments,tex-up*(73.+lift),4.)*.21
           +textureLod(pigments,tex-up*(111.+lift),4.5)*.18
           +textureLod(pigments,tex-up*(156.+lift),5.)*.11;
  float width=exp(-q.x*q.x/10500.);
  float height=1.-smoothstep(247.,439.,-q.y);
  vec3 rays=mix(mist.rgb,tint*mist.a,.72)*width*height;
  radiance+=rays*(1.-.96*plate.a)*(landscape?.34:.82);
  vec2 cursor=vec2(tipLight.x,viewportSize.y-tipLight.y)/viewportSize;
  // Fade the sparkles and the light source over empty sky.
  float contact=smoothstep(.04,.61,textureLod(pigments,cursor,5.).a+
    .64*textureLod(pigments,cursor-dy*52.,5.).a);
  vec3 sparkles=vec3(0.);
  vec2 drift=(q+vec2(0.,63.))*vec2(1.42,1.);
  if(dot(drift,drift)<28900. && contact>.001) {
    float motes=glints(screen,LIGHT_WAVE.w*.72,32.);
    float field=1.-smoothstep(28.,170.,length(drift));
    sparkles=mix(tint,vec3(1.),.51)*motes*field*contact*(1.-.78*plate.a)*1.35;
  }
  radiance+=sparkles;
  float fall=exp(-d*d/7490.);
  float burn=exp(-d*.035);
  vec3 halo=mix(tint,dawn,.42);
  radiance+=halo*(.13*fall+.39*burn)*contact;
  float ridge=ring*ring*ring*ring;
  radiance+=mix(tint,dawn,ridge)*ring*(.08+.73*paint.a);
  // A pearly centre without long diffraction spikes.
  vec2 a=abs(q);
  float streak=exp(-a.y*1.54-a.x*.048)+exp(-a.x*1.6-a.y*.074);
  float core=exp(-d*.206)*1.65+.64*streak;
  vec3 hot=vec3(1.,.91,.67)*(.38*exp(-d*.078)+core)*contact;
  vec3 lum=1.-(1.-rgb)*exp(-radiance*power);
  // On white, darken the air locally so the white-hot glints survive.
  float veil=clamp((fall*.21*contact+.27*haze.a+.32*ring)*power,0.,1.);
  vec3 dayTint=mix(rgb,vec3(.09,.19,.33),veil*(1.-.76*plate.a));
  dayTint+=power*(.54*sparkles+.18*spill+.31*halo*burn*contact);
  dayTint-=power*(1.-plate.a)*(vec3(mist.a*width*height)-rays)*.38;
  return clamp(mix(dayTint,lum,dark)+power*hot,0.,1.);
}
`;t.s(["PrismHover",0,e,"pigmentFragment",0,s,"pigmentVertex",0,a,"prismGLSL",0,o])};

  var factory_844442 = e=>{"use strict";var t=e.i(61241),a=e.i(419406);let r=`#version 300 es
precision highp float;
out vec2 tex;
void main(){
  tex=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(tex*2.-1.,0.,1.);
}
`,o=`#version 300 es
precision highp float;
uniform sampler2D source;
uniform bool extract;
in vec2 tex;
out vec4 color;

vec4 tap(vec2 uv) {
  vec4 x=texture(source,uv);
  if(!extract) return x;
  float high=max(x.r,max(x.g,x.b));
  float low=min(x.r,min(x.g,x.b));
  // Keep the peak channel so the paper and graphite prints can share
  // the same light diffusion without losing the narrow spectral bands.
  float energy=smoothstep(.43,.99,high+.32*(high-low));
  return vec4(x.rgb,high)*energy;
}

void main(){
  vec2 d=vec2(.93)/vec2(textureSize(source,0));
  color=(4.*tap(tex)+tap(tex+d)+tap(tex-d)+tap(tex+vec2(d.x,-d.y))
      +tap(tex+vec2(-d.x,d.y)))*.125;
}
`,i=`
uniform vec4 areas[5];
uniform vec2 css;
uniform float focus;
${t.bottomFadeGLSL}
float clearance(vec2 p){
  // An empty fifth mask with a negative x records the sky cropped off the
  // panorama below the footer. It has no text or bottom fade to clear.
  float crop=-areas[4].x;
  if(crop>0. && areas[4].z==0.)return smoothstep(crop,crop+.055,p.y);
  float d=1e4;
  // Short phones can have only 60px of sky between the header and the
  // title. Shorten those two fades, keeping the form's full clearance.
  float headroom=(areas[0].y-areas[0].w)*css.y-56.;
  float tight=1.-smoothstep(73.,167.,headroom);
  // Measure each line of UI after layout. In particular the form can grow
  // downwards with attachments or multiline prompts without touching any FX.
  for(int i=0;i<5;i++) {
    vec4 box=areas[i];
    if(box.z<=0. || box.w<=0.) continue;
    vec2 q=(abs(p-box.xy)-box.zw)*css;
    float offset = i==2 ? 26. : (i==0 ? 11. : 8.);
    float distanceToBox=length(max(q,vec2(0.)))-offset;
    if(i==0) distanceToBox*=1.+2.56*tight;
    d=min(d,distanceToBox);
  }
  float feather=clamp(min(css.x,css.y)*.226,66.,220.);
  float cut=smoothstep(0.,feather*(1.+.34*focus),d);
  float top=smoothstep(46.,mix(min(136.,css.y*.24),80.,tight),p.y*css.y);
  float bottom=bottomFade(1.-p.y);
  return top*bottom*cut*(1.-.59*focus);
}

`,l=`
${a.prismGLSL}
float spot(vec2 v) {
  return exp(-dot(v,v));
}
vec3 develop(vec4 filmSample, vec4 nearLight, vec4 middle, vec4 farLight,
    vec2 a, vec2 b, float mainLight, float illumination, float hover) {
  // Mix the simulated spectral response like a silver print. Separate the
  // fine speculars from the nearby average to light ridges without lifting
  // large flat areas, particularly the faces of the prisms and the sky.
  vec3 light=filmSample.rgb;
  float luma=dot(light,vec3(.28,.52,.2));
  float high=max(light.r,max(light.g,light.b));
  float value=.69*luma+.31*high;
  float ridge=max(0.,value-.91*dot(nearLight.rgb,vec3(.28,.52,.2)));
  float glow=(nearLight.a*.12+middle.a*.28+farLight.a*.60)*bloom;
  float veil=.12*glow*(1.-.76*filmSample.a);
  float glint=pow(value,3.)*.116+.476*ridge;
  float streak=spot(a*vec2(4.7,38.))*.21+spot(b*vec2(6.,48.))*.134;
  float beam=illumination*.681+streak+hover*.076;
  float roll=.408*value*value+.145*value+glint;
  float deep=filmSample.a*(1.-smoothstep(.0,.26,value));

  // Edit0 page ground, graphite shadow, silver body and just the ivory
  // reflection of the key light. Never apply a colour wash to empty space.
  vec3 graphite=vec3(22.,23.,26.)/255.;
  vec3 ivory=vec3(244.,239.,227.)/255.;
  vec3 silver=vec3(.82,.862,.938);
  vec3 spec=mix(silver,ivory,smoothstep(.18,.81,mainLight+hover*.82));
  // Compress broad reflections first. Only the two pin lights in the
  // diffraction pass can approach the brightness of the type.
  float lit=(roll+veil)*beam;
  float shoulder=max(lit-.32,0.);
  lit=min(lit,.32)+shoulder/(1.+3.8*shoulder);
  vec3 night=graphite-deep*.031+spec*lit;
  // A high-key print needs its own response. Etched edges carry the form
  // on white while the brightest reflected facets approach white porcelain.
  vec3 paper=vec3(250.,251.,252.)/255.;
  float ink=max(filmSample.a-value,0.);
  float etch=.573*ink+.315*ridge+.121*abs(high-luma)+.168*value*(1.-value);
  vec3 day=paper-vec3(1.,.966,.88)*((etch+veil)*beam)+.017*value*value;
  return clamp(mix(day,night,dark),0.,1.);
}
`,s=`#version 300 es
precision highp float;
uniform sampler2D film;
uniform sampler2D tight;
uniform sampler2D soft;
uniform sampler2D wide;
uniform vec2 eye;
uniform vec4 lamps;
uniform float dark;
uniform float bloom;
in vec2 tex;
out vec4 color;
${i}

${l}

void main(){
  vec2 p=vec2(tex.x,1.-tex.y);
  float mask=clearance(p);
  if(mask<=0.) { color=vec4(0.); return; }

  vec4 filmSample=texture(film,tex);
  vec4 nearLight=texture(tight,tex);
  vec4 middle=texture(soft,tex);
  vec4 farLight=texture(wide,tex);
  vec2 scale=css/max(460.,min(css.x,css.y));
  vec2 aim=vec2(eye.x,-eye.y);
  vec2 a=(p-lamps.xy)*scale-aim*.065;
  vec2 b=(p-lamps.zw)*scale+aim*.05;
  vec2 cursor=(p-.5-aim*.5)*scale;
  float hover=spot(cursor*6.4)*smoothstep(.24,.68,length(eye))*(1.-focus);
  float mainLight=spot(a*5.3);
  float fill=spot(b*4.7);
  float key=.212+.166*spot(a*2.65)+.487*mainLight+.465*fill;
  float illumination=mix(key,1.064,hover);
  if(areas[4].x<0. && areas[4].z==0.)
    illumination+=mix(.168,.42,dark)*(.86+.14*spot((p-.5)*2.));

  vec3 rgb=develop(filmSample,nearLight,middle,farLight,a,b,mainLight,illumination,hover);
  rgb=prismLight(rgb,filmSample,p*css,css,1.-focus,false);
  color=vec4(rgb*mask,mask);
}
`;e.s(["diffusionFragment",0,o,"plateVertex",0,r,"printFragment",0,s,"silverPrint",0,l,"subjectMask",0,i])};

  var factory_253375 = e=>{"use strict";e.s(["gridIndices",0,function(e,t){if(!Number.isInteger(e)||!Number.isInteger(t)||e<=0||t<=0||(e+1)*(t+1)>=65536)throw RangeError("Invalid hero mesh resolution");let a=new Uint16Array(e*t*6),r=0;for(let o=0;o<t;o++)for(let t=0;t<e;t++){let i=o*(e+1)+t,l=i+e+1;a[r++]=i,a[r++]=l,a[r++]=i+1,a[r++]=l,a[r++]=l+1,a[r++]=i+1}return a}])};

  var factory_61241 = e=>{"use strict";e.i(510144);let t=`
float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}
`;e.s(["bottomFadeGLSL",0,t,"createShaderProgram",0,function(e,t,a){let r=e.createProgram();if(!r)return null;for(let[o,i]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,a]]){let t=e.createShader(o);if(!t)return e.deleteProgram(r),null;if(e.shaderSource(t,i),e.compileShader(t),!e.getShaderParameter(t,e.COMPILE_STATUS))return e.deleteShader(t),e.deleteProgram(r),null;e.attachShader(r,t),e.deleteShader(t)}return(e.linkProgram(r),e.getProgramParameter(r,e.LINK_STATUS))?r:(e.deleteProgram(r),null)}])};

  var factory_974639 = t=>{"use strict";t.s(["HERO_STYLE",0,"pixel-foundry"])};

  var factory_686170 = t=>{t.v(e=>Promise.all(["static/chunks/06v4ddj64zr5n.js"].map(e=>t.l(e))).then(()=>e(150054)))};

  var factory_302153 = t=>{t.v(e=>Promise.all(["static/chunks/1f5vl9-ox87dg.js","static/chunks/2ab7xbeye0spv.js"].map(e=>t.l(e))).then(()=>e(360790)))};

  runtime.register(152255, factory_152255);
  runtime.register(150054, factory_150054);
  runtime.register(360790, factory_360790);
  runtime.register(353954, factory_353954);
  runtime.register(31951, factory_353954);
  runtime.register(689767, factory_689767);
  runtime.register(257609, factory_257609);
  runtime.register(55545, factory_55545);
  runtime.register(146289, factory_55545);
  runtime.register(419406, factory_419406);
  runtime.register(844442, factory_844442);
  runtime.register(253375, factory_253375);
  runtime.register(61241, factory_61241);
  runtime.register(974639, factory_974639);
  runtime.register(686170, factory_686170);
  runtime.register(302153, factory_302153);

  var entry = runtime.importNamespace(152255);
  root.Edit0PixelCity = {
    startPixelCity: entry.startPixelCity,
    PixelCityScrollStage: entry.PixelCityScrollStage,
    runtime: runtime,
    __modules: [152255,150054,360790,353954,31951,689767,257609,55545,146289,419406,844442,253375,61241,974639,686170,302153]
  };
})(typeof window !== "undefined" ? window : globalThis);
