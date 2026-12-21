function mountHistory(app,day) {
  const box = app.querySelector('.guest-local'); if(!box)return;
  const words={
    es:['Historia de hoy','¿En qué año se adoptó la Declaración de Independencia?','¿En qué año se firmó la Constitución de EE. UU.?','Respuesta correcta','Intenta otra vez','Ver el documento','Pausar','Continuar'],
    en:['Today in US history','What year was the Declaration of Independence adopted?','What year was the US Constitution signed?','Correct','Try again','Read the document','Pause','Resume'],
    ru:['Вопрос об истории США','В каком году приняли Декларацию независимости США?','В каком году подписали Конституцию США?','Верно','Попробуйте еще раз','Открыть документ','Пауза','Продолжить'],
    zh:['美国历史','《独立宣言》在哪一年通过？','美国宪法是哪一年签署的？','正确','请再试一次','查看原文','暂停','继续'],
    ko:['미국 역사','미국 독립 선언문은 몇 년도에 채택되었나요?','미국 헌법은 몇 년도에 서명되었나요?','정답입니다','다시 시도하세요','원문 보기','일시 정지','계속']
  }[guestLanguage.code]||[];
  if(!words.length)return;
  const [year,month,date]=(day?day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6):dailySpecial.dayKey()).split('-').map(Number);
  const i=Math.floor(Date.UTC(year,month-1,date)/86400000)%2;
  const answers=[1776,1787];const card=document.createElement('div');card.className='history-card';
  card.innerHTML=`<div class="history-strip"><span>${words[i+1]}</span></div><button type="button" data-motion>${words[6]}</button><details><summary>${words[0]}</summary><p class="daily-question">${words[i+1]}</p>${[1776,1787,1812].map(y=>`<button type="button" data-year="${y}">${y}</button>`).join('')}<p role="status"></p><a href="https://www.archives.gov/founding-docs/${i?'constitution':'declaration'}" target="_blank" rel="noopener">${words[5]}</a></details>`;
  box.append(card);card.onclick=e=>{if(e.target.hasAttribute('data-year'))card.querySelector('[role=status]').textContent=Number(e.target.dataset.year)===answers[i]?words[3]:words[4];
  if(e.target.hasAttribute('data-motion')){const pause=card.classList.toggle('paused');e.target.textContent=words[pause?7:6]}};
}
