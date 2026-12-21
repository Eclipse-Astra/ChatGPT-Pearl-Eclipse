'use strict';
// Keep the large PNG outside CSS custom properties.
function layer(mode,source,selector='html body [data-app-shell-frame]:is([data-app-shell-frame],#eclipse-wall)'){
 const presets={
  1:['#00000000','#00000000','#00000000','#00000000'],
  2:['#14153236','#16163309','#6255c832','#0c0b20'],
  3:['#16163221','#16163300','#7867de48','#131130']
 };
 const [edge,mid,light,fill]=presets[mode]||presets[2];
 return selector+'{--eclipse-wall:applied!important;background-color:#111429!important;background-image:linear-gradient(176deg,#fffdff 0%,#dfd8fa 43%,#f1eeff 93%,#c5bbea 100%),linear-gradient(90deg,'+edge+' 8%,'+mid+' 39%,transparent 56%),radial-gradient(ellipse 49% 78% at 68% 48%,'+light+',transparent 92%),linear-gradient('+fill+','+fill+'),'+source+'!important;background-blend-mode:normal,normal,screen,screen,normal!important;background-size:100% var(--pearl-bar,36px),100% 100%,100% 100%,100% 100%,auto 100%!important;background-position:center top,center,center,center,right bottom!important;background-repeat:no-repeat!important}';
}
if(typeof module!=='undefined')module.exports=layer;
