import {cpSync,mkdirSync,rmSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true}); mkdirSync('dist');
for(const p of ['index.html','style.css','src']) cpSync(p,'dist/'+p,{recursive:true});
console.log('Built static game in dist/');
