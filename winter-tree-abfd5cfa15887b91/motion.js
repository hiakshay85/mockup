/* Winter Tree motion. Goes into one Elementor HTML widget at the bottom of the page. No library, no plugin. */
(function(){
  const head=document.getElementById('head');
  const bar=()=>head&&head.classList.toggle('scrolled',scrollY>60);
  addEventListener('scroll',bar,{passive:true});bar();
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.documentElement.classList.add('motion');
  const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.fade').forEach(e=>seen.observe(e));
  const live=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('live',e.isIntersecting)));
  document.querySelectorAll('.grid9').forEach(e=>live.observe(e));
})();
