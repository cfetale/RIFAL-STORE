(() => {
 const labels={orders:['الطلبات','تابع طلبات الثياب والتفاصيل من مكان واحد.'],products:['المنتجات','تحكم في منتجات رِفال والأقسام المتاحة.'],fabrics:['الأقمشة والألوان','أدر خيارات الأقمشة والألوان التي تظهر للعميل.'],media:['صور المتجر','غيّر صور الواجهة والمجموعات من مكان واحد.'],settings:['الإعدادات','إعدادات المتجر والإشعارات والصلاحيات.']};
 const sections={orders:'ordersView',media:'mediaView'};
 document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-view]').forEach(item=>item.classList.toggle('active',item===button));
  const view=button.dataset.view,[title,sub]=labels[view];
  document.getElementById('pageTitle').textContent=title;
  document.querySelector('.top p').textContent=sub;
  Object.entries(sections).forEach(([key,id])=>{const el=document.getElementById(id);if(el)el.hidden=key!==view;});
  const quick=document.getElementById('quickPanel');if(quick)quick.hidden=view==='media';
  const stats=document.querySelector('.stats');if(stats)stats.hidden=view==='media';
  const status=document.getElementById('connectionStatus');if(status)status.hidden=view==='media';
 }));
})();