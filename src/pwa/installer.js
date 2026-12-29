/* ============ INSTALLATION SUR TÉLÉPHONE ============ (version en ligne seulement) */
(function(){
  const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let invite=null,cache=false;try{cache=localStorage.getItem('nimzo_install')==='non';}catch(e){}
  if('serviceWorker'in navigator&&(location.protocol==='https:'||/[?&]sw=1/.test(location.search)))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  if(app&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  window.carteInstall=function(){
    if(app||cache||!(invite||ios))return '';
    return '<section class="card" id="cinstall" style="margin-bottom:14px"><h2>📱 Sur ton écran d’accueil</h2><p class="hsub">'+(invite?'Installe l’école comme une appli : une icône, le plein écran, et ça marche sans connexion.':'Dans Safari : touche <b>Partager</b>, puis <b>Sur l’écran d’accueil</b>. Fais-le avant de commencer : sur iPhone, l’appli garde sa propre progression.')+'</p><div class="endbtns">'+(invite?'<button class="primary" onclick="installer()">Installer</button>':'')+'<button onclick="pasInstaller()">Plus tard</button></div></section>';
  };
  const retire=()=>{const c=document.getElementById('cinstall');if(c)c.remove();};
  window.pasInstaller=()=>{cache=true;try{localStorage.setItem('nimzo_install','non');}catch(e){}retire();};
  window.installer=async()=>{const i=invite;if(!i)return;invite=null;i.prompt();await i.userChoice;retire();};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();invite=e;retire();const h=document.querySelector('#home .hgrid'),t=window.carteInstall();if(h&&t)h.insertAdjacentHTML('beforebegin',t);});
  addEventListener('appinstalled',()=>{invite=null;cache=true;retire();});
})();
