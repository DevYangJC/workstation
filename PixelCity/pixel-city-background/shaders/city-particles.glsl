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
