(async()=>{
  const status=document.getElementById("status");
  try{
    if(!("serviceWorker" in navigator)) throw new Error("Для офлайн-режима нужен браузер с поддержкой Service Worker.");
    await navigator.serviceWorker.register("./sw.js");
    await navigator.serviceWorker.ready;
    await import("./app.js");
  }catch(error){
    if(status) status.textContent="Не удалось подготовить офлайн-игру. Открой страницу по HTTPS и перезагрузи её.";
    console.error(error);
  }
})();