const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'geometria.js'),'utf8');
const model=new Function(source+'\nreturn controllerModel();')();
test('rejeita peça e passo inválidos',()=>{
  assert.throws(()=>model.mesh('invalid',1000),RangeError);
  for(const step of [0,-1,NaN,Infinity])assert.throws(()=>model.mesh('top',step),RangeError);
});
test('visualizador mantém a mesma validação',()=>{
  const html=fs.readFileSync(path.join(__dirname,'visualizador.html'),'utf8');
  assert.ok(html.includes(source.trim()));
});
