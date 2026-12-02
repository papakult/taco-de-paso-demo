'use strict';
const stations = [
  ['Los Ángeles','KCRW 89.9','https://streams.kcrw.com/kcrw_mp3','https://www.kcrw.com/live-now'],
  ['Los Ángeles','KXLU 88.9','https://kxlu.streamguys1.com/kxlu-hi','https://kxlu.com/'],
  ['Los Ángeles','Classical California KUSC','https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP128.mp3','https://www.kusc.org/'],
  ['Reguetón y música urbana','LOS40 Urban','https://playerservices.streamtheworld.com/api/livestream-redirect/LOS40_URBAN.mp3','https://los40.com/los40_urban/'],
  ['Reguetón y música urbana','MegaStar FM','https://megastar-cope-rrcast.flumotion.com/cope/megastar.mp3','https://www.megastar.fm/']
];
const get = id => document.getElementById(id);
const stationsInput = get('station');
const radio = get('stream');
const play = get('play');
const site = get('station-site');
const radioStatus = get('radio-status');
const speakers = get('monitor');
const speak = get('speak');
const micStatus = get('mic-status');
const microphone = get('microphone');
let micStream;
let micGeneration = 0;
let radioGeneration = 0;
let radioRequested=false;
let resumeRadio=false;

for(const [index,[group,name]] of stations.entries()){
  let options = [...stationsInput.children].find(element => element.label === group);
  if(!options){
    options=document.createElement('optgroup');
    options.label=group;
    stationsInput.append(options);
  }
  options.append(new Option(name,index));
}
const station=()=>stations[Number(stationsInput.value)];
site.href=station()[3];

function stopRadio(message='Radio apagada.'){
  radioRequested=false;
  radioGeneration++;
  radio.pause();
  radio.removeAttribute('src');
  radio.load();
  play.textContent='Reproducir radio';
  play.removeAttribute('data-active');
  radioStatus.textContent=message;
}
async function startRadio(){
  if(micStream||speak.disabled)return;
  const current=++radioGeneration;
  radioRequested=true;
  radio.src=station()[2];
  play.textContent='Pausar radio';
  play.setAttribute('data-active','');
  radioStatus.textContent='Conectando con '+station()[1]+'…';
  try{
    await radio.play();
    if(current===radioGeneration)radioStatus.textContent='Al aire: '+station()[1];
  }catch{
    if(current===radioGeneration)stopRadio('La estación no está disponible. Prueba con otra.');
  }
}
play.addEventListener('click',()=>{if(radioRequested)stopRadio();else startRadio();});
stationsInput.addEventListener('change',()=>{
  site.href=station()[3];
  if(radioRequested)startRadio();
});
radio.addEventListener('error',()=>{
  if(radioRequested&&radio.error)stopRadio('Se interrumpió la transmisión. Prueba otra estación.');
});

async function updateInputs(){
  if(!navigator.mediaDevices)return;
  try{
    const selected=microphone.value;
    const devices=await navigator.mediaDevices.enumerateDevices();
    microphone.replaceChildren(new Option('Micrófono del dispositivo',''));
    let count=0;
    for(const device of devices.filter(device=>device.kind==='audioinput'&&device.deviceId)){
      microphone.append(new Option(device.label||'Micrófono '+(++count),device.deviceId));
    }
    if([...microphone.options].some(option=>option.value===selected))microphone.value=selected;
  }catch{}
}
function stopMic({resume=true,message='Micrófono apagado.'}={}){
  micGeneration++;
  for(const track of micStream?.getTracks()||[])track.stop();
  micStream=null;
  speakers.pause();
  speakers.srcObject=null;
  speak.disabled=false;
  play.disabled=false;
  microphone.disabled=false;
  speak.textContent='Encender micrófono';
  speak.removeAttribute('data-active');
  micStatus.textContent=message;
  if(resume&&resumeRadio)startRadio();
  resumeRadio=false;
}
async function activateMic(){
  if(!navigator.mediaDevices?.getUserMedia){
    micStatus.textContent='Abre esta página por HTTPS en un navegador compatible.';
    return;
  }
  const current=++micGeneration;
  const deviceId=microphone.value;
  speak.disabled=true;
  play.disabled=true;
  microphone.disabled=true;
  micStatus.textContent='Da permiso al micrófono en el navegador.';
  try{
    const stream=await navigator.mediaDevices.getUserMedia({
      audio:{...(deviceId?{deviceId:{exact:deviceId}}:{}),echoCancellation:true,noiseSuppression:true},
      video:false
    });
    if(current!==micGeneration){
      stream.getTracks().forEach(track=>track.stop());
      return;
    }
    micStream=stream;
    resumeRadio=radioRequested;
    if(resumeRadio)stopRadio('Radio en pausa durante el aviso.');
    speakers.srcObject=stream;
    await speakers.play();
    if(current!==micGeneration)return;
    speak.textContent='Apagar micrófono';
    speak.setAttribute('data-active','');
    micStatus.textContent='Micrófono encendido. Apágalo al terminar.';
    for(const track of stream.getTracks())track.addEventListener('ended',()=>stopMic());
    updateInputs();
  }catch{
    if(current===micGeneration)stopMic({message:'No se pudo usar el micrófono. Revisa el permiso y la conexión.'});
  }finally{
    if(current===micGeneration)speak.disabled=false;
  }
}
speak.addEventListener('click',()=>{if(micStream)stopMic();else activateMic();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&(micStream||speak.disabled))stopMic({resume:false});
});
window.addEventListener('pagehide',()=>{stopMic({resume:false});stopRadio();});
updateInputs();
