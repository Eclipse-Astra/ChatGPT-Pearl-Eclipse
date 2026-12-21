'use strict';
const layer=require('./light.js');
module.exports=(css,png,mode=2)=>{
 if(!png.startsWith('iVBOR')) throw Error('PNG_REQUIRED');
 return css+'\n'+layer(mode,'url("data:image/png;base64,'+png+'")');
};
