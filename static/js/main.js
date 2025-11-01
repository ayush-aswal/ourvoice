document.addEventListener("DOMContentLoaded", () => {
  const districtSelect = document.getElementById("districtSelect");
  const viewBtn = document.getElementById("viewDistrictBtn");
  const detectBtn = document.getElementById("detectBtn");
  const voiceBtn = document.getElementById("voiceBtn");
  const tableContainer = document.getElementById("tableContainer");
  const canvas = document.getElementById("districtChart");
  const ctx = canvas ? canvas.getContext("2d") : null;
  let chart = null, currentLang = localStorage.getItem("ourvoice_lang") || "en", currentData = [];

  const fmt = n => (n === null || n === undefined) ? "0" : Number(n).toLocaleString('en-IN');

  const labelsText = {
    en:{month:"Month/Year",workers:"Workers",persondays:"Persondays",households:"Households",wages:"Wages (lakh)",
        tip1:"Month and Year of record",tip2:"Total active workers",tip3:"Total person-days",tip4:"Households worked",tip5:"Total wages in lakh"},
    hi:{month:"माह/वर्ष",workers:"कार्यकर्ता",persondays:"कार्य-दिवस",households:"परिवार",wages:"मजदूरी (लाख)",
        tip1:"रिकॉर्ड का महीना और वर्ष",tip2:"सक्रिय श्रमिकों की संख्या",tip3:"कुल कार्य दिवस",tip4:"काम करने वाले परिवार",tip5:"कुल मजदूरी (लाख में)"}
  };

  const tableHeaders = ()=>{
    const l=labelsText[currentLang];
    return `<tr>
      <th>${l.month}<span class="tooltip">${l.tip1}</span></th>
      <th>${l.workers}<span class="tooltip">${l.tip2}</span></th>
      <th>${l.persondays}<span class="tooltip">${l.tip3}</span></th>
      <th>${l.households}<span class="tooltip">${l.tip4}</span></th>
      <th>${l.wages}<span class="tooltip">${l.tip5}</span></th>
    </tr>`;
  };

  fetch('/api/districts')
    .then(r=>r.json())
    .then(d=>{districtSelect.innerHTML='<option value="">--Select--</option>'+d.map(x=>`<option value="${x}">${x}</option>`).join('');});

  viewBtn.addEventListener('click',()=>{
    const d=districtSelect.value;
    if(!d) return alert(currentLang==='en'?'Please select a district':'कृपया एक जिला चुनें');
    fetch(`/api/district/${encodeURIComponent(d)}`).then(r=>r.json()).then(timeseries=>{
      currentData=timeseries;
      if(!timeseries||timeseries.length===0){tableContainer.innerHTML=currentLang==='en'?"<p>No data.</p>":"<p>डेटा उपलब्ध नहीं है।</p>";if(chart)chart.destroy();return;}
      const l=labelsText[currentLang];
      let html=`<table><thead>${tableHeaders()}</thead><tbody>`;
      const labels=[],dataVals=[];
      timeseries.forEach(r=>{
        html+=`<tr><td>${r.year_month}</td><td>${fmt(r.workers)}</td><td>${fmt(r.persondays)}</td><td>${fmt(r.households)}</td><td>${fmt(r.wages_lakhs)}</td></tr>`;
        labels.push(r.year_month);dataVals.push(r.workers);
      });
      html+="</tbody></table>";
      tableContainer.innerHTML=html;

      if(chart)chart.destroy();
      chart=new Chart(ctx,{
        type:'bar',
        data:{labels,datasets:[{label:l.workers,data:dataVals,backgroundColor:'rgba(249,178,51,0.7)'}]},
        options:{
          scales:{x:{ticks:{color:"#fff"}},y:{ticks:{color:"#fff"}}},
          plugins:{legend:{labels:{color:"#fff"}}}
        }
      });
    });
  });

  detectBtn.addEventListener('click',()=>{if(window.detectAndSetDistrict)window.detectAndSetDistrict(districtSelect);});

  // 🎙 Voice Read Feature
  voiceBtn.addEventListener('click',()=>{
    if(!currentData.length)return alert(currentLang==='en'?'Load district data first':'पहले जिला डेटा लोड करें');
    const synth=window.speechSynthesis;
    let text='';
    if(currentLang==='en'){
      text=`District ${districtSelect.value}. Total records ${currentData.length}. Workers and wages as follows: `;
      currentData.slice(0,5).forEach(r=>text+=`${r.year_month}, workers ${r.workers}, wages ${r.wages_lakhs} lakh. `);
    }else{
      text=`जिला ${districtSelect.value}. कुल ${currentData.length} रिकॉर्ड हैं। श्रमिक और मजदूरी इस प्रकार हैं: `;
      currentData.slice(0,5).forEach(r=>text+=`${r.year_month}, कार्यकर्ता ${r.workers}, मजदूरी ${r.wages_lakhs} लाख। `);
    }
    synth.cancel();synth.speak(new SpeechSynthesisUtterance(text));
  });

  // language switch
  window.addEventListener('storage',e=>{
    if(e.key==='ourvoice_lang'){currentLang=e.newValue||'en';if(currentData.length)viewBtn.click();}
  });
});
   
