'use strict';
const copy = {
 "Volver al panel": [
  "Back to dashboard",
  "Назад в кабинет"
 ],
 "El Jefe Tacos · Personal": [
  "El Jefe Tacos · Staff",
  "El Jefe Tacos · Для персонала"
 ],
 "Radio y micrófono": [
  "Radio and microphone",
  "Радио и микрофон"
 ],
 "Radio": [
  "Radio",
  "Радио"
 ],
 "Estación": [
  "Station",
  "Станция"
 ],
 "Estación anterior": [
  "Previous station",
  "Предыдущая станция"
 ],
 "Estación siguiente": [
  "Next station",
  "Следующая станция"
 ],
 "Reproducir radio": [
  "Play radio",
  "Включить радио"
 ],
 "Pausar radio": [
  "Pause radio",
  "Пауза радио"
 ],
 "Radio apagada.": [
  "Radio off.",
  "Радио выключено."
 ],
 "Sitio de la estación": [
  "Station website",
  "Сайт радиостанции"
 ],
 "Micrófono para avisos": [
  "Announcement microphone",
  "Микрофон для объявлений"
 ],
 "Conecta tu bocina o interfaz de audio y elígela como salida en los ajustes del dispositivo. Baja el volumen antes de encender el micrófono. Usa audífonos si se escucha un pitido.": [
  "Connect your speaker or audio interface and choose it as your device’s output. Turn down the volume before starting the microphone. Use headphones if you hear feedback.",
  "Подключите колонку или аудиоинтерфейс и выберите его как выход в настройках устройства. Убавьте громкость перед включением микрофона. Если появится свист, используйте наушники."
 ],
 "Entrada de audio": [
  "Audio input",
  "Источник звука"
 ],
 "Micrófono del dispositivo": [
  "Device microphone",
  "Микрофон устройства"
 ],
 "Micrófono {number}": [
  "Microphone {number}",
  "Микрофон {number}"
 ],
 "Encender micrófono": [
  "Turn on microphone",
  "Включить микрофон"
 ],
 "Apagar micrófono": [
  "Turn off microphone",
  "Выключить микрофон"
 ],
 "El audio sale por tu equipo. No se graba.": [
  "Audio plays through your device. It is not recorded.",
  "Звук идет через ваше устройство. Запись не ведется."
 ],
 "Los Ángeles": [
  "Los Angeles",
  "Лос-Анджелес"
 ],
 "Reguetón": [
  "Reggaeton",
  "Реггетон"
 ],
 "Conectando con {station}…": [
  "Connecting to {station}…",
  "Подключаемся к {station}…"
 ],
 "Al aire: {station}": [
  "On air: {station}",
  "В эфире: {station}"
 ],
 "La estación no está disponible. Prueba con otra.": [
  "Station unavailable. Try another one.",
  "Станция недоступна. Попробуйте другую."
 ],
 "Se interrumpió la transmisión. Prueba otra estación.": [
  "Stream interrupted. Try another station.",
  "Трансляция прервалась. Попробуйте другую станцию."
 ],
 "Micrófono apagado.": [
  "Microphone off.",
  "Микрофон выключен."
 ],
 "Abre esta página por HTTPS en un navegador compatible.": [
  "Open this page over HTTPS in a supported browser.",
  "Откройте страницу по HTTPS в поддерживаемом браузере."
 ],
 "Da permiso al micrófono en el navegador.": [
  "Allow microphone access in your browser.",
  "Разрешите доступ к микрофону в браузере."
 ],
 "Radio en pausa durante el aviso.": [
  "Radio paused for the announcement.",
  "Радио на паузе во время объявления."
 ],
 "Micrófono encendido. Apágalo al terminar.": [
  "Microphone on. Turn it off when done.",
  "Микрофон включен. Выключите его после объявления."
 ],
 "No se pudo usar el micrófono. Revisa el permiso y la conexión.": [
  "Could not use the microphone. Check the connection and permission.",
  "Микрофон не включился. Проверьте подключение и разрешение в браузере."
 ]
};
let savedLanguage;
try { savedLanguage=localStorage.getItem('fts3:'+ 'taco-owner-language'); } catch {}
const urlLanguage=new URLSearchParams(location.search).get('lang');
const language=['es','en','ru'].includes(urlLanguage)?urlLanguage:savedLanguage;
const index=language==='en'?0:language==='ru'?1:-1;
function translate(value, params={}) {
  return (copy[value]?.[index]??value).replace(/\{(\w+)\}/g,(token,key)=>Object.hasOwn(params,key)?params[key]:token);
}
document.documentElement.lang=index===-1?'es-US':language;
document.title=translate('Radio y micrófono')+' | El Jefe Tacos';
for(const node of document.querySelectorAll('[data-copy]'))node.textContent=translate(node.dataset.copy);
const back=document.querySelector('.back');
if(['es','en','ru'].includes(language))back.href='./?lang='+language;
const stations = [
  ['Los Ángeles','KCRW 89.9','https://streams.kcrw.com/kcrw_mp3','https://www.kcrw.com/live-now'],
  ['Los Ángeles','KXLU 88.9','https://kxlu.streamguys1.com/kxlu-hi','https://kxlu.com/'],
  ['Los Ángeles','Classical California KUSC','https://playerservices.streamtheworld.com/api/livestream-redirect/KUSCMP128.mp3','https://www.kusc.org/'],
  ['Reguetón','Latina Reggaeton','https://latinareggaeton.ice.infomaniak.ch/latinareggaeton.mp3','https://www.latina.fr/sesion-reggaeton'],
  ['Reguetón','Clásicos Reggaeton 24/7','https://stream.zeno.fm/2g1qkn4cbpeuv','https://zeno.fm/radio/clasicos-reggaeton-24-7/']
];
const get = id => document.getElementById(id);
const stationsInput = get('station');
const radio = get('stream');
const previous = get('prev'), next = get('next');
previous.setAttribute('aria-label',translate('Estación anterior'));
next.setAttribute('aria-label',translate('Estación siguiente'));
const play = get('play');
const site = get('station-site');
const radioStatus = get('radio-status');
const speakers = get('monitor');
const speak = get('speak');
const micStatus = get('mic-status');
const microphone = get('microphone');
get('microphone').options[0].textContent=translate('Micrófono del dispositivo');
let micStream;
let micGeneration = 0;
let radioGeneration = 0;
let radioRequested=false;
let resumeRadio=false;

