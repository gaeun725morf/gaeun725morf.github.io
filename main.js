gsap.registerPlugin(ScrollTrigger);

/* smooth scroll */
const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

/* 세로형 화면에서는 전체가 보이도록 */
const art = document.getElementById('art');
// 히어로는 화면이 커져도 잘리거나 과하게 커지지 않게 항상 전체가 보이도록 (최대 폭은 CSS에서 제한)
const fit = () => art.setAttribute('preserveAspectRatio', 'xMidYMid meet');
fit();

/* INTRO */
const NS = 'http://www.w3.org/2000/svg';
const zline = document.getElementById('zline');
const pen = document.getElementById('pen');
const gooG = document.getElementById('liquid');
const stem = document.getElementById('stem');
const zLen = zline.getTotalLength();
const prog = { p: 0 };
const tagClip = document.getElementById('tagclipr');
zline.style.strokeDashoffset = 1;

/* 흰 액체가 흘러내리는 가닥: 위에서 흘러내려 아래 액체/선에 흡수됨 */
function drip(x, y0, y1, at, w = 18) {
  const rect = document.createElementNS(NS, 'rect');
  const head = document.createElementNS(NS, 'circle');
  rect.setAttribute('x', x - w / 2); rect.setAttribute('width', w);
  head.setAttribute('cx', x); head.setAttribute('r', 0);
  gooG.insertBefore(rect, stem); gooG.insertBefore(head, stem);
  const d = { top: y0, bot: y0, r: 0 };
  const draw = () => {
    rect.setAttribute('y', d.top); rect.setAttribute('height', Math.max(0, d.bot - d.top));
    head.setAttribute('cy', d.bot); head.setAttribute('r', d.r);
  };
  draw();
  const t = gsap.timeline({ onUpdate: draw });
  t.to(d, { r: w * .75, duration: .25, ease: 'back.out(2)' })
   .to(d, { bot: y1, duration: .9, ease: 'power2.in' }, '<.1')
   .to(d, { top: y1, r: 0, duration: .7, ease: 'power2.inOut' }, '>-.15');
  return t.timeScale(1) && intro.add(t, at);
}


const pieces = [].slice.call(document.querySelectorAll('#title .tp')).sort((a, b) => a.getBBox().x - b.getBBox().x);

