'use strict';
// #189 P0: exact nonnegative typed quantities; not a damage conversion or power grant.
module.exports=(function quantityModule(){
"use strict";
const UNITS=Object.freeze({"force":"N","impact-work":"mJ","distance":"mm","elapsed":"us","speed":"mm/s","acceleration":"mm/s2","mass":"g"});
const MAX_DIGITS=80, DECIMAL=/^(0|[1-9][0-9]*)(?![\s\S])/;
function validate(q){
 if(!q||typeof q!=="object"||Array.isArray(q)||Object.keys(q).length!==3||!["kind","unit","value"].every(k=>Object.hasOwn(q,k))||typeof q.kind!=="string"||!Object.hasOwn(UNITS,q.kind)||q.unit!==UNITS[q.kind]||typeof q.value!=="string"||q.value.length>MAX_DIGITS||!DECIMAL.test(q.value))throw Error("Invalid exact typed quantity");
 return BigInt(q.value);
}
function make(kind,value){
 if(typeof value!=="bigint"&&typeof value!=="string")throw Error("Exact decimal string or BigInt required");
 const q={kind,unit:UNITS[kind],value:String(value)};validate(q);return Object.freeze(q);
}
function operands(a,b){const x=validate(a),y=validate(b);if(a.kind!==b.kind||a.unit!==b.unit)throw Error("Incompatible quantity kinds or units");return [x,y]}
function add(a,b){const [x,y]=operands(a,b);return make(a.kind,x+y)}
function subtract(a,b){const [x,y]=operands(a,b);if(y>x)throw Error("Negative quantity result");return make(a.kind,x-y)}
function compare(a,b){const [x,y]=operands(a,b);return x<y?-1:x>y?1:0}
return Object.freeze({UNITS,MAX_DIGITS,validate,make,add,subtract,compare})
})();
