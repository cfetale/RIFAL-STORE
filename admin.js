(() => {
 const labels = {
  orders:['الطلبات','تابع طلبات الثياب والتفاصيل من مكان واحد.','كل الطلبات','تظهر هنا تفاصيل العميل والتصميم والمقاسات بعد الربط.'],
  products:['المنتجات','تحكم في منتجات رِفال والأقسام المتاحة.','إدارة المنتجات','ستتمكن من إضافة المنتجات وتعديل صورها وأسعارها وحالة توفرها.'],
  fabrics:['الأقمشة والألوان','أدر خيارات الأقمشة والألوان التي تظهر للعميل.','الأقمشة والألوان','ستتمكن من إضافة خامات وألوان جديدة وربطها بمصمم الثوب.'],
  media:['صور المتجر','غيّر صور الواجهة والمجموعات من مكان واحد.','مكتبة صور رِفال','ارفع الصور أو غيّرها أو احذفها من مكتبة المتجر.'],
  settings:['الإعدادات','إعدادات المتجر والإشعارات والصلاحيات.','إعدادات المتجر','سيتم ربط رقم واتساب التنبيهات وإعدادات الإدارة بعد تأمين الدخول.']
 };
 document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-view]').forEach(item => item.classList.toggle('active',item===button));
  const view=button.dataset.view;
  const [title,sub,section,desc]=labels[view]||labels.orders;
  document.getElementById('pageTitle').textContent=title;
  document.querySelector('.top p').textContent=sub;
  const sectionTitle=document.getElementById('sectionTitle');
  const sectionDesc=document.getElementById('sectionDesc');
  if(sectionTitle)sectionTitle.textContent=section;
  if(sectionDesc)sectionDesc.textContent=desc;
  const orders=document.getElementById('ordersView');
  const media=document.getElementById('mediaView');
  const quick=document.getElementById('quickPanel');
  const stats=document.querySelector('.stats');
  const status=document.getElementById('connectionStatus');
  if(orders)orders.hidden=view!=='orders';
  if(media)media.hidden=view!=='media';
  if(quick)quick.hidden=view==='media'||view==='orders';
  if(stats)stats.hidden=view==='media';
  if(status)status.hidden=view==='media';
  if(quick&&view!=='media'&&view!=='orders'){
   const heading=quick.querySelector('h2');const paragraph=quick.querySelector('.panel-head p');
   if(heading)heading.textContent=section;
   if(paragraph)paragraph.textContent=desc;
  }
 }));
})();