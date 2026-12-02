// Simple day-step model. Optional save fields keep older v1 saves readable.
const environmentState={temperatureF:72,lightHours:8,lastLightHours:null};
function effectiveLightHours(){return equipment.light.installed&&equipment.light.on&&equipment.light.brightness>0?environmentState.lightHours:0;}
function advanceEnvironmentDay(){
 const target=equipment.heater.installed&&equipment.heater.on?Math.max(72,equipment.heater.targetF):72;
 environmentState.temperatureF += (target-environmentState.temperatureF)*0.5;
 environmentState.temperatureF=Math.round(environmentState.temperatureF*100)/100;
 environmentState.lastLightHours=effectiveLightHours();
}
function renderEnvironment(){
 const e=environmentState;
 document.getElementById('light-hours-value').textContent=e.lightHours+' hours/day';
 const profiles=[...new Set(aquariumFish.map(f=>f.species))].map(name=>fishProfiles.find(p=>p.name===name));
 const problems=profiles.filter(p=>e.temperatureF<p.temp[0]||e.temperatureF>p.temp[1]);
 document.getElementById('temperature-summary').textContent=!cycleState.filled?'Add water to begin.':e.temperatureF.toFixed(1)+'°F — '+(!profiles.length?'no animals to check yet.':problems.length?'check the species notes below.':'Comfortable within these species’ temperature guides.');
 const list=document.getElementById('temperature-species');list.replaceChildren();
 profiles.forEach(p=>{const li=document.createElement('li');li.textContent=p.name+': '+(e.temperatureF<p.temp[0]?'too cold':e.temperatureF>p.temp[1]?'too warm':'comfortable')+' (guide: '+p.temp.join('–')+'°F).';list.append(li);});
 const hours=effectiveLightHours();
 let advice=hours===0?'No tank-light exposure scheduled.':hours>8?'Longer than our starting schedule; watch for algae.':hours<6?'Short schedule; live plants may need more light.':'Within our 6–8 hour starting schedule.';
 if(!aquariumPlants.length)advice+=' No live plants are currently in this tank.';
 document.getElementById('light-summary').textContent=hours+' hours light / '+(24-hours)+' hours dark next game day. '+advice;
 document.getElementById('environment-details').textContent='Room: 72°F. Heater: '+(equipment.heater.installed&&equipment.heater.on?equipment.heater.targetF+'°F target':'off / absent')+'. '+(e.lastLightHours===null?'No daily light exposure recorded yet.':'Last completed game day: '+e.lastLightHours+' hours of tank light and '+(24-e.lastLightHours)+' hours dark.')+' Light color is cosmetic in this model; brightness affects the preview, and zero brightness counts as off.';
}
document.getElementById('light-hours').addEventListener('input',event=>{
 const hours=Number(event.target.value);if(!Number.isInteger(hours)||hours<0||hours>24)return;
 environmentState.lightHours=hours;renderEnvironment();
});
document.addEventListener('change',()=>{if(typeof cycleState!=='undefined')renderEnvironment();});
document.addEventListener('input',event=>{if(['heater-target','light-brightness'].includes(event.target.id))renderEnvironment();});
