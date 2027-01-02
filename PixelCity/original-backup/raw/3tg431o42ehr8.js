(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,419406,t=>{"use strict";class e{x=0;y=0;targetX=0;targetY=0;midX=0;midY=0;tailX=0;tailY=0;originX=0;originY=0;age=-1;clock=0;active=!1;strength=0;light=new Float32Array(12);move(t,e){this.active||(this.x=this.midX=this.tailX=t,this.y=this.midY=this.tailY=e,this.age=-1),this.targetX=t,this.targetY=e,this.active=!0}ignite(t,e){this.move(t,e),this.originX=t,this.originY=e,this.age=0}leave(){this.active=!1}reset(){this.leave(),this.strength=0,this.age=-1}step(t){if(!this.active&&!this.strength)return;this.clock+=t,this.age>=0&&(this.age+=t,this.age>1.55&&(this.age=-1));let e=1-Math.exp(-(32*t)),i=1-Math.exp(-(7*t)),a=1-Math.exp(-(3.3*t));this.x+=(this.targetX-this.x)*e,this.y+=(this.targetY-this.y)*e,this.midX+=(this.x-this.midX)*i,this.midY+=(this.y-this.midY)*i,this.tailX+=(this.midX-this.tailX)*a,this.tailY+=(this.midY-this.tailY)*a,this.strength+=(Number(this.active)-this.strength)*(1-Math.exp(-t*(this.active?12:5.8))),!this.active&&this.strength<.002&&this.reset()}sample(t=0){let e=this.light;return e[0]=this.x,e[1]=this.y-t,e[2]=this.strength,e[3]=145,e[4]=this.midX,e[5]=this.midY-t,e[6]=this.tailX,e[7]=this.tailY-t,e[8]=this.originX,e[9]=this.originY-t,e[10]=this.age,e[11]=this.clock,e}}let i=`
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
`;t.s(["PrismHover",0,e,"pigmentFragment",0,s,"pigmentVertex",0,a,"prismGLSL",0,o])},974639,t=>{"use strict";t.s(["HERO_STYLE",0,"pixel-foundry"])},302153,t=>{t.v(e=>Promise.all(["static/chunks/1f5vl9-ox87dg.js","static/chunks/2ab7xbeye0spv.js"].map(e=>t.l(e))).then(()=>e(360790)))},55545,146289,t=>{"use strict";function e(t){let e=t;return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/0x100000000}let i=(t,e=4)=>Math.round(t/e)*e,a=t=>Math.exp(-t*t),s=t=>Math.min(1,Math.max(0,t)),o=2*Math.PI,r={still:0,wind:1,water:2,train:3,cable:4,wing:5,fall:6,float:7,rotor:8,beacon:9,spindrift:10,whale:11,glint:12,foam:13,suspension:14,district:15},l={none:0,summit:1,whale:2,building:3,bridge:4,island:5,coast:6,lighthouse:7,cloud:8,grove:9,cable:10,foothill:11,balloon:12},n={block:0,stone:1,snow:2,skin:3,metal:4,foliage:5,glass:6,lamp:7,water:8};t.s(["ART_HEIGHT",0,960,"INSTANCE_FLOATS",0,18,"Landscape",0,class{width;stacked;instances;used;random;unit;compact;plane;motion;pivot;z;material;constructor(t,i,a,s=16384){this.width=t,this.stacked=a,this.used=0,this.plane=0,this.motion=[0,0,0,0],this.pivot=[0,0,0,0],this.z=0,this.material=n.block,this.instances=new Float32Array(18*Math.max(1,s)),this.random=e(i),this.compact=t<1240,this.unit=Math.min(1.2,t/1480)}get data(){return this.instances.subarray(0,this.used)}moving(t,e=0,i=0,a=0){this.motion=[t,e,i,a]}still(){this.moving(r.still)}rig(t=l.none,e=0,i=0,a=1){this.pivot=[t,e,i,a]}box(t,e,i,a,s,o=0,r=1,l=this.z,n=this.material){if(a<=0||i<=0||r<=0)return;let h=this.used;if(h===this.instances.length){let t=new Float32Array(2*h);t.set(this.instances),this.instances=t}let c=this.instances;c[h]=t,c[h+1]=e,c[h+2]=i,c[h+3]=a,c[h+4]=s,c[h+5]=this.plane,c[h+6]=o,c[h+7]=r,c[h+8]=this.motion[0],c[h+9]=this.motion[1],c[h+10]=this.motion[2],c[h+11]=this.motion[3],c[h+12]=this.pivot[0],c[h+13]=this.pivot[1],c[h+14]=this.pivot[2],c[h+15]=this.pivot[3],c[h+16]=l,c[h+17]=n,this.used+=18}line(t,e,i,a,s,o,r=0){let l=Math.max(1,Math.ceil(Math.max(Math.abs(i-t),Math.abs(a-e))/s));for(let n=0;n<=l;n++)this.box(t+(i-t)*n/l,e+(a-e)*n/l,s+.25,s+.25,o,r)}sun(t,e,i,a=.16){this.plane=.035;let s=i/18;for(let i=-18;i<=18;i++){let o=s*Math.round(Math.sqrt(342.25-i*i));for(let r=-o;r<o-.1*s;r+=s)this.box(t+r,e+s*i,s+.44,s+.5,a*(.93-.009*i))}}cloud(t,e,i,s,o){let n=this.random,h=10*i;this.rig(l.cloud,t,e,i),this.moving(r.wind,o,29*i,6*i);for(let i=-20;i<=20;i++){let o=Math.floor(Math.max(3.8*a((i+11)/6),8.4*a((i+3)/5.3),5.7*a((i-3)/5),3.1*a((i-12)/6))+.93*n());if(o<1)continue;let r=Math.min(4,Math.ceil(.64*o));for(let a=-r;a<=r;a++){let l=a/(r+.45),n=Math.max(1,Math.round(o*Math.sqrt(1-l*l)+.51*Math.sin(5*a+i))),c=Math.floor(.9+.49*Math.sin((i+a)*.65)+.49*l),d=s*(.86+.12*Math.cos(2.8*i+a)+.17*l),p=t+i*h,m=a*h;this.box(p,e-n*h,h+.44,(n+c)*h,d,h+.41,1,m),n>1&&this.box(p,e-n*h,h+.51,.94*h,.72*d,h+.48,1,m+.24)}}for(let i=0;i<12;i++){let i=t+(n()-.5)*47*h,a=(.35+.7*n())*h;this.box(i,e+(n()-.45)*h*4,a,a,.82*s,.5*a,.7)}this.still(),this.rig()}birds(t,e,i,a,s){for(let o=0;o<i;o++){let l=o-Math.floor(i/2),n=a*(.68+.45*this.random()),h=t-Math.abs(l)*a*13+5*this.random()*a,c=e+l*a*8+3*this.random()*a;for(let t=-4;t<=4;t++)this.moving(r.wing,s+1.43*o,t*n,s),this.box(h+t*n,c-n*Math.round(2*Math.sin(.67*Math.abs(t))),n+.25,1.12*n,.356+.12*this.random(),.4*n)}this.still()}pine(t,e,i,a){let s=this.pivot;s[0]||this.rig(l.grove,t,e,i);let o=this.material;this.material=n.foliage;let r=i/22,h=this.random,c=.76+.38*h();this.box(t-.5*r,e-i,r,i,a,.68*r);let d=i<42?4:2;for(let s=1;s<20;s+=d){let o=r*(.48+.217*s)*c*(.68+.42*h()),l=e-i+r*s,n=a*(.76+.24*h());if(this.box(t-o,l,2*o,r*(d+.24),n,1.35*r),i>42&&(this.box(t-o,l,o*(.35+.64*h()),1.8*r,.71*n,.7*r),i>90&&s>4)){let e=(s%4==1?-1:1)*o*.92;this.box(t+e-r,l+r,2*r,r*(1+h()),.9*n,.72*r)}}this.pivot=s,this.material=o}ridge(t,e,a,o,r=10,l=0){let n=this.random,h=0;for(let c=-52;c<this.width+56;c+=o){let d=c/this.width;for(;h<t.length-2&&d>t[h+1][0];)h++;let[p,m]=t[h],[u,f]=t[h+1],v=i(m+(f-m)*s((d-p)/(u-p))+r*(Math.sin(.047*c)+.5*Math.sin(.12*c)+.75*(n()-.5)),.63*o),g=a*(.94+.045*Math.sin(.042*c)+.095*n());this.box(c,v,o+.55,e-v,g,.67*o),l&&.45>n()&&this.pine(c,v+6,(.35+n())*l,1.12*g)}}lake(t,e,i=.15){this.plane=.39,this.box(-100,t,this.width+200,1e3-t,.059);let s=this.random;for(let o=0;o<Math.floor(.78*this.width);o++){let l=s(),n=s()*(this.width+140)-70,h=t+l*(975-t),c=a((n-e)/(62+150*l)),d=1+2.5*l;this.moving(r.water,6.18*o,2+18*l,1+3*l),this.box(n,h,8+s()*(21+52*l),d,c>.48&&.83>s()?-.58*c:i*(.44+s()),.42*d,.28+.68*s())}this.still()}reflection(t,e,i,a){let s=this.random;for(let l=0;l<7;l++){let n=s()*o;this.moving(r.water,n,2+1.21*l,1),this.box(t-6-l*s(),e+l*(3+2*s()),i*(.75+1.5*s()),2+2*s(),a,1,.64-.085*l)}this.still()}waterfall(t,e,i,a){let s=this.random,o=this.material;this.material=n.water;let l=i-e,h=a/10;for(let i=0;i<10;i++){let a=t+h*i;this.box(a,e,h+.6,l,.07+.1*s(),.39*h,.97);for(let t=0;t<7;t++)this.moving(r.fall,e,l,s()),this.box(a,e,h+.4,2+24*s(),t%2?-.58:.26,.3*h,.5+.45*s());this.still()}for(let e=0;e<95;e++){let o=7*s()+2;this.moving(r.spindrift,s(),35*s(),37*s()),this.box(t+a*(2*s()-.5),i,o,o,e%3?-.55:.26,.35*o,.8)}this.still(),this.material=o}},"Material",0,n,"Motion",0,r,"Rig",0,l,"TAU",0,o,"bell",0,a,"clamp",0,s,"randomStream",0,e,"snap",0,i],55545);let h=t=>t.top+.5*t.height;function c(t,e){let i=Math.min(e,t.height);return{rest:.5*Math.abs(e-t.height)+.035*i,span:.73*i}}t.s(["TRAVELLERS",0,640,"dispersion",0,function(t,e,i){let a=i+.5*e-h(t),{rest:s,span:o}=c(t,e);return Math.sign(a)*Math.min(1,Math.max(0,(Math.abs(a)-s)/o))},"takeSamples",0,function(t,i){let a=[[],[]];for(let e=0;e<t.length;e+=18){let s=t[e+2],o=t[e+3],l=t[e]+.5*s,n=t[e+1]+.5*o;l<0||l>i||n<92||n>842||s>86||o>94||t[e+4]<=.105||t[e+7]<.65||t[e+8]===r.train||t[e+8]===r.cable||a[Number(l>.5*i)].push(e)}let s=new Float32Array(11520),o=e(1236);for(let e=0;e<640;e++){let i=e%2,r=a[i].length?a[i]:a[1-i],l=r[Math.floor(o()*r.length)]??0;s.set(t.subarray(l,l+18),18*e)}return s},"transit",0,function(t,e,i){let a=i+.5*e;for(let i of t){let t=h(i.from),s=i.to.overscan?.5*Math.max(0,e-i.to.height):0,o=h(i.to)-s;if(a<=t||a>=o)continue;let r=o-t,l=(a-t)/r,n=l<=.5,d=n?i.from:i.to,{rest:p,span:m}=c(d,e),u=Math.min(p-(n?0:s),.23*r),f=Math.min(.5*r-u,m),v=Math.min(1,(Math.min(a-t,o-a)-u)/f);if(v<=0)break;return{path:i,endpoint:d,progress:l,phase:n?v:-v}}return null}],146289)},686170,t=>{t.v(e=>Promise.all(["static/chunks/06v4ddj64zr5n.js"].map(e=>t.l(e))).then(()=>e(150054)))},152255,t=>{"use strict";var e=t.i(6735),i=t.i(988108),a=t.i(419406),s=t.i(974639),o=t.i(55545),r=t.i(146289);let l="a, button, form, input, textarea, .journey-accordion";class n{scene=null;x=0;y=0;trailX=0;trailY=0;pressure=0;speed=0;illumination=0;target=null;clientX=0;clientY=0;tap=0;move(t,e=!1){let i=t.target,a=i instanceof Element&&!i.closest(l)?i.closest("[data-pixel-scene]")?.dataset.pixelScene:null;a&&"home"!==a?(this.clientX=t.clientX,this.clientY=t.clientY,this.target=a,this.tap=.41*!!e):this.leave()}leave(){this.tap=0,this.target=null}reset(){this.leave(),this.scene=null,this.pressure=this.speed=this.illumination=0}get moving(){return this.speed>.01||!!this.target&&this.illumination<1||this.pressure>.001&&this.pressure<.998}step(t,e,i){if(!this.target&&!this.scene)return;let a=i.find(t=>t.name===this.target),s=this.clientY+e;if(this.tap>0&&(this.tap-=t,this.tap<=0&&this.leave()),a&&(s<a.top||s>=a.top+a.height||a.right>0&&this.clientX>=a.right)&&this.leave(),a&&this.target){let e=o.ART_HEIGHT/a.height,i=this.clientX*e,r=(s-a.top)*e;this.scene!==a.name&&(this.x=this.trailX=i,this.y=this.trailY=r,this.pressure=this.speed=this.illumination=0,this.scene=a.name);let l=1-Math.exp(-(17*t));this.x+=(i-this.x)*l,this.y+=(r-this.y)*l,this.illumination=Math.min(1,this.illumination+t/.9)}let r=1-Math.exp(-(5.8*t));this.trailX+=(this.x-this.trailX)*r,this.trailY+=(this.y-this.trailY)*r;let l=(0,o.clamp)(Math.hypot(this.x-this.trailX,this.y-this.trailY)/178);this.speed+=(l-this.speed)*(1-Math.exp(-(11*t)));let n=Number(null!==this.target);this.pressure+=(n-this.pressure)*(1-Math.exp(-t*(n?8.4:5.4))),!this.target&&this.pressure<.001&&this.reset()}}let h=new WeakMap;function c(e){let i,c=h.get(e);if(c)return c;let d=e.closest(".edit0-pixel-journey");if(!d||!e.isConnected)return;let p=!1;function m(){p||(p=!0,i?.(),h.delete(e))}return(async()=>{let h,[{createScrollCityRenderer:c},{createLandscapeRenderer:u}]=await Promise.all([t.A(686170),t.A(302153)]);if(p)return;let f=e.getContext("webgl2",{alpha:!0,depth:!1,antialias:!1,stencil:!1,premultipliedAlpha:!0});if(!f){d.dataset.scenery="off";return}let v=window.matchMedia("(prefers-reduced-motion: reduce)"),g=window.matchMedia("(forced-colors: active)"),x=window.matchMedia("(pointer: coarse)"),y=null,b=null,w=0,M=0,L=!0,k=!1,A=!1,E=0,S=0,z=0,T=0,q=0,Y=0,X=0,F=0,H=new n,P=new a.PrismHover,R=null,I=(t,e=!1)=>R&&t instanceof Element&&t.closest("[data-hero-root], [data-pixel-scene]")&&!t.closest(l)?(e?P.ignite(R.x,R.y):P.move(R.x,R.y),!0):(P.leave(),!1),_=1,j=1,C=d.querySelector("[data-hero-root]"),G=d.closest("main")?.parentElement?.querySelector(':scope > [data-pixel-scene="home"]')??null,W=()=>!document.hidden&&!g.matches&&!A&&!p,V=()=>{w&&cancelAnimationFrame(w),w=0,y?.dispose(),b?.dispose(),y=null,b=null,e.removeAttribute("data-studio-3d")},O=()=>{A=!0,V(),d.dataset.scenery="off"};function B(t){if(w=0,k=!1,!e.isConnected)return m();if(W())try{(t=>{if(!y||!b)return;if(L){let t,i,a,s;_=Math.max(1,e.clientWidth),j=Math.max(1,e.clientHeight),t=x.matches?83e4:23e5,i=Math.min(devicePixelRatio||1,x.matches?1.35:1.75,Math.sqrt(t/(_*j))),a=Math.max(1,Math.floor(_*i)),s=Math.max(1,Math.floor(j*i)),e.width!==a&&(e.width=a),e.height!==s&&(e.height=s),h=function(t,e,i){let a,s,o=i?.offsetHeight?i:null,r=e<=900,l=[],n=[],h=[],c=window.scrollY,d=Array.from(t.querySelectorAll("[data-hero-root], [data-pixel-scene]"));o&&d.push(o);let p=t.querySelector("#models > div"),m=t=>{let e=t.getBoundingClientRect();return[e.left,e.top+c,e.right,e.bottom+c]};for(let t of d){let i,[c,d,,u]=m(t),f=u-d,v=t.dataset.pixelScene,g=t.querySelector("[data-scenic-copy]"),x=g?m(g):[0,0,0,0],y=t.hasAttribute("data-hero-root"),b="clouds"===v,w=t===o,M=t.querySelector(".journey-accordion"),L=M?m(M):null,k=d,A=u;if(y||w){let a=w?f*(e<640?.82:.46):0;i={top:d,height:f,copy:x,right:0,overscan:a};let s=new Float32Array(20);s[16]=-a/(f+a);let o=y&&t.querySelector(".edit0-hero-title");o&&(s[1]=(m(o)[1]-d)/f),l.push({top:d,height:f,subject:s,overscan:a,hero:y})}else{if(r&&!b&&(k=x[3]-13,L&&(A=L[1]-25)),!r&&L){let t=Math.min(f,.69*e);A=Math.min(u,(k=Math.max(d,x[3]-.237*t))+t)}let t={name:v,top:k,height:Math.max(1,A-k),copy:x,right:!r&&L?L[0]-8:0,cardInset:b?c:0};if(n.push(t),b)continue;i=t}if(s&&a){let o=s.nextElementSibling;s.hasAttribute("data-hero-root")&&(o=p),w&&(o=t.previousElementSibling?.querySelector("nav")??null);let l=o?m(o):null,n=l?Math.min(l[0],e-l[2]):.064*e,c=g?Math.min(n,x[0],e-x[2]):n,u=a.top+a.height,f=w?d:Math.max(d-108,l?l[3]+30:d),v=Math.max(f,x[3]+24),y=!r&&x[0]>=.49*e,b=!r&&x[2]<=.51*e;h.push({from:a,to:i,clearStart:w?u:Math.min(u+88,(l?.[1]??u)-28),leftTurn:y?f:v,rightTurn:!r&&L?L[3]+24:b?f:v,inset:Math.max(10,c-8)})}s=t,a=i}return{cities:l,views:n,passages:h,bottom:m(o??t)[3]}}(d,_,G),L=!1}let i=v.matches,a=M?Math.min(.075,(t-M)/1e3):0;M=t;let o=window.scrollY,l=h.cities[0];if(!l||(f.bindFramebuffer(f.FRAMEBUFFER,null),f.clearColor(0,0,0,0),f.clear(f.COLOR_BUFFER_BIT),o+j<l.top||o>=h.bottom))return;i||(E+=a),S<1&&(S=i?1:Math.min(1,E/1.55));let n=Number(C?.getAttribute("data-hero-focused")==="true"&&o<l.height),c=(t,e,i)=>e+(t-e)*Math.exp(-a*i),p=1-.72*(T=i?n:c(T,n,6));X=i?0:c(X,q*p,6.2),F=i?0:c(F,Y*p,6.2),z=i?0:z*Math.exp(-(5.2*a));let m=document.documentElement.classList.contains("dark"),u=i?0:E;i?P.reset():(H.step(a,o,h.views),P.step(a));let g={width:_,height:j,scroll:o,x:X,y:F,time:u,entrance:S,dark:m,still:i,pulse:z,brush:H,prism:P};for(let t of h.cities){let e=t.top-o;if(e>=j||e+t.height<=0)continue;let a=S+Math.max(0,u-1.55),s=i?0:(0,r.dispersion)(t,j,o);if(!y.draw(_,j,e-t.overscan,t.height+t.overscan,t.subject,X,-F,t.hero?T:0,m,n?0:z,a,t.hero?Math.max(0,s):Math.min(0,s),P.sample(e-t.overscan)))return void O()}if(b.draw(g,h.views,h.passages),"1"!==e.style.opacity){let t=h.views.some(t=>t.cardInset&&t.top<o+j&&t.top+t.height>o)?1:Math.min(1,S/.55);e.style.opacity=String(t*t*(3-2*t))}e.hasAttribute("data-studio-3d")||e.setAttribute("data-studio-3d",s.HERO_STYLE),!i&&W()&&(w=requestAnimationFrame(N))})(t)}catch(t){O()}}function N(t){if(w=0,W()){if(!(k||L||S<1||H.moving||z>.01||Math.abs(X-q*(1-.72*T))>.006||Math.abs(F-Y*(1-.72*T))>.006)&&t-M<33.333333333333336-1){w=requestAnimationFrame(N);return}B(t)}}let D=()=>{W()&&(k=!0,w||(w=requestAnimationFrame(B)))},U=()=>{L=!0,D()},$=()=>{(A=!1,delete d.dataset.scenery,(b=(y=c(f))&&u(f,y.photograph))&&y)?(M=0,U()):O()},K=()=>{H.reset(),R=null,P.reset(),w&&cancelAnimationFrame(w),w=0,M=0,W()&&U()},J=()=>{q=0,Y=0,H.leave(),R=null,P.leave(),D()},Q=new ResizeObserver(U);for(let t of(Q.observe(d),G&&(Q.observe(G),G.previousElementSibling&&Q.observe(G.previousElementSibling)),d.querySelectorAll("[data-hero-root], [data-pixel-scene], [data-scenic-copy], .journey-body, .edit0-hero-content > *")))Q.observe(t);let Z=new MutationObserver(D);Z.observe(document.documentElement,{attributes:!0,attributeFilter:["class"]}),C&&Z.observe(C,{attributes:!0,attributeFilter:["data-hero-focused"]});let tt=new AbortController,te={passive:!0,signal:tt.signal};window.addEventListener("scroll",()=>{R&&I(document.elementFromPoint(R.x,R.y)),D()},te),window.addEventListener("resize",U,te),window.addEventListener("pointermove",t=>{!v.matches&&"touch"!==t.pointerType&&W()&&(q=2*(0,o.clamp)(t.clientX/_)-1,Y=2*(0,o.clamp)(t.clientY/j)-1,H.move(t),R={x:t.clientX,y:t.clientY},I(t.target),D())},te),window.addEventListener("pointerdown",t=>{if("touch"===t.pointerType&&(R=null,P.reset()),v.matches||t.target instanceof Element&&t.target.closest(l))return;let e=!1;"touch"!==t.pointerType&&0===t.button&&W()&&(R={x:t.clientX,y:t.clientY},e=I(t.target,!0)),H.move(t,"touch"===t.pointerType),e||(z=1),D()},te),window.addEventListener("pointercancel",J,te),window.addEventListener("blur",J,te),document.addEventListener("mouseleave",J,te),document.addEventListener("visibilitychange",K,te),g.addEventListener("change",K,te),v.addEventListener("change",K,te),e.addEventListener("webglcontextlost",t=>{t.preventDefault(),O()},{signal:tt.signal}),e.addEventListener("webglcontextrestored",$,te),i=()=>{tt.abort(),Q.disconnect(),Z.disconnect(),V()},$()})().catch(t=>{p||(i?.(),d.dataset.scenery="off")}),h.set(e,m),m}t.s(["PixelCityScrollStage",0,function(){let t=(0,i.useRef)(null);return(0,i.useEffect)(()=>{let e,i=t.current;if(!i)return;let a=!1;return queueMicrotask(()=>{a||(e=c(i))}),()=>{a=!0,e?.()}},[]),(0,e.jsx)("div",{className:"contents","aria-hidden":"true",children:(0,e.jsx)("canvas",{ref:t,suppressHydrationWarning:!0,className:"edit0-pixel-city-fixed block size-full select-none"})})},"startPixelCity",0,c],152255)}]);