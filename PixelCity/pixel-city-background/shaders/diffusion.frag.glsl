#version 300 es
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
