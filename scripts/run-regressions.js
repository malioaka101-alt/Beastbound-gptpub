'use strict';
// Local fallback uses the same authoritative discovered inventory as CI,
// not the removed historical shell-array workflow. Explicit --all retains
// access to complete inventory, including separately deferred assessments.
const path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),args=process.argv.slice(2);
if(args.some(x=>x!=='--all')||args.length>1)throw Error('Use node scripts/run-regressions.js [--all]');
const result=spawnSync(process.execPath,['scripts/run-regression-batches.js','--shards=1','--shard=0',...args],{cwd:root,stdio:'inherit'});
if(result.error)throw result.error;
if(result.status!==0)process.exit(result.status||1);
