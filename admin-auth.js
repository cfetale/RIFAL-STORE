import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://htzjbvnjhthblffpywod.supabase.co';
const SUPABASE_KEY = 'sb_publishable_FLKSCPamDQau54VnGDJ8Jg_apnILQAI';
const ADMIN_PHONE = '0536229084';
const ADMIN_EMAIL = 'adebalrwy@gmail.com';
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const loginScreen = document.getElementById('loginScreen');
const adminApp = document.getElementById('adminApp');
const loginForm = document.getElementById('loginForm');
const loginButton = document.getElementById('loginButton');
const loginError = document.getElementById('loginError');
const ordersMessage = document.getElementById('ordersMessage');
const ordersWrap = document.getElementById('ordersTableWrap');
const ordersBody = document.getElementById('ordersBody');
const mediaGrid=document.getElementById('mediaGrid');
const mediaMessage=document.getElementById('mediaMessage');
let allOrders = [];

const statusNames = {
  new: 'جديد',
  reviewing: 'قيد المراجعة',
  awaiting_payment: 'بانتظار الدفع',
  paid: 'تم الدفع',
  in_production: 'قيد التفصيل',
  ready: 'جاهز للتسليم',
  shipped: 'تم الشحن',
  completed: 'مكتمل',
  cancelled: 'ملغي'
};

function showLogin(message = '') {
  adminApp.hidden = true;
  loginScreen.hidden = false;
  loginError.textContent = message;
}

function showAdmin() {
  loginScreen.hidden = true;
  adminApp.hidden = false;
}

async function verifyAdmin(user) {
  if (!user || user.app_metadata?.role !== 'admin') {
    await supabase.auth.signOut();
    showLogin('هذا الحساب غير مفعّل كمدير لمتجر رِفال. استخدم حساب المدير المعتمد.');
    return false;
  }
  showAdmin();
  await loadOrders();
  await loadMedia();
  return true;
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';
  loginButton.disabled = true;
  loginButton.textContent = 'جارٍ التحقق...';
  const phone = document.getElementById('adminPhone').value.replace(/[\s-]/g, '');
  const password = document.getElementById('adminPassword').value;
  if (phone !== ADMIN_PHONE) {
    loginButton.disabled = false;
    loginButton.textContent = 'دخول لوحة الإدارة';
    loginError.textContent = 'رقم الجوال غير مسجل كمدير لهذا المتجر.';
    return;
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
  loginButton.disabled = false;
  loginButton.textContent = 'دخول لوحة الإدارة';
  if (error) {
    loginError.textContent = 'تعذّر تسجيل الدخول: ' + error.message;
    return;
  }
  await verifyAdmin(data.user);
});

document.getElementById('signOutButton').addEventListener('click', async () => {
  await supabase.auth.signOut();
  showLogin('تم تسجيل الخروج.');
});

async function loadOrders() {
  ordersMessage.hidden = false;
  ordersWrap.hidden = true;
  ordersMessage.textContent = 'جاري تحميل الطلبات...';
  const { data, error } = await supabase
    .from('orders')
    .select('id,order_number,customer_name,customer_phone,total,status,created_at')
    .order('created_at', { ascending: false })
    .limit(250);

  if (error) {
    ordersMessage.textContent = 'ما قدرنا نحمل الطلبات: ' + error.message;
    return;
  }
  allOrders = data || [];
  document.getElementById('statTotal').textContent = allOrders.length;
  document.getElementById('statNew').textContent = allOrders.filter(x => x.status === 'new').length;
  document.getElementById('statProduction').textContent = allOrders.filter(x => x.status === 'in_production').length;
  document.getElementById('statCompleted').textContent = allOrders.filter(x => x.status === 'completed').length;
  renderOrders();
}


