/* ── State ──────────────────────────────────────────────── */
let cur   = '0';
let prev  = null;
let op    = null;
let fresh = false;   // next digit press starts a new number

const mainEl = document.getElementById('main');
const exprEl = document.getElementById('expr');

/* ── Helpers ────────────────────────────────────────────── */
function fmt(n) {
  /* Avoid floating-point display artifacts like 0.30000000000000004 */
  let s = parseFloat(n.toPrecision(12)).toString();
  if (s.length > 14) s = parseFloat(n.toPrecision(9)).toString();
  return s;
}

function popAnim() {
  mainEl.classList.remove('pop');
  void mainEl.offsetWidth;           /* force reflow */
  mainEl.classList.add('pop');
}

function render() {
  /* Shrink font for long numbers */
  const len = cur.replace('-', '').length;
  mainEl.style.fontSize = len > 11 ? '26px' : len > 8 ? '34px' : '42px';
  mainEl.textContent = cur.length > 14
    ? parseFloat(cur).toExponential(6)
    : cur;
  exprEl.textContent = prev && op ? prev + ' ' + op : '\u00a0';
}

/* ── Input handlers ─────────────────────────────────────── */
function inputNum(v) {
  if (cur === 'Error') cur = '0';
  if (fresh) {
    cur   = v;
    fresh = false;
  } else {
    cur = cur === '0' ? v : (cur.length < 14 ? cur + v : cur);
  }
  popAnim();
  render();
}

function inputDot() {
  if (fresh) { cur = '0.'; fresh = false; }
  else if (!cur.includes('.')) cur += '.';
  render();
}

function inputOp(o) {
  if (cur === 'Error') return;
  if (prev && op && !fresh) compute(false);   /* chain operations */
  prev  = cur;
  op    = o;
  fresh = true;
  /* highlight active op button */
  document.querySelectorAll('.btn.op').forEach(b => {
    b.classList.toggle('active', b.dataset.op === o);
  });
  render();
}

function compute(final = true) {
  if (!prev || !op) return;
  const a = parseFloat(prev);
  const b = parseFloat(cur);
  let r;
  switch (op) {
    case '+': r = a + b; break;
    case '−': r = a - b; break;
    case '×': r = a * b; break;
    case '÷': r = b === 0 ? NaN : a / b; break;
  }
  if (final) {
    exprEl.textContent = prev + ' ' + op + ' ' + cur + ' =';
  }
  cur   = isNaN(r) ? 'Error' : fmt(r);
  prev  = null;
  op    = null;
  fresh = true;
  /* clear op highlights */
  document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  popAnim();
  render();
}

function clear() {
  cur   = '0';
  prev  = null;
  op    = null;
  fresh = false;
  document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  render();
}

function toggleSign() {
  if (cur === '0' || cur === 'Error') return;
  cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur;
  render();
}

function percent() {
  if (cur === 'Error') return;
  cur = fmt(parseFloat(cur) / 100);
  render();
}

function backspace() {
  if (fresh || cur === 'Error') return;
  cur = cur.length > 1 ? cur.slice(0, -1) : '0';
  render();
}

/* ── Mouse / touch clicks ───────────────────────────────── */
document.getElementById('calc').addEventListener('click', e => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  switch (action) {
    case 'num':   inputNum(btn.dataset.val); break;
    case 'dot':   inputDot();                break;
    case 'op':    inputOp(btn.dataset.op);   break;
    case 'eq':    compute();                 break;
    case 'clear': clear();                   break;
    case 'sign':  toggleSign();              break;
    case 'pct':   percent();                 break;
  }
});

/* ── Keyboard support ───────────────────────────────────── */
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') {
    inputNum(e.key);
  } else {
    switch (e.key) {
      case '.':         inputDot();    break;
      case '+':         inputOp('+'); break;
      case '-':         inputOp('−'); break;
      case '*':         inputOp('×'); break;
      case '/':         e.preventDefault(); inputOp('÷'); break;
      case 'Enter':
      case '=':         compute();     break;
      case 'Backspace': backspace();   break;
      case 'Escape':    clear();       break;
      case '%':         percent();     break;
    }
  }
});

/* ── Init ───────────────────────────────────────────────── */
render();
