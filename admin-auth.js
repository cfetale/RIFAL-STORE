import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://htzjbvnjhthblffpywod.supabase.co';
const SUPABASE_KEY = 'sb_publishable_FLKSCPamDQau54VnGDJ8Jg_apnILQAI';
const ADMIN_PHONE = '0536229084';
const ADMIN_EMAIL = 'adebalrwy@gmail.com';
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
  return true;
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  loginError.textContent = '';
  loginButton.disabled = true;
  loginButton.textContent = 'جارٍ التحقق...';
  const phone = document.getElementById('adminPhone').value.replace(/[\\s-]/g, '');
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
