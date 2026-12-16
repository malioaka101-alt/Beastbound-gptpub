'use strict';
// Focused-only development checks. Retain all existing independent tests.
const FS=require('node:fs'),Path=require('node:path'),CP=require('node:child_process');
const root=Path.resolve(__dirname,'..'),tests=Path.join(root,'tests');
const supplied=process.argv.slice(2);
const chosen=supplied.length?supplied:(process.env.FOCUSED_TESTS||'').trim().split(/\s+/).filter(Boolean);
const selected=[...new Set(['smoke.test.js',...chosen])];
for(const name of selected){
 if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]*\.test\.js$/.test(name)||!FS.existsSync(Path.join(tests,name)))
  throw Error('Unknown focused test: '+name);
}
for(const name of selected){
 console.log('FOCUSED '+name);
 const result=CP.spawnSync(process.execPath,[Path.join(tests,name)],{cwd:root,stdio:'inherit',timeout:300000});
 if(result.error||result.status!==0)throw Error('Focused test failed: '+name+' '+(result.error?.message||'exit '+result.status));
}
console.log('FOCUSED PASS: '+selected.length+' explicitly scoped test files; no full-suite claim.');
