(function(){
  let current = localStorage.getItem('ourvoice_lang') || 'en';
  function applyLang(lang){
    document.querySelectorAll('[data-en]').forEach(el=>{
      const txt = el.getAttribute('data-'+lang);
      if(txt) el.textContent = txt;
    });
    localStorage.setItem('ourvoice_lang', lang);
    window.dispatchEvent(new StorageEvent('storage',{key:'ourvoice_lang',newValue:lang}));
  }

  window.toggleLang = function(){
    current = (current==='en')?'hi':'en';
    applyLang(current);
    const btn=document.getElementById('langBtn');
    btn.textContent=(current==='en')?'हिंदी / EN':'EN / हिंदी';
  };

  document.addEventListener('DOMContentLoaded',()=>{
    const btn=document.getElementById('langBtn');
    btn.addEventListener('click',toggleLang);
    btn.textContent=(current==='en')?'हिंदी / EN':'EN / हिंदी';
    applyLang(current);
  });
})();
