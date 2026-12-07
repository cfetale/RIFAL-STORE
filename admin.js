(() => {
 const labels = {
  orders:['الطلبات','تابع طلبات الثياب والتفاصيل من مكان واحد.','كل الطلبات','تظهر هنا تفاصيل العميل والتصميم والمقاسات بعد الربط.'],
  products:['المنتجات','تحكم في منتجات رِفال والأقسام المتاحة.','إدارة المنتجات','ستتمكن من إضافة المنتجات وتعديل صورها وأسعارها وحالة توفرها.'],
  fabrics:['الأقمشة والألوان','أدر خيارات الأقمشة والألوان التي تظهر للعميل.','الأقمشة والألوان','ستتمكن من إضافة خامات وألوان جديدة وربطها بمصمم الثوب.'],
  settings:['الإعدادات','إعدادات المتجر والإشعارات والصلاحيات.','إعدادات المتجر','سيتم ربط رقم واتساب التنبيهات وإعدادات الإدارة بعد تأمين الدخول.']
 };
 document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-view]').forEach(item => item.classList.toggle('active',item===button));
  const [title,sub,section,desc]=labels[button.dataset.view];
  document.getElementById('pageTitle').textContent=title;
  document.querySelector('.top p').textContent=sub;
  document.getElementById('sectionTitle').textContent=section;
  document.getElementById('sectionDesc').textContent=desc;
  const emptyTitle = document.querySelector('.empty h3'); if (emptyTitle) emptyTitle.textContent=button.dataset.view==='orders'?'ما فيه طلبات معروضة حالياً':'القسم جاهز للربط';
  const emptyText = document.querySelector('.empty p'); if (emptyText) emptyText.textContent=button.dataset.view==='orders'?'الطلبات تظهر من قاعدة البيانات عند توفرها.':'هذا القسم سيُفعّل ضمن الخطوة التالية.';
 }));
})();