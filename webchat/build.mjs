import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('public/dist',{recursive:true});
for (const file of ['index.html','style.css','chat.css']) await copyFile(file,'public/'+file);
await build({entryPoints:['src/chat.js'],bundle:true,format:'esm',outfile:'public/dist/chat.js',minify:true,target:'chrome120'});
await copyFile('node_modules/pdfjs-dist/build/pdf.worker.min.mjs','public/dist/pdf.worker.min.mjs');
