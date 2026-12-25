/* PostHog analytics, anonymous. One project for all apps; filter by
   the `app` property. No autocapture/replay/person profiles, no
   personal data, Do Not Track = never loaded. Fire-and-forget. */
(function(){
  var app=(document.currentScript&&document.currentScript.dataset.app)||"unknown";
  var disabled=navigator.doNotTrack==="1"||window.doNotTrack==="1"||navigator.msDoNotTrack==="1";
  var queue=[],ready=false;
  function standalone(){return window.matchMedia&&matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}
  window.trackApp=function(event,props){
    if(disabled)return;
    try{
      var p={app:app,display_mode:standalone()?"standalone":"browser",
        $process_person_profile:false,$geoip_disable:true};
      for(var k in props)p[k]=props[k];
      if(ready&&window.posthog)window.posthog.capture(event,p);
      else if(queue.length<50)queue.push([event,p]);
    }catch(e){}
  };
  if(disabled)return;
  window.addEventListener("appinstalled",function(){window.trackApp("pwa_installed");});
  try{
    var s=document.createElement("script");s.async=true;
    s.src="https://us-assets.i.posthog.com/static/array.js";
    s.onload=function(){try{
      window.posthog.init("phc_pFicxSnMBr9xwUPfrfDdCyLKGEyEB3P4QzMi6kTiKp7J",{
        api_host:"https://us.i.posthog.com",ui_host:"https://us.posthog.com",
        autocapture:false,capture_pageview:false,capture_pageleave:false,
        disable_session_recording:true,disable_surveys:true,
        person_profiles:"never",persistence:"localStorage",respect_dnt:true,
        sanitize_properties:function(props){
          delete props.$current_url;delete props.$referrer;
          delete props.$referring_domain;delete props.$host;return props;},
        loaded:function(ph){
          ph.register({app:app});ready=true;
          queue.forEach(function(q){ph.capture(q[0],q[1]);});queue=[];
        }});
    }catch(e){disabled=true;queue=[];}};
    s.onerror=function(){disabled=true;queue=[];};
    document.head.appendChild(s);
  }catch(e){disabled=true;}
  window.trackApp("$pageview",{path:location.pathname});
})();
