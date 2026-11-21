'use strict';
// #189 test-only opt-in. Fresh synthetic kernel state; never reads a campaign,
// accepts a save path or enables version 2 in any production dispatcher.
// Candidate owner-local functions may be exercised on this in-memory state.
// No alternate turn engine, no real migration, no fixture serializer for live use.
const E=require('../../engine');
function newIsolatedV2(seed){
 if(!Number.isSafeInteger(seed)||seed<1||seed>0xffffffff)throw Error('A fixed positive fixture seed is required');
 const state=E.newGame({seed,name:'Isolated Rework Fixture',path:'undecided'});
 // Use the real v1 kernel initialization first, then mark the disposable copy.
 // Legacy import/export/dispatch deliberately reject the candidate.
 state.mechanicsVersion=2;
 return state;
}
module.exports={newIsolatedV2};