/* 흐름: 펜이 중심선을 따라 글씨를 쓰듯 그려짐 (마스크 안의 굵은 선이 중심선을 따라 지나가며 획을 드러냄) */
// 획순: 흐 = ㅎ(모자 → 고리) + ㅡ / 름 = ㄹ + ㅡ + ㅁ. 고리(ㅇ)는 위에서 시작해 반시계, ㅁ은 왼쪽 세로 → ㄱ(윗줄+오른쪽) → 아랫줄
const STROKES = [
  { k: '12', pts: [[1611, 11], [1226, 167], [1625, 163]] },                                   // ㅎ 모자(화살표 지그재그)
  { k: '9',  pts: [[1431, 233], [1240, 289], [1376, 312], [1618, 271], [1596, 249], [1431, 233]] }, // ㅎ 고리: 위 → 왼쪽 → 아래 → 오른쪽
  { k: '8',  pts: [[1222, 374], [1625, 359]] },                                               // ㅡ
  { k: '5',  pts: [[1688, 13], [2029, 15], [1690, 108], [2040, 99]] },                         // ㄹ (윗줄 → 대각선 → 아랫줄+화살표)
  { k: '7',  pts: [[1688, 187], [2049, 194]] },                                               // ㅡ
  { k: '2',  pts: [[1704, 260], [1708, 376]] },                                               // ㅁ ① 왼쪽 세로 ↓
  { k: '2',  pts: [[1704, 260], [2029, 253], [2038, 376]] },                                  // ㅁ ② 윗줄 → 오른쪽 세로 ↓ (ㄱ)
  { k: '2',  pts: [[1708, 376], [2038, 376]] }                                                // ㅁ ③ 아랫줄 →
];
const strokeEls = [];
{
  const defs = document.querySelector('#art defs');
  const masks = {};
  STROKES.forEach(s => {
    if (!masks[s.k]) {
      const el = document.querySelector('#title .tp[data-i="' + s.k + '"]');
      const mk = document.createElementNS(NS, 'mask');
      mk.setAttribute('id', 'mk' + s.k); mk.setAttribute('maskUnits', 'userSpaceOnUse');
      mk.setAttribute('x', -300); mk.setAttribute('y', -300); mk.setAttribute('width', 3000); mk.setAttribute('height', 1000);
      defs.appendChild(mk); el.setAttribute('mask', 'url(#mk' + s.k + ')'); masks[s.k] = mk;
    }
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M' + s.pts.map(pt => pt.join(' ')).join(' L'));
    p.setAttribute('fill', 'none'); p.setAttribute('stroke', '#fff'); p.setAttribute('stroke-width', s.k === '2' ? 70 : 110);
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('pathLength', 1);
    p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1;
    masks[s.k].appendChild(p); strokeEls.push(p);
  });
}
const DRAWN = ['12', '9', '8', '5', '7', '2'];
const popPieces = pieces.filter(p => DRAWN.indexOf(p.getAttribute('data-i')) < 0);
const Z_SPLIT = 0.677;   // 윗줄 + 대각선이 전체 길이에서 차지하는 비율
function zUpdate() {
  const pt = zline.getPointAtLength(prog.p * zLen);
  pen.setAttribute('cx', pt.x); pen.setAttribute('cy', pt.y);
  zline.style.strokeDashoffset = 1 - prog.p;
  // 연락처 네모는 Z 선 끝이 지나가는 만큼만 같이 드러남
  tagClip.setAttribute('width', prog.p >= Z_SPLIT ? Math.max(0, pt.x - 1058) : 0);
}
/* 중앙에서 점들이 번져 나가는 도입부 (해바라기 배열) */
const frame = document.getElementById('frame');
const dotsG = document.createElementNS(NS, 'g'); dotsG.id = 'dots';
const GOLD = Math.PI * (3 - Math.sqrt(5));
for (let k = 0; k < 280; k++) {
  const r = 29.5 * Math.sqrt(k), a = k * GOLD;
  const c = document.createElementNS(NS, 'circle');
  c.setAttribute('cx', 722 + r * Math.cos(a)); c.setAttribute('cy', 505 + r * Math.sin(a));
  c.setAttribute('r', 2.4); c.setAttribute('class', 'gdot');
  dotsG.appendChild(c);
}
frame.insertBefore(dotsG, document.getElementById('tagbg'));

const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
intro
  // 1. 가운데 점 → 바깥으로 점이 퍼짐
  .from('.gdot', { scale: 0, opacity: 0, svgOrigin: '722 505', duration: .7, ease: 'power2.out', stagger: { each: .007, from: 'start' } }, .2)
  // 2. 점들은 서서히 사라짐
  .to('.gdot', { opacity: 0, duration: 1.4, ease: 'power1.inOut', stagger: { each: .004, from: 'end' } }, 2.4)
  // 점 하나 뿅
  .from('#dot0', { scale: 0, svgOrigin: '207 240', duration: .6, ease: 'back.out(3)' }, 1.5)
  .to('#pen', { attr: { r: 9 }, duration: .2 }, 2.1)
  // Z 그려지기: 점이 선 끝을 따라가며 그림
  .to(prog, { p: 1, duration: 2.4, ease: 'power2.inOut', onUpdate: zUpdate }, 2.3)
  // 점 → 화살표로 자연스럽게 전환
  .to('#pen', { attr: { r: 0 }, duration: .35, ease: 'power2.in' }, 4.45)
  .from('.tri', { scale: 0, opacity: 0, svgOrigin: '1303 760', duration: .55, ease: 'back.out(3)' }, 4.5)
  .from('.year', { opacity: 0, duration: .8 }, 2.4)
  // 액체가 한 점에서 번져 나감: 처음엔 빠르게 터져 나오고 끝으로 갈수록 천천히 감속(expo.out)
  .from('#b0', { attr: { rx: 0, ry: 0 }, duration: 2.4, ease: 'expo.out' }, 2.0)
  .from('#b1', { attr: { cx: 715, cy: 515, rx: 0, ry: 0 }, duration: 2.6, ease: 'expo.out' }, 2.12)
  .from('#b2', { attr: { cx: 715, cy: 515, rx: 0, ry: 0 }, duration: 2.6, ease: 'expo.out' }, 2.18)
  .from('#b3', { attr: { cx: 715, cy: 515, r: 0 }, duration: 2.2, ease: 'expo.out' }, 2.3)
  .from('#b4', { attr: { cx: 715, cy: 515, r: 0 }, duration: 2.2, ease: 'expo.out' }, 2.36)
  // 번진 뒤 아래로 한 줄기가 서서히 흘러내림
  .from('#stem', { attr: { height: 0 }, duration: 1.8, ease: 'power2.inOut' }, 3.0)
  // 손글씨 타이틀: 획이 읽는 순서대로 액체 위로 하나씩 자리 잡음 (살짝 눌렸다가 펴지며 안착)
  .from(popPieces, { opacity: 0, yPercent: 38, scaleY: .55, scaleX: 1.06, rotation: () => gsap.utils.random(-5, 5), duration: 1.1, ease: 'back.out(1.5)', stagger: { each: .1, from: 'start' } }, 2.7)
  .from('.sub,.chev', { opacity: 0, duration: .8, stagger: .1 }, 3.2);

