/* Basic Consent Mode v2: no Google request until analytics consent. */
(function () {
  'use strict';
  var id = 'G-3Q12GK9EHJ', key = 'inclined-consent-v1', duration = 180 * 86400000;
  var banner = document.getElementById('cookie-banner'), status = document.getElementById('cookie-status');
  var allowed = false, loaded = false, viewed = {}, depths = {};
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
  function cleanUrl(value) { try { var u = new URL(value); return u.origin + u.pathname; } catch (e) { return ''; } }
  function event(name, params) { if (allowed) gtag('event', name, params || {}); }
  function removeCookies() {
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (!/^_ga($|_)/.test(name)) return;
      ['', location.hostname, '.' + location.hostname].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/;' + (domain ? ' domain=' + domain + ';' : '') + ' SameSite=Lax; Secure';
      });
    });
  }
  function start() {
    if (loaded) return;
    loaded = true;
    gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    gtag('js', new Date());
    gtag('config',id,{send_page_view:true,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:5184000,page_location:location.origin+location.pathname,page_referrer:cleanUrl(document.referrer)});
    var script = document.createElement('script'); script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(script);
    inspectSections();
  }
  function choose(value) {
    var wasLoaded = loaded;
    allowed = value === 'granted';
    try { localStorage.setItem(key, JSON.stringify({value:value, at:Date.now()})); } catch (e) {}
    banner.hidden = true;
    document.querySelector('.headerinner a').focus({preventScroll:true});
    status.textContent = allowed ? 'Analytics accepted. You can change your choice in Cookie settings.' : 'Analytics rejected. No analytics data will be sent.';
    if (allowed) start();
    else {
      window['ga-disable-' + id] = true;
      removeCookies();
      if (wasLoaded) location.reload();
    }
  }
  document.getElementById('cookie-accept').addEventListener('click', function(){ window['ga-disable-' + id] = false; choose('granted'); });
  document.getElementById('cookie-reject').addEventListener('click', function(){ choose('denied'); });
  document.getElementById('cookie-settings').addEventListener('click', function(){ banner.hidden = false; banner.scrollIntoView({block:'center',behavior:'instant'}); document.getElementById('cookie-reject').focus(); });
  document.addEventListener('click', function(e){
    var a = e.target.closest('a'); if (!a) return;
    var section = a.closest('section'), placement = section ? section.classList[0] : a.closest('header') ? 'header' : a.closest('footer') ? 'footer' : 'notice';
    if (a.hasAttribute('data-open-details')) event('notice_open',{notice_name:a.getAttribute('data-open-details'),placement:placement});
    if (a.getAttribute('href').indexOf('mailto:') === 0) event('contact_click',{placement:placement});
    if (a.hostname === 'www.theramppeople.co.uk') event('ramp_link_click',{placement:placement,link_type:a.classList.contains('promo-code') ? 'discount_code' : 'explore_ramps'});
    if (placement === 'signup') event('signup_interest',{action:'privacy_click'});
  });
  function inspectSections(){
    if (!allowed) return;
    ['services','opportunity','contact','ramp','signup'].forEach(function(name){
      var element = document.querySelector('section.'+name), rect = element.getBoundingClientRect();
      if (rect.top < innerHeight * 0.75 && rect.bottom > innerHeight * 0.25 && !viewed[name]) {viewed[name]=true;event('section_view',{section_name:name});}
    });
    var stats = document.querySelector('.opportunity'), r = stats.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) {
      var percent = Math.max(0,Math.min(100,Math.round((innerHeight-r.top)/r.height*100)));
      [25,50,75,100].forEach(function(n){if(percent>=n && !depths[n]) {depths[n]=true;event('stats_scroll',{section_name:'opportunity',percent_scrolled:n});}});
    }
  }
  var scheduled = false;
  window.addEventListener('scroll',function(){if(!scheduled){scheduled=true;requestAnimationFrame(function(){scheduled=false;inspectSections();});}},{passive:true});
  window.addEventListener('resize',inspectSections);
  var saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch(e) {}
  if (saved && Date.now()-saved.at < duration && (saved.value==='granted'||saved.value==='denied')) {
    banner.hidden = true; allowed = saved.value === 'granted';
    if (allowed) start(); else removeCookies();
  } else { banner.hidden = false; removeCookies(); }
}());