const mediaSlots={hero:'صورة الواجهة الرئيسية',feature_thobe:'صورة قسم الثوب السعودي',category_thobes:'مجموعة الأثواب',category_shemagh:'الشماغ والعقال',category_misbaha:'السبح',category_accessories:'الإكسسوارات'};
async function loadMedia(){
 if(!mediaGrid)return;
 mediaGrid.innerHTML='<p class="empty-state">جاري تحميل الصور...</p>';
 const {data,error}=await supabase.from('site_media').select('*').order('sort_order');
 if(error){mediaGrid.textContent='تعذر تحميل مكتبة الصور: '+error.message;return;}
 mediaGrid.innerHTML=(data||[]).map(item=>'<article class="media-card"><img src="'+escapeHtml(item.image_url)+'" alt="'+escapeHtml(item.alt_text||item.title_ar)+'"><div><strong>'+escapeHtml(item.title_ar)+'</strong><small>'+escapeHtml(mediaSlots[item.slot_key]||item.slot_key)+'</small></div><button type="button" data-edit-media="'+escapeHtml(item.slot_key)+'">تعديل</button><button type="button" class="delete" data-delete-media="'+escapeHtml(item.id)+'">حذف</button></article>').join('')||'<p class="empty-state">ما أضفت صورًا حتى الآن. ابدأ بإضافة صورة من الأعلى.</p>';
 mediaGrid.querySelectorAll('[data-edit-media]').forEach(btn=>btn.addEventListener('click',()=>{const item=data.find(x=>x.slot_key===btn.dataset.editMedia);if(!item)return;document.getElementById('mediaTitle').value=item.title_ar;document.getElementById('mediaSlot').value=item.slot_key;document.getElementById('mediaUrl').value=item.image_url;document.getElementById('mediaAlt').value=item.alt_text||'';window.scrollTo({top:0,behavior:'smooth'});}));
 mediaGrid.querySelectorAll('[data-delete-media]').forEach(btn=>btn.addEventListener('click',async()=>{if(!confirm('تحذف الصورة من المتجر؟'))return;const item=data.find(x=>x.id===btn.dataset.deleteMedia);const {error}=await supabase.from('site_media').delete().eq('id',item.id);if(error){mediaMessage.textContent='تعذر الحذف: '+error.message;return;}if(item.storage_path)await supabase.storage.from('site-media').remove([item.storage_path]);await loadMedia();}));
}
document.getElementById('saveMedia')?.addEventListener('click',async()=>{
 mediaMessage.textContent='جارٍ حفظ الصورة...';
 const title=document.getElementById('mediaTitle').value.trim(),slot=document.getElementById('mediaSlot').value,url=document.getElementById('mediaUrl').value.trim(),file=document.getElementById('mediaFile').files[0],alt=document.getElementById('mediaAlt').value.trim();
 if(!title||(!url&&!file)){mediaMessage.textContent='اكتب اسم الصورة وأضف رابطًا أو ارفع ملفًا.';return;}
 if(file&&(!['image/jpeg','image/png','image/webp','image/avif'].includes(file.type)||file.size>8*1024*1024)){mediaMessage.textContent='الصورة لازم تكون JPG أو PNG أو WEBP أو AVIF وبحجم أقل من 8 ميجابايت.';return;}
 let imageUrl=url,storagePath=null;
 if(file){storagePath='storefront/'+slot+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'-');const {error:uploadError}=await supabase.storage.from('site-media').upload(storagePath,file,{contentType:file.type,upsert:false});if(uploadError){mediaMessage.textContent='تعذر رفع الصورة: '+uploadError.message;return;}imageUrl=supabase.storage.from('site-media').getPublicUrl(storagePath).data.publicUrl;}
 const {error}=await supabase.from('site_media').upsert({slot_key:slot,title_ar:title,image_url:imageUrl,alt_text:alt||title,is_active:true,storage_path:storagePath},{onConflict:'slot_key'});
 if(error){mediaMessage.textContent='تعذر حفظ الصورة: '+error.message;return;}
 document.getElementById('mediaFile').value='';document.getElementById('mediaUrl').value='';mediaMessage.textContent='تم حفظ الصورة. ستظهر في واجهة المتجر بعد تحديث الصفحة.';await loadMedia();
});

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[char]));
}

function renderOrders() {
  const query = document.getElementById('searchOrders').value.trim().toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const rows = allOrders.filter(order => {
    const matchesText = !query ||
      String(order.order_number).includes(query) ||
      (order.customer_name || '').toLowerCase().includes(query) ||
      (order.customer_phone || '').includes(query);
    return matchesText && (!status || order.status === status);
  });

  ordersBody.innerHTML = rows.map(order => {
    const date = new Date(order.created_at).toLocaleDateString('ar-SA');
    return '<tr>' +
      '<td>#' + escapeHtml(order.order_number) + '</td>' +
      '<td>' + escapeHtml(order.customer_name) + '</td>' +
      '<td>' + escapeHtml(order.customer_phone) + '</td>' +
      '<td>' + escapeHtml(Number(order.total || 0).toFixed(2)) + ' ر.س</td>' +
      '<td><span class="status-pill">' + escapeHtml(statusNames[order.status] || order.status) + '</span></td>' +
      '<td>' + escapeHtml(date) + '</td>' +
    '</tr>';
  }).join('');

  ordersMessage.hidden = rows.length > 0;
  ordersWrap.hidden = rows.length === 0;
  if (!rows.length) ordersMessage.textContent = allOrders.length ? 'ما فيه نتائج تطابق البحث.' : 'ما وصل أي طلب حتى الآن.';
}

document.getElementById('searchOrders').addEventListener('input', renderOrders);
document.getElementById('statusFilter').addEventListener('change', renderOrders);

const { data: { session } } = await supabase.auth.getSession();
if (session?.user) {
  await verifyAdmin(session.user);
} else {
  showLogin();
}

supabase.auth.onAuthStateChange(async (_event, sessionNow) => {
  if (sessionNow?.user && adminApp.hidden) {
    await verifyAdmin(sessionNow.user);
  } else if (!sessionNow && !loginScreen.hidden) {
    showLogin();
  }
});