// 흐름 쓰기: 한 획씩 순서대로, 획 길이에 비례한 일정한 속도로 (획 사이에 붓을 떼는 짧은 간격)
{
  const SPEED = 1700;       // 초당 이동 거리 (타이틀 좌표계)
  let t = 3.75;
  strokeEls.forEach(p => {
    const len = p.getTotalLength();
    const dur = Math.max(.32, len / SPEED);
    intro.fromTo(p, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: 'sine.inOut' }, t);
    t += dur + .12;
  });
}

// 액체 덩어리 아래로 한 가닥이 흘러내림 (선 위에서 떨어지는 방울은 없음)
drip(420, 600, 760, 3.3);

// 도입부 시작 상태가 적용된 뒤에 SVG를 보여줌 (스크립트 로딩 전 완성 화면이 깜빡이는 것 방지)
// 안전장치: 도입부가 끝나면 연락처 박스를 항상 완전히 열어 둠 (어떤 경우에도 사라진 채로 남지 않게)
intro.eventCallback('onComplete', () => tagClip.setAttribute('width', 400));
document.getElementById('art').style.visibility = 'visible';

/* 액체 아이들 모션 */
const wobs = [];
const wob = (sel, o) => wobs.push(gsap.to(sel, { ...o, duration: gsap.utils.random(2.2, 3.6), repeat: -1, yoyo: true, ease: 'sine.inOut', paused: true }));
wob('#b1', { attr: { cx: 470, rx: 290 } });
wob('#b2', { attr: { cx: 860, rx: 230 } });
wob('#b3', { attr: { cx: 640, cy: 440, r: 78 } });
wob('#b4', { attr: { cx: 1040, cy: 450, r: 86 } });
wob('#b0', { attr: { ry: 118 } });
wob('#stem', { attr: { x: 975, width: 32 } });
intro.call(() => wobs.forEach(w => w.play()), null, 4.6);

/* SCROLL */
// 타이틀 → 다음 페이지: 고정·액체 채움 없이 그대로 자연스럽게 스크롤 (타이틀은 살짝 느리게 올라가는 정도)
const tl = gsap.timeline({
  scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: .6 }
});
tl.to('#art', { y: () => innerHeight * .18, ease: 'none' }, 0)
  .to('.chev', { opacity: 0, duration: .15, ease: 'none' }, 0);

/* WORKS 진입 */
// 소개 창 X: 창이 위로 접히며 닫히고 그 자리도 함께 줄어듦
document.querySelectorAll('.intro-x').forEach(btn => btn.addEventListener('click', () => {
  const win = btn.closest('.intro-win');
  gsap.to(win, { clipPath: 'inset(0 0 100% 0)', duration: .45, ease: 'power3.in',
    onComplete: () => { win.hidden = true; ScrollTrigger.refresh(); } });
}));

// 소개 창: 아래에서 위로 펼쳐지듯 열림
gsap.from('.intro-win', {
  clipPath: 'inset(0 0 100% 0)', y: 40, duration: 1.1, ease: 'power3.out', stagger: .15,
  scrollTrigger: { trigger: '.works', start: 'top 82%' }
});
gsap.from('.works-head > *', {
  y: 60, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out',
  scrollTrigger: { trigger: '.works-head', start: 'top 80%' }
});
ScrollTrigger.batch('.card', {
  start: 'top 88%',
  onEnter: els => gsap.from(els, { y: 70, opacity: 0, duration: 1, stagger: .12, ease: 'power3.out' })
});