for(const [index,[group,name]] of stations.entries()){
  let options = [...stationsInput.children].find(element => element.label === translate(group));
  if(!options){
    options=document.createElement('optgroup');
    options.label=translate(group);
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
  play.textContent=translate('Reproducir radio');
  play.removeAttribute('data-active');
  radioStatus.textContent=translate(message);
}
async function startRadio(){
  if(micStream||speak.disabled)return;
  const current=++radioGeneration;
  radioRequested=true;
  radio.src=station()[2];
  play.textContent=translate('Pausar radio');
  play.setAttribute('data-active','');
  radioStatus.textContent=translate('Conectando con {station}…',{station:station()[1]});
  try{
    await radio.play();
    if(current===radioGeneration)radioStatus.textContent=translate('Al aire: {station}',{station:station()[1]});
  }catch{
    if(current===radioGeneration)stopRadio('La estación no está disponible. Prueba con otra.');
  }
}
play.addEventListener('click',()=>{if(radioRequested)stopRadio();else startRadio();});
function changeStation(){
  site.href=station()[3];
  if(radioRequested)startRadio();
}
stationsInput.addEventListener('change',changeStation);
for(const [control,step] of [[previous,-1],[next,1]])control.addEventListener('click',()=>{
  stationsInput.selectedIndex=(stationsInput.selectedIndex+step+stations.length)%stations.length;
  changeStation();
});
radio.addEventListener('error',()=>{
  if(radioRequested&&radio.error)stopRadio('Se interrumpió la transmisión. Prueba otra estación.');
});

async function updateInputs(){
  if(!navigator.mediaDevices)return;
  try{
    const selected=microphone.value;
    const devices=await navigator.mediaDevices.enumerateDevices();
    microphone.replaceChildren(new Option(translate('Micrófono del dispositivo'),''));
    let count=0;
    for(const device of devices.filter(device=>device.kind==='audioinput'&&device.deviceId)){
      microphone.append(new Option(device.label||translate('Micrófono {number}',{number:++count}),device.deviceId));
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
  previous.disabled=false; next.disabled=false; stationsInput.disabled=false;
  microphone.disabled=false;
  speak.textContent=translate('Encender micrófono');
  speak.removeAttribute('data-active');
  micStatus.textContent=translate(message);
  if(resume&&resumeRadio)startRadio();
  resumeRadio=false;
}
async function activateMic(){
  if(!navigator.mediaDevices?.getUserMedia){
    micStatus.textContent=translate('Abre esta página por HTTPS en un navegador compatible.');
    return;
  }
  const current=++micGeneration;
  const deviceId=microphone.value;
  speak.disabled=true;
  play.disabled=true;
  previous.disabled=true; next.disabled=true; stationsInput.disabled=true;
  microphone.disabled=true;
  micStatus.textContent=translate('Da permiso al micrófono en el navegador.');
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
    speak.textContent=translate('Apagar micrófono');
    speak.setAttribute('data-active','');
    micStatus.textContent=translate('Micrófono encendido. Apágalo al terminar.');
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
