'use strict';
// Test-only prospective admission. A registered version uses the original
// module without a source replacement. Strict registration acceptance forbids
// all temporary admission. Never import this helper from runtime code.
const A=require('node:assert/strict'),Fs=require('node:fs'),Module=require('node:module');
function admitForAssessment(version){
 A.ok(Number.isInteger(version)&&version>=9&&version<=18,'Original staged IX–XVIII only');
 const path=require.resolve('../../rules/congenital-origins');
 A.equal(require.cache[path],undefined,'Admission must precede original owner loading in a fresh native process');
 const src=Fs.readFileSync(path,'utf8'),marker=/const CATALOGUE_VERSIONS=Object\.freeze\(\[([0-9,]+)\]\);/g,matches=[...src.matchAll(marker)];
 A.equal(matches.length,1,'One original finite registry');
 const registered=matches[0][1].split(',').map(Number),last=registered.at(-1);
 A.ok(last>=8&&last<=18);
 A.deepEqual(registered,Array.from({length:last},(_,i)=>i+1),'Original catalogue is contiguous');
 if(registered.includes(version)){
  const O=require(path);
  A.deepEqual(O.CATALOGUE_VERSIONS,registered);
  A.equal(O.supportsCatalogue(version),true);
  return O;
 }
 A.notEqual(process.env.BEASTBOUND_REQUIRE_REGISTERED_CONSTITUTIONS,'1','Strict acceptance requires actual registration');
 const mod=new Module(path,module);mod.filename=path;mod.paths=Module._nodeModulePaths(require('node:path').dirname(path));
 require.cache[path]=mod;
 try{
  mod._compile(src.replace(matches[0][0],'const CATALOGUE_VERSIONS=Object.freeze(['+Array.from({length:version},(_,i)=>i+1).join(',')+']);'),path);
  mod.loaded=true;
  A.equal(mod.exports.supportsCatalogue(version),true);
  return mod.exports;
 }catch(e){delete require.cache[path];throw e;}
}
module.exports={admitForAssessment};
