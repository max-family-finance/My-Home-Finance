import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,browserSessionPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {getFirestore,doc,onSnapshot,runTransaction,getDocFromServer} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
const q=s=>document.querySelector(s), status=s=>q('#status').textContent=s;
let stop, ref, auth, epoch=0;
function hide(){q('main').hidden=true;q('#auth').hidden=false; if(q('#editor').open)q('#editor').close();window.receiveCloud('{"items":[],"payments":{}}',0);}
if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(rs=>Promise.all(rs.filter(r=>r.scope===new URL('./',location.href).href).map(r=>r.unregister())));}
try{
if(firebaseConfig.apiKey==='REPLACE_ME')throw Error('ยังไม่ได้ตั้งค่า Firebase');
const app=initializeApp(firebaseConfig);auth=getAuth(app);await setPersistence(auth,browserSessionPersistence);const fs=getFirestore(app);ref=doc(fs,'families','home');
window.cloud={commit:async(data,expected)=>{if(!auth.currentUser)throw Error('กรุณาเข้าสู่ระบบ');if(new TextEncoder().encode(data).length>800000)throw Error('ข้อมูลใหญ่เกินขนาดที่รองรับ');await runTransaction(fs,async tx=>{const snap=await tx.get(ref);const rev=snap.exists()?snap.data().revision:0;if(rev!==expected)throw Error('อีกเครื่องแก้ไขข้อมูลแล้ว');tx.set(ref,{payload:data,revision:rev+1});});},refresh:async()=>{const e=epoch;try{const s=await getDocFromServer(ref);if(e===epoch&&auth.currentUser)apply(s)}catch(err){if(e===epoch){hide();status('เชื่อมต่อไม่ได้ กรุณาเข้าสู่ระบบใหม่');}}}};
function apply(s){const d=s.exists()?s.data():{payload:'{"items":[],"payments":{}}',revision:0};window.receiveCloud(d.payload,d.revision);q('#auth').hidden=true;q('main').hidden=false;q('#who').textContent=auth.currentUser.email;}
onAuthStateChanged(auth,user=>{epoch++;const e=epoch;stop?.();hide();if(!user){status('เข้าสู่ระบบด้วยบัญชีครอบครัว');return;}status('กำลังตรวจสอบสิทธิ์');stop=onSnapshot(ref,{includeMetadataChanges:true},s=>{if(e!==epoch||s.metadata.fromCache||s.metadata.hasPendingWrites)return;apply(s)},err=>{if(e!==epoch)return;hide();status('ไม่มีสิทธิ์หรือเชื่อมต่อไม่ได้');signOut(auth);});});
q('#login').onsubmit=async e=>{e.preventDefault();try{await signInWithEmailAndPassword(auth,q('#email').value,q('#password').value);q('#password').value='';}catch(err){status('เข้าสู่ระบบไม่สำเร็จ ตรวจสอบอีเมลและรหัสผ่าน')}};
q('#reset').onclick=async()=>{try{await sendPasswordResetEmail(auth,q('#email').value);status('หากบัญชีมีอยู่ ระบบจะส่งอีเมลรีเซ็ตรหัสผ่าน')}catch(e){status('กรุณาตรวจสอบอีเมล')}};
q('#logout').onclick=()=>signOut(auth);
}catch(e){status(e.message);}
