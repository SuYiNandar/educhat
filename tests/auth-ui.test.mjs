import{test}from'node:test'
import assert from'node:assert/strict'
import{readFileSync,existsSync}from'node:fs'
import{createRequire}from'node:module'
import vm from'node:vm'
import ts from'typescript'
import React from'react'
import{renderToStaticMarkup}from'react-dom/server'
const require=createRequire(import.meta.url),cache=new Map()
function load(file){if(cache.has(file))return cache.get(file);const exports={};cache.set(file,exports);vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{exports,require:name=>{if(name.startsWith('@/')){const path='src/'+name.slice(2);return load([path+'.tsx',path+'.ts'].find(existsSync))}return require(name)}});return exports}
const {authFieldErrors}=load('src/lib/ui/auth-form.ts'),{mapSupabaseAuthError}=load('src/lib/authErrors.ts')
test('login required fields are associated errors without imposing registration password length',()=>{assert.equal(authFieldErrors({email:'',password:''}).email,'Enter your email.');assert.equal(authFieldErrors({email:'a@example.com',password:'x'}).password,'')})
test('email validity follows browser typeMismatch rather than a new domain policy',()=>{assert.equal(authFieldErrors({email:'invalid',password:'x',emailTypeMismatch:true}).email,'Enter a valid email address.');assert.equal(authFieldErrors({email:'x@y',password:'x'}).email,'')})
test('student registration retains the existing six-character form minimum and multilingual full names',()=>{assert.notEqual(authFieldErrors({registration:true,fullName:'  ',email:'a@b',password:'12345'}).fullName,'');for(const name of['English','ภาษาไทย','မြန်မာစာ']){const r=authFieldErrors({registration:true,fullName:name,email:'a@b',password:'123456'});assert.equal(r.fullName,'');assert.equal(r.password,'')}})
test('provider and account errors stay generic while historical email quota remains a rate-limit message',()=>{assert.equal(mapSupabaseAuthError('User already registered'),'Unable to complete authentication. Please try again.');assert.equal(mapSupabaseAuthError('private provider diagnostics'),'Unable to complete authentication. Please try again.');assert.equal(mapSupabaseAuthError('email rate limit exceeded'),'Too many attempts. Please wait and try again.');assert.equal(mapSupabaseAuthError('Invalid login credentials'),'Email or password is incorrect.')})
test('password control defaults to masked input with named explicit toggle, correct autocomplete and pending lock',()=>{const Field=load('src/components/auth/PasswordField.tsx').default;for(const registration of[false,true]){const html=renderToStaticMarkup(React.createElement(Field,{value:'',onChange(){},registration,disabled:true}));assert.match(html,/type="password"/);assert.match(html,/aria-label="Show password"/);assert.match(html,/aria-controls="password"/);assert.match(html,new RegExp('autoComplete="'+(registration?'new-password':'current-password')+'"'));assert.match(html,/disabled=""/);if(registration)assert.match(html,/minLength="6"/);else assert.doesNotMatch(html,/minLength=/)}})
