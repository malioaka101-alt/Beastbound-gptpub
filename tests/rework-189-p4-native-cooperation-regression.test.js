'use strict';
// Both distinct ORIGINAL species-native cooperative protection laws must
// coexist. Every enclosed end-to-end test runs its own actual wildlife,
// original voluntary contract owner, tactical check, Energy accounting,
// closure and re-sealed archive tamper rejection. They cannot borrow effects.
const A=require('node:assert/strict'),
 E=require('../engine'),Partner=require('../rules/tactical-partner-native'),
 Mist=require('../rules/tactical-partner-veil'),
 Prism=require('../rules/tactical-partner-prism');
A.equal(E.SPECIES.fenfox.ability.name,'Glimmer Veil');
A.equal(E.SPECIES.fenfox.ability.effect,'mist');
A.equal(E.SPECIES.glasswing.ability.name,'Prism Flicker');
A.equal(E.SPECIES.glasswing.ability.effect,'light');
A.equal(Mist.COST,5);A.equal(Prism.COST,5);
A.notEqual(Mist.ORIGIN,Prism.ORIGIN);
A.equal(Partner.lawForOrigin(Mist.ORIGIN),Mist);
A.equal(Partner.lawForOrigin(Prism.ORIGIN),Prism);
A.equal(Partner.lawForOrigin('candidate-invented-universal-guard'),null);
A.match(Mist.OBSERVED,/mist/i);
A.match(Prism.OBSERVED,/prismatic|light/i);
A.doesNotMatch(Prism.OBSERVED,/mist/i);
// Not merely isolated eligibility: run both authenticated native combat
// events under their separate source-generated disposable v2 trials.
require('./rework-189-p4-native-partner-veil.test.js');
require('./rework-189-p4-native-partner-prism.test.js');
console.log('P4 BOTH species independent original native protection regression PASS: two distinct effects, original five Energy, genuine opposing checks, source replay, consent/refusal, no global bonus');