/* 카드 호버: Seedance 영상 재생 (data-video 에 경로 입력) */
document.querySelectorAll('.card').forEach(card => {
  const src = card.dataset.video, v = card.querySelector('video');
  if (!src) return;
  card.addEventListener('mouseenter', () => {
    if (!v.src) v.src = src;
    v.play(); card.classList.add('playing');
  });
  card.addEventListener('mouseleave', () => { v.pause(); card.classList.remove('playing'); });
});

/* ───────── 프로젝트 상세 페이지 ─────────
   images: ['p1-1.jpg', ...]  /  hero: 'p1-hero.jpg' 또는 영상 경로를 넣으면 자동 표시 */
const PROJECTS = [
  { title: '사투리 번역 및 사전 서비스, ‘촌촌’ UI/UX 디자인 프로젝트', client: 'Innovation Hub', period: '2025.05 –', type: ['UI'], mode: 'individual',
    overview: ['사투리 번역 및 사전 서비스 ‘촌촌’의 UI/UX 디자인 프로젝트입니다.'], work: [], team: '개인 프로젝트', hero: '', images: ["p1-1.png", "p1-1a.png", "p1-1b.png", "p1-2.png", "p1-3.png", "p1-4.webp", "p1-5.webp", "p1-6.png"],
    screens: [
      { title: '온보딩', items: [
        { src: 'p1-s1.jpg', cap: '스플래시' }, { src: 'p1-s2.webp', cap: '시작하기' },
        { src: 'p1-s3.webp', cap: '나이 입력' }, { src: 'p1-s4.webp', cap: '살던 지역' },
        { src: 'p1-s5.webp', cap: '머문 기간' }, { src: 'p1-s6.webp', cap: '다른 지역 여부' }] },
      { title: '사투리 번역', items: [
        { src: 'p1-t1.jpg', cap: '입력 · 음성 / 전환' }, { src: 'p1-t2.jpg', cap: '지역 선택' },
        { src: 'p1-t3.jpg', cap: '번역 결과' }] },
      { title: '사투리 사전 · 지역별 테마', items: [
        { src: 'p1-d1.webp', cap: '제주도' }, { src: 'p1-d2.webp', cap: '강원특별자치도' },
        { src: 'p1-d3.webp', cap: '전라남도' }, { src: 'p1-d4.webp', cap: '충청북도' },
        { src: 'p1-d5.webp', cap: '경상남도' }] },
      { title: '커뮤니티 · 지역별 테마', items: [
        { src: 'p1-c1.webp', cap: '제주도' }, { src: 'p1-c2.webp', cap: '강원특별자치도' },
        { src: 'p1-c3.webp', cap: '전라남도' }, { src: 'p1-c4.webp', cap: '충청북도' },
        { src: 'p1-c5.webp', cap: '경상남도' }] }
    ] },
  { title: '당신의 회의록, Sealog', client: 'Ecco korea', period: '2025.10 – 2025.11', type: ['Branding'], mode: 'team', contrib: 60,
    overview: ['친환경 화장품 브랜드 ‘Ecco’의 브랜드 아이덴티티를 새롭게 디자인하여 환경 친화적 가치를 효과적으로 전달했습니다.'], work: [], hero: '', images: ["p2-1.png", "p2-2.png", "p2-3.png", "p2-4.png", "p2-5.png", "p2-6.png", "p2-7.png", "p2-8.png", "p2-9.png"] },
  { title: '청도 액션그룹 ‘올청’ 산학협력 브랜딩 프로젝트', client: '산학협력프로젝트', period: '2024.03.09 – 2024.03.30', type: ['Package', 'Digital Advertising', 'Branding'], mode: 'team', contrib: 70,
    overview: ['음료 브랜드의 지속가능한 패키지 디자인 리뉴얼'],
    work: ['브랜드 아이덴티티를 패밀리 브랜드로 재정립', '‘올청’ 브랜드 로고 / ‘랭고’ 상품 로고 제작', '패키지 디자인 시스템 구축', '랭고와 어울리는 마스코트 패키지 캐릭터 제작'], hero: '', images: ["p3-1.png", "p3-b1.png", "p3-b2.png", "p3-b3.webp", "p3-b4.png", "p3-b5.png", "p3-b6.png", "p3-b7.png", "p3-2.png", "p3-3.png", "p3-4.png", "p3-5.png", "p3-6.png"] },
  { title: '‘GOTCHA’ 게임 웹 홈페이지 제작', client: 'Newworld korea', period: '2020.08.10 – 2020.12.31', type: ['Website', 'UI'], mode: 'team', contrib: 65,
    awards: '2025 SW인재페스티벌 후원기업상',
    overview: ['영남대학교 컴퓨터공학과 학생들의 종합설계 수업 게임 웹사이트 디자인 프로젝트로, 사용자 경험 향상과 브랜드 가치 전달을 목표로 진행했습니다.',
      '인공지능 기술의 급속한 발전으로 사용자가 늘고, 게임 산업에서도 웹 기반의 간단한 게임이 증가하는 흐름 속에서 AI와 함께 게임을 즐기는 구도의 게임 웹사이트 제작을 맡았습니다.'],
    work: ['웹사이트 UI/UX 디자인 설계 및 구현', '브랜드 아이덴티티를 반영한 비주얼 디자인 시스템 구축', '사용자 피드백 기반 인터페이스 최적화'],
    team: 'UX/UI 디자이너 2명 · 프론트엔드 개발자 3명 · 백엔드 개발자 3명 협업',
    links: [{ label: 'Figma 디자인 보기', href: 'https://www.figma.com/design/y7oaXTqgQ7BBg9OLiZHpc0/gotcha-%EB%94%94%EC%9E%90%EC%9D%B8--Copy-?node-id=244-252&t=j76Qb0drKsuqV7vm-1' }], hero: '', images: ["p4-1.png", "p4-2.png"] },
  { title: '대구루루 인스타 릴스 및 카드뉴스 업로드', client: '5곳 등 협찬', period: '2026.08.14', type: ['Instagram', 'Digital Advertising'], mode: 'team', contrib: 30,
    overview: [], work: ['Figma 내 카드뉴스 틀 제작 (+AI 자동화)', '조회수 인사이트 분석'], team: '김가은 외 9명',
    links: [{ label: 'Instagram @ruru.daegu', href: 'https://www.instagram.com/ruru.daegu' }, { label: 'Figma 카드뉴스 틀', href: 'https://www.figma.com/design/0XaEiGXm00QJEpI3SL9sYV' }],
    embeds: [{ kind: 'reel', src: 'https://www.instagram.com/reel/DcNzsztq6Bn/embed', label: 'Instagram Reel' }], hero: '', images: ["p5-1.png", "p5-2.png", "p5-3.png", "p5-4.png", "p5-5.png", "p5-6.png"] },
  { title: '존박 맥도날드 모션그래픽', client: '', period: '', type: ['Motion', 'Youtube'],
    overview: [], work: [],
    embeds: [{ kind: 'video', src: 'https://www.youtube.com/embed/oLVz5AKaA5U?rel=0', label: 'Motion Graphic' }], thumb: 'p9-1.jpg', hero: '', images: [] },
  { title: '동화책 “귀신을 데려오면 어떡해”', client: '지역 패키지 디자인', period: '2025.11.21', type: ['Illust', 'Edit', 'Package'], mode: 'individual',
    overview: [], work: [], team: '디자이너 1명 (개인 프로젝트)',
    embeds: [{ kind: 'doc', src: 'https://drive.google.com/file/d/1eo2LWE0Br3-QVVoTrzPLmeCtY6aoh60b/preview', label: '동화책 미리보기' }], hero: '', images: ["p6-1.png"] },
  { title: '인생의 숙제 MV 콘티, 스토리보드', client: '밴드 Route49', period: '2026.11.01', type: ['Youtube', 'Branding', 'Promotion'], mode: 'team', contrib: 60,
    overview: ['인생의 숙제에 지친 사람들을 위로하고자 하는 밴드 Route49의 ‘인생의 숙제’ 뮤직비디오 제작 프로젝트입니다.',
      '기대효과: 각자의 자리에서 진로·시험·취업이라는 인생의 숙제에 지친 시청자가 세 인물에게 자신을 비춰보며 공감하고, “나만 힘든 게 아니구나”, “잠깐 내려놓고 좋아하는 걸 해도 괜찮다”는 위로와 다시 나아갈 힘을 얻습니다.'],
    work: ['로고 작업', '스토리보드, 콘티 작업', '일촬표 및 기획안 작성'],
    embeds: [{ kind: 'video', src: 'https://www.youtube.com/embed/4F_X3dLXkB8?rel=0', label: 'Music Video' }, { kind: 'doc', src: 'https://docs.google.com/spreadsheets/d/1_CmduQThsRIyLxW2fSbYEkdzSQZrtB_OlKvO3NTR8b8/preview?gid=462828785', label: '일촬표 · 기획안' }], hero: '', images: ["p7-1.jpg", "p7-2.png", "p7-3.png"] },
  { title: 'And Our love · Eighteen Eighteen (에이틴 에이틴)', client: 'Eighteen Eighteen', period: '2023.07.23', type: ['Youtube', 'Edit'], mode: 'team', contrib: 25,
    awards: '2023 경산 홍보 동영상 우수상', overview: [], work: ['비하인드 촬영 담당'], team: '촬영 2명 · 배우 2명 · 편집 3명 · 비하인드 촬영 3명',
    embeds: [{ kind: 'video', src: 'https://www.youtube.com/embed/eivYxqPdpbI?rel=0', label: 'Video' }], thumb: 'p8-1.jpg', hero: '', images: [] },
  { title: '만약, 안했었더라면.', client: '', period: '', type: ['Video', 'Youtube'],
    overview: [], work: [],
    embeds: [{ kind: 'video', src: 'https://www.youtube.com/embed/EieoLZel278?rel=0', label: '만약, 안했었더라면.' }], thumb: 'p10-1.jpg', hero: '', images: [] },
];


