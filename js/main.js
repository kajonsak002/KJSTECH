'use strict';
const byId = id => document.getElementById(id);
const groups = ['ทั้งหมด', 'Automation', 'ERP และระบบธุรกิจ', 'เว็บแอปและเว็บไซต์', 'AI และข้อมูล'];
// Source: public project READMEs, KJSTECH and portfollio on GitHub.
// Category labels describe use cases, not full ERP suites.
const projects = [
  {title:'AFFI_PRO', group:[1], img:0, repo:'AFFI_PRO',
   short:'จัดคิวผลิตคลิป TikTok Affiliate จากรายการสินค้า',
   body:'นำเข้าสินค้าจาก TikTok Showcase จัดคิวสร้างคลิปด้วย Meta AI และติดตามสถานะงานใน SQLite จนถึงการโพสต์ผ่าน TikTok Studio'},
  {title:'Oil Management System', group:[2], img:1, repo:'Project',
   short:'จัดการคลังน้ำมันและคำนวณยอดคงเหลือ',
   body:'บันทึกรายการซื้อและขายน้ำมัน คำนวณปริมาณคงเหลือในคลัง และออกรายงานด้วย Crystal Reports พัฒนาด้วย C# และ SQL Server'},
  {title:'RR Connect', group:[2,3], img:2, repo:'rumruay-executive-meeting', live:'https://rumruay-executive-meeting.vercel.app',
   short:'จัดคิวนัดหมายผู้บริหารพร้อมแจ้งเตือนผ่าน LINE',
   body:'ผู้ใช้เข้าสู่ระบบผ่าน LINE เพื่อขอเข้าพบผู้บริหาร ทีมงานจัดลำดับคิวผ่านระบบหลังบ้านและแจ้งผลทาง LINE ใช้ Next.js และ Supabase'},
  {title:'WebChat Gen AI', group:[4,3], img:3, repo:'webchat',
   short:'แชตบอตวิเคราะห์ภาพและจัดหมวดหมู่ข้อความ',
   body:'แชตบอต AI สำหรับวิเคราะห์รูปภาพและจำแนกข้อความ พัฒนาด้วย Python, FastAPI และ Next.js'},
  {title:'Organic Guild+', group:[2,3], img:4, repo:'final_project',
   short:'ชุมชนและตลาดออนไลน์สำหรับเกษตรอินทรีย์',
   body:'โปรเจกต์จบที่รวมการจัดการข้อมูลฟาร์ม ราคากลาง และรายงานไว้ในแพลตฟอร์มเดียว พัฒนาด้วย React, Node.js, Tailwind CSS และ MySQL'},
  {title:'Maesai Travel', group:[3], img:5, repo:'maesai', live:'https://maesai-travel.vercel.app',
   short:'เว็บไซต์แนะนำแหล่งท่องเที่ยวแม่สาย',
   body:'นำเสนอข้อมูลสถานที่ท่องเที่ยวในแม่สายผ่านเว็บไซต์ที่รองรับหน้าจอมือถือ พัฒนาด้วย Next.js'},
  {title:'TikTok Growth Dashboard', group:[4,1], img:6, repo:'tiktok_live_dashboard',
   short:'ติดตามและเปรียบเทียบยอดผู้ติดตาม TikTok',
   body:'อ่านข้อมูลจาก Google Sheets ตั้งรอบอัปเดตอัตโนมัติ เลือกช่องเพื่อเปรียบเทียบ และประมาณแนวโน้มผู้ติดตามล่วงหน้า 7 วันด้วยการถดถอยเชิงเส้น'},
  {title:'AFFILIATE_PRO', group:[1], img:7, repo:'AFFILIATE_PRO',
   short:'ส่วนขยาย Chrome สำหรับทำคลิปและตั้งเวลาโพสต์',
   body:'เลือกสินค้าจาก TikTok Showcase สร้างวิดีโอผ่าน Google Flow หรือ Meta AI แล้วนำคลิปเข้า TikTok Studio เพื่อใส่แคปชัน แนบสินค้า และตั้งเวลาโพสต์'},
  {title:'UD-Squad AI', group:[4,3], img:3, repo:'ud-squad', live:'https://ud-squad.vercel.app',
   short:'แพลตฟอร์ม AI สำหรับวิเคราะห์โค้ด',
   body:'นำเสนอเครื่องมือสำหรับวิเคราะห์โค้ด ตรวจสอบความปลอดภัย และประเมินสถาปัตยกรรมซอฟต์แวร์'}
];
const dialog = document.querySelector('dialog');
const picture = item => '<div aria-hidden="true" class="art media' + item.img + '"></div>';
function show(item) {
  byId('info').innerHTML = picture(item) + `<div>
    <small>${item.group.map(i => groups[i]).join(' · ')}</small>
    <h2 id="project-name">${item.title}</h2><p>${item.body}</p>
    <div class="actions">
      ${item.live ? '<a class="btn" href="' + item.live + '" target="_blank" rel="noopener">เปิดเว็บไซต์</a>' : ''}
      <a class="btn outline" href="https://github.com/kajonsak002/${item.repo}" target="_blank" rel="noopener">ดูบน GitHub</a>
    </div></div>`;
  dialog.showModal();
  dialog.scrollTop = 0;
}
byId('close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
function select(group) {
  [...byId('filters').children].forEach((el, i) => el.setAttribute('aria-pressed', i === group));
  const items = projects.filter(p => !group || p.group.includes(group));
  byId('projects').replaceChildren(...items.map(item => {
    const el = document.createElement('button');
    el.className = 'project';
    el.setAttribute('aria-haspopup', 'dialog');
    el.innerHTML = picture(item) + `<small>${groups[group || item.group[0]]}</small><strong>${item.title}</strong><span>${item.short}</span>`;
    el.onclick = () => show(item);
    return el;
  }));
}
groups.forEach((name, i) => {
  const el = document.createElement('button');
  el.textContent = name;
  el.onclick = () => select(i);
  byId('filters').append(el);
});
select(0);
const nav = byId('nav'), menu = byId('menu');
function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { toggleMenu(false); menu.focus(); }
});
const links = [...nav.children];
function track() {
  const current = links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 130).pop();
  links.forEach(link => {
    if (link === current && byId('contact').getBoundingClientRect().top > 135) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
document.addEventListener('scroll', track, {passive:true});
track();
const address = 'kajonsak.dev@gmail.com';
document.querySelector('form').onsubmit = e => {
  e.preventDefault();
  const fields = new FormData(e.currentTarget);
  const brief = fields.get('brief').trim();
  if (!brief) { byId('notice').textContent = 'กรุณาระบุรายละเอียดโปรเจกต์'; return; }
  const body = [brief, '', fields.get('person').trim(), fields.get('email')].join('\r\n');
  location.href = 'mailto:' + address + '?subject=' + encodeURIComponent('ปรึกษาโปรเจกต์ KJSTECH') + '&body=' + encodeURIComponent(body);
  byId('notice').textContent = 'หากแอปอีเมลไม่เปิด ให้คัดลอกที่อยู่อีเมลเพื่อติดต่อโดยตรง';
};
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(address);
    byId('notice').textContent = 'คัดลอกที่อยู่อีเมลแล้ว';
  } catch { byId('notice').textContent = 'เลือกและคัดลอกอีเมลนี้ได้เลย ' + address; }
};
