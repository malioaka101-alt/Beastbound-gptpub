'use strict';
const test=require('node:test'),A=require('node:assert/strict'),W=require('../world/wild-lives');
test('a historical v1 session cannot access the v2 wounded wildlife care adapter',()=>{
 const s={mechanicsVersion:1};
 A.throws(()=>W.offerWoundedWildFood(s,{item:'clean_rations'}),/isolated v2/);
});
test('the GM may not specify whether a wild patient chooses to eat',()=>{
 const s={mechanicsVersion:2};
 A.throws(()=>W.offerWoundedWildFood(s,{
  item:'clean_rations',response:'eaten'}),/One original carried/);
});
test('unknown food or missing encounter does not create a wild recipient',()=>{
 const s={mechanicsVersion:2};
 A.throws(()=>W.offerWoundedWildFood(s,{item:'clean_rations'}),
  /Watching a wild individual requires/);
});
