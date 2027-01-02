uniform vec4 areas[5];
uniform vec2 css;
uniform float focus;

float bottomFade(float fromBottom) {
  return smoothstep(.003, .139, fromBottom);
}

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