/* 링크 아이콘 (동그라미 버튼 안에 들어가는 기호) */
function linkIcon(href) {
  if (/figma\.com/.test(href)) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h3v6H9a3 3 0 0 1 0-6z"/><path d="M12 3h3a3 3 0 0 1 0 6h-3z"/><path d="M9 9h3v6H9a3 3 0 0 1 0-6z"/><circle cx="15" cy="12" r="3"/><path d="M6 18a3 3 0 0 0 6 0v-3H9a3 3 0 0 0-3 3z"/></svg>';
  if (/instagram\.com/.test(href)) return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>';
  if (/youtu/.test(href)) return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8.5C3 6.6 4.6 5 6.5 5h11C19.4 5 21 6.6 21 8.5v7c0 1.9-1.6 3.5-3.5 3.5h-11C4.6 19 3 17.4 3 15.5z"/><path d="M10 9l5 3-5 3z" fill="#2b2b2b"/></svg>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 16L16 8M9 8h7v7"/></svg>';
}

const detail = document.getElementById('detail');
const dInner = document.getElementById('dInner');
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let current = -1;

function render(i) {
  const p = PROJECTS[i], n = String(i + 1).padStart(2, '0');
  const prev = PROJECTS[(i + PROJECTS.length - 1) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
  const emb = (e, cls = '') => `<div class="d-embed ${e.kind} ${cls}"><iframe src="${esc(e.src)}" title="${esc(e.label)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
  const embeds = p.embeds || [];
  const heroEmb = !p.hero && embeds[0] && embeds[0].kind === 'video' ? embeds[0] : null;
  const restEmb = embeds.filter(e => e !== heroEmb);
  const media = src => /\.(mp4|webm)$/i.test(src) ? `<video src="${src}" autoplay muted loop playsinline></video>` : `<img src="${src}" alt="">`;
  const meta = [
    ...(p.client ? [['Client', esc(p.client)]] : []), ...(p.period ? [['Period', esc(p.period)]] : []),
    ['Type', p.type.map(esc).join(' · ')],
    ...(p.mode ? [['Participants', p.mode === 'individual' ? '개인 프로젝트' : '팀 프로젝트']] : []),
    ...(p.awards ? [['Awards', esc(p.awards)]] : []),
    ...(p.links ? [['Link', `<span class="icos">${p.links.map(l => `<a class="ico" href="${esc(l.href)}" target="_blank" rel="noopener" title="${esc(l.label)}" aria-label="${esc(l.label)} (새 탭)">${linkIcon(l.href)}</a>`).join('')}</span>`]] : [])
  ];
  dInner.innerHTML = `
    <div class="d-no d-a">PROJECT ${n}</div>
    <h2 class="d-title d-a">${esc(p.title)}</h2>
    ${p.contrib ? `<div class="d-contrib d-top d-a"><span>팀 기여도</span><b>${p.contrib}%</b><i style="--p:${p.contrib}%"></i></div>` : ''}
    <ul class="d-tags d-a">${p.type.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <dl class="d-meta d-a">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
    ${p.hero || heroEmb || !p.images.length ? `<div class="d-hero d-a">${p.hero ? media(p.hero) : heroEmb ? emb(heroEmb, 'fill') : '<span>대표 이미지 · 영상 준비 중</span>'}</div>` : ''}
    ${p.overview.length ? `<section class="d-sec d-a"><h4>프로젝트 개요</h4><div>${p.overview.map(t => `<p>${esc(t)}</p>`).join('')}</div></section>` : ''}
    ${p.work.length ? `<section class="d-sec d-a"><h4>주요 작업</h4><ul>${p.work.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
    ${p.team ? `<section class="d-sec d-a"><h4>팀 구성</h4><p>${esc(p.team)}</p></section>` : ''}
    ${restEmb.length ? `<section class="d-embeds d-a">${restEmb.map(e => `<figure>${emb(e)}<figcaption>${esc(e.label)}${e.kind === 'pdf' ? ` · <a href="${esc(e.src)}" target="_blank" rel="noopener">새 탭에서 열기 ↗</a>` : ''}</figcaption></figure>`).join('')}</section>` : ''}
    ${p.images.length ? `<div class="d-gallery d-a">${p.images.map(s => `<figure>${media(s)}</figure>`).join('')}</div>` : ''}
    ${(p.screens || []).map(g => `<section class="d-screens d-a"><div class="d-screens-head"><h4>${esc(g.title)}</h4><span>옆으로 넘겨 보기 →</span></div><div class="d-strip" tabindex="0" data-lenis-prevent aria-label="${esc(g.title)} (가로 스크롤)">${g.items.map((s, k) => `<figure><img src="${esc(s.src)}" alt="${esc(g.title)} · ${esc(s.cap)}" loading="lazy"><figcaption><b>${String(k + 1).padStart(2, '0')}</b>${esc(s.cap)}</figcaption></figure>`).join('')}</div></section>`).join('')}
    <nav class="d-nav d-a">
      <button data-go="${(i + PROJECTS.length - 1) % PROJECTS.length}"><small>← PREV</small>${esc(prev.title)}</button>
      <button class="nx" data-go="${(i + 1) % PROJECTS.length}"><small>NEXT →</small>${esc(next.title)}</button>
    </nav>`;
  dInner.querySelectorAll('[data-go]').forEach(b => b.onclick = () => swap(+b.dataset.go));
}

function reveal() {
  gsap.from('.d-a', { y: 50, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', delay: .35 });
}

function openProject(i, x = innerWidth / 2, y = innerHeight / 2, push = true) {
  current = i; render(i); detail.scrollTop = 0;
  detail.classList.add('open'); detail.setAttribute('aria-hidden', 'false');
  lenis.stop(); document.body.style.overflow = 'hidden';
  gsap.fromTo(detail, { clipPath: `circle(0px at ${x}px ${y}px)` },
    { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`, duration: 1, ease: 'power3.inOut' });
  reveal();
  if (push) history.pushState({ p: i }, '', '#p' + (i + 1));
}

function swap(i) {
  current = i;
  gsap.to(dInner, { opacity: 0, y: 20, duration: .25, onComplete: () => {
    render(i); detail.scrollTop = 0; gsap.set(dInner, { opacity: 1, y: 0 }); reveal();
    history.replaceState({ p: i }, '', '#p' + (i + 1));
  } });
}

function closeProject(push = true) {
  if (current < 0) return; current = -1;
  gsap.to(detail, { clipPath: `circle(0px at ${innerWidth / 2}px ${innerHeight / 2}px)`, duration: .8, ease: 'power3.inOut',
    onComplete: () => { detail.classList.remove('open'); detail.setAttribute('aria-hidden', 'true'); lenis.start(); document.body.style.overflow = ''; } });
  if (push && location.hash) history.pushState({}, '', location.pathname);
}

document.querySelectorAll('.card').forEach((card, i) =>
  card.addEventListener('click', e => openProject(i, e.clientX, e.clientY)));
document.getElementById('dClose').onclick = () => closeProject();
addEventListener('keydown', e => { if (e.key === 'Escape') closeProject(); });
addEventListener('popstate', () => {
  const m = location.hash.match(/^#p(\d+)$/);
  if (m && PROJECTS[m[1] - 1]) openProject(m[1] - 1, undefined, undefined, false); else closeProject(false);
});
{ const m = location.hash.match(/^#p(\d+)$/); if (m && PROJECTS[m[1] - 1]) openProject(m[1] - 1, undefined, undefined, false); }

/* 썸네일 = 상세페이지 첫 이미지 (16:9, 1920×1080 권장) */
const thumbOf = p => {
  if (p.thumb) return p.thumb;
  if (p.hero && !/\.(mp4|webm)$/i.test(p.hero)) return p.hero;
  if (p.images && p.images[0] && !/\.(mp4|webm)$/i.test(p.images[0])) return p.images[0];
  const yt = (p.embeds || []).map(e => e.src.match(/youtube\.com\/embed\/([\w-]+)/)).find(Boolean);
  return yt ? `https://img.youtube.com/vi/${yt[1]}/maxresdefault.jpg` : '';
};
document.querySelectorAll('.card').forEach((card, i) => {
  const src = thumbOf(PROJECTS[i]);
  if (!src) return;
  const img = new Image(); img.alt = ''; img.loading = 'lazy'; img.src = src;
  card.querySelector('.thumb').prepend(img);
});


/* 타이틀 획이 마우스를 따라 살짝 움직임 (도입부 이후) */
{
  const hero = document.getElementById('hero');
  let on = false;
  intro.call(() => { on = true; }, null, intro.duration());
  hero.addEventListener('pointermove', e => {
    if (!on) return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    pieces.forEach((p, i) => {
      const depth = 14 + (i % 4) * 7;
      gsap.to(p, { x: nx * depth, y: ny * depth * .6, duration: 1.1, ease: 'power3.out', overwrite: 'auto' });
    });
  });
  hero.addEventListener('pointerleave', () => { if (on) gsap.to(pieces, { x: 0, y: 0, duration: 1.4, ease: 'elastic.out(1, .6)' }); });
}


/* 연락처 박스: 글자 길이에 딱 맞게 가로를 맞춤 (형광 네모는 화살표 선 뒤에 깔려 있음) */
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => {
  const bg = document.getElementById('tagbg'), ts = document.querySelectorAll('g.tag text');
  let w = 0; ts.forEach(t => { w = Math.max(w, t.getBBox().width); });
  if (w > 0) bg.setAttribute('width', Math.ceil(w) + 19);
});


/* 프로젝트 분류 탭 */
{
  const tabs = document.querySelectorAll('.tab'), cards = [].slice.call(document.querySelectorAll('.card'));
  tabs.forEach(t => {
    const f = t.dataset.f;
    const n = f === 'all' ? cards.length : cards.filter(c => c.dataset.cat.split(' ').indexOf(f) >= 0).length;
    const s = document.createElement('small'); s.textContent = n; t.appendChild(s);
    t.addEventListener('click', () => {
      tabs.forEach(x => { x.classList.toggle('on', x === t); x.setAttribute('aria-selected', x === t); });
      const show = cards.filter(c => f === 'all' || c.dataset.cat.split(' ').indexOf(f) >= 0);
      cards.forEach(c => { c.hidden = show.indexOf(c) < 0; });
      gsap.fromTo(show, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .6, stagger: .06, ease: 'power3.out', overwrite: true });
      ScrollTrigger.refresh();
    });
  });
}

/* 스킬 목록은 항상 맨 위부터 */
addEventListener('load', () => { const l = document.querySelector('.sk-list'); if (l) l.scrollTop = 0; });


/* 가로 스크롤 화면 모음: 세로 휠도 가로로 넘김 (끝에 닿으면 페이지 스크롤로 넘어감) */
document.addEventListener('wheel', e => {
  const s = e.target.closest && e.target.closest('.d-strip');
  if (!s || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const max = s.scrollWidth - s.clientWidth;
  if ((e.deltaY > 0 && s.scrollLeft < max - 1) || (e.deltaY < 0 && s.scrollLeft > 0)) { s.scrollLeft += e.deltaY; e.preventDefault(); }
}, { passive: false });
