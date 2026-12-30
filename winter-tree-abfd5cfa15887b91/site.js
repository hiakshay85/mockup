/* Preview behaviour only: menu, and messages for forms and cart buttons. WordPress handles these on the real site. */
(function(){
  document.querySelectorAll('.menu-list a').forEach(a=>a.addEventListener('click',()=>a.closest('details').removeAttribute('open')));
  let timer;
  const toast=t=>{let b=document.querySelector('.toast');if(!b){b=document.createElement('p');b.className='toast';b.setAttribute('role','status');document.body.append(b)}b.textContent=t;clearTimeout(timer);timer=setTimeout(()=>b.remove(),5000)};
  document.querySelectorAll('.add,.cart').forEach(b=>b.addEventListener('click',()=>toast('This is a preview, so nothing was added to a cart.')));
  document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();toast('This is a preview, so nothing was sent or saved.')}));
})();
