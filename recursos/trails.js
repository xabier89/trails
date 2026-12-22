// Movimiento e interacción de la web de TRAILS. Sin librerías.
// Los textos que cambian vienen al final de cada página, en <script id="textos">.
const TXT = JSON.parse(document.getElementById('textos').textContent);
const CAPTURAS = document.querySelector('.shot img')?.getAttribute('src').replace(/\/[^/]*$/, '');

class Pagina {
  state = { c: false, s: false, t: false, tab: 'guardar', menu: false };
  T = [];
  constructor() {
    try {
      this.state.tema = localStorage.getItem('trails-tema') || 'claro';
    } catch {}
    this.enlaza();
    this.pinta0();
    this.desplegables();
    this.menuIdiomas();
    this.vida();
    this.mq = matchMedia('(prefers-reduced-motion: reduce)');
    if (this.root && this.root.querySelector('[data-ini]')) {
      if (this.mq.matches) this.setState({ c: true, s: true });
      else {
        this.T.push(setTimeout(() => this.tog('c', true), 900));
        this.T.push(setTimeout(() => this.tog('s', true), 1700));
      }
      this.onS = () => this.mide();
      this.tabAntes = this.state.tab;
      this.onR = () => {
        this.traza();
        this.pildora();
      };
      window.addEventListener('scroll', this.onS, { passive: true, capture: true });
      window.addEventListener('resize', this.onR);
      if (window.ResizeObserver) {
        this.ro = new ResizeObserver(this.onR);
        this.ro.observe(this.root);
      }
      this.traza();
    }
  }
  // Lo que está más abajo aparece al llegar a ello.
  vida() {
    const r = this.root,
      mq = matchMedia('(prefers-reduced-motion: reduce)');
    if (!r) return;
    this.mq = mq;
    this.pildora();
    const arte = r.querySelectorAll('.art,.fring');
    if (!window.IntersectionObserver) {
      arte.forEach(e => e.setAttribute('data-vis', ''));
      return;
    }
    this.io = new IntersectionObserver(l => l.forEach(x => x.target.toggleAttribute('data-vis', x.isIntersecting)));
    arte.forEach(e => this.io.observe(e));
    if (mq.matches || !this.scrolla()) return;
    const pon = (q, v) =>
      r.querySelectorAll(q).forEach(e => {
        if (e.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        e.setAttribute('data-rv', v);
        const n = [...e.parentNode.children].indexOf(e);
        if (e.matches('.card,.facts li,.hojas li,.noes li')) e.style.setProperty('--d', (n % 3) * 0.09 + 's');
        this.io2.observe(e);
      });
    this.io2 = new IntersectionObserver(
      l =>
        l.forEach(x => {
          if (x.isIntersecting || x.boundingClientRect.top < 0) {
            x.target.setAttribute('data-ver', '');
            this.io2.unobserve(x.target);
          }
        }),
      { rootMargin: '0px 0px -60px 0px' },
    );
    pon('.sec h2,.sec h2+.lead,.card,.hojas li,.noes li,.facts li,.faq details,.ind,.fin .act,.pv .art,.docu .blk', 's');
    pon('.shot', 'z');
    pon('.vias tr', 'f');
    r.setAttribute('data-anim', '');
  }
  scrolla() {
    return this.root && this.root.getBoundingClientRect().height - window.innerHeight > 60;
  }
  pildora() {
    const t = this.tabs;
    if (!t) return;
    const o = t.querySelector('.tab.on'),
      p = t.querySelector('.pill');
    if (!o || !p) return;
    p.style.width = o.offsetWidth + 'px';
    p.style.transform = 'translate(' + o.offsetLeft + 'px,' + o.offsetTop + 'px)';
    t.setAttribute('data-pill', '');
    if (t.scrollWidth > t.clientWidth + 2) t.scrollTo({ left: o.offsetLeft - 24, behavior: this.mq && this.mq.matches ? 'auto' : 'smooth' });
  }
  // Después de cada cambio: mueve la pastilla lima y desliza la captura.
  despues() {
    this.pildora();
    if (this.len && this.rail) this.riel(this.root, this.rail);
    if (this.tabAntes !== undefined && this.tabAntes !== this.state.tab && !this.mq.matches)
      [this.img, this.imgM].forEach(
        r =>
          r &&
          r.animate &&
          r.animate(
            [
              { opacity: 0, transform: 'translateX(' + (this.dir === -1 ? -46 : 46) + 'px)' },
              { opacity: 1, transform: 'none' },
            ],
            { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
          ),
      );
    this.tabAntes = this.state.tab;
  }
  tog(k, v) {
    const on = v === undefined ? !this.state[k] : v;
    if (v && this.state[k]) return;
    const go = on && !(this.mq && this.mq.matches);
    this.setState({ [k]: on, ['g' + k]: go });
    if (go) this.T.push(setTimeout(() => this.setState({ ['g' + k]: false }), 2700));
  }
  // El camino de la página: sale del punto lima de la portada, cruza entre secciones y termina en el punto del logo del final.
  traza() {
    const r = this.root,
      s = this.rail;
    if (!r || !s) return;
    const W = r.clientWidth;
    if (W < 1240) {
      this.len = 0;
      return;
    }
    const b = r.getBoundingClientRect(),
      k = b.width / W || 1,
      at = e => {
        const q = e.getBoundingClientRect();
        return [(q.left + q.width / 2 - b.left) / k, (q.top + q.height / 2 - b.top) / k];
      };
    const ini = r.querySelector('[data-ini]'),
      fin = r.querySelector('[data-fin]');
    if (!ini || !fin) return;
    const a = at(ini),
      z = at(fin),
      m = (W - 1120) / 2,
      XL = Math.max(30, m - 72),
      X = { L: XL, R: W - XL };
    let x = a[0];
    const p = [a];
    r.querySelectorAll('[data-cross]').forEach(e => {
      const y = (e.getBoundingClientRect().top - b.top) / k + 60,
        n = X[e.dataset.cross];
      p.push([x, y], [n, y]);
      x = n;
    });
    p.push([x, z[1]], z);
    let d = 'M' + p[0].join(' ');
    for (let i = 1; i < p.length - 1; i++) {
      const [u, v, w] = [p[i - 1], p[i], p[i + 1]],
        l1 = Math.hypot(v[0] - u[0], v[1] - u[1]),
        l2 = Math.hypot(w[0] - v[0], w[1] - v[1]),
        R = Math.min(74, l1 / 2, l2 / 2),
        e = [v[0] - ((v[0] - u[0]) / l1) * R, v[1] - ((v[1] - u[1]) / l1) * R],
        f = [v[0] + ((w[0] - v[0]) / l2) * R, v[1] + ((w[1] - v[1]) / l2) * R],
        c = (v[0] - u[0]) * (w[1] - v[1]) - (v[1] - u[1]) * (w[0] - v[0]);
      d += 'L' + e.join(' ') + 'A' + R + ' ' + R + ' 0 0 ' + (c > 0 ? 1 : 0) + ' ' + f.join(' ');
    }
    d += 'L' + z.join(' ');
    this.riel(r, s, b, k);
    this.pd = s.querySelector('[data-r=d]');
    this.ps = s.querySelector('[data-r=s]');
    if (d === this.d) return this.mide();
    this.d = d;
    this.pc = s.querySelector('[data-r=c]');
    this.pc.setAttribute('d', d);
    this.pd.setAttribute('d', d);
    this.ps.setAttribute('d', d);
    this.len = this.ps.getTotalLength();
    this.ys = [];
    for (let l = 0; l <= this.len; l += 10) this.ys.push(this.ps.getPointAtLength(l).y);
    this.cur = undefined;
    this.mide();
  }
  // El camino toma el color que pide cada sección.
  riel(r, s, b, k) {
    b = b || r.getBoundingClientRect();
    k = k || b.width / r.clientWidth || 1;
    const g = s.querySelector('#riel'),
      H = b.height / k,
      st = [...g.children];
    while (st.length < 20) st.push(g.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'stop')));
    g.setAttribute('y2', H);
    let n = 0;
    r.querySelectorAll('main>section').forEach(e => {
      const q = e.getBoundingClientRect(),
        cs = getComputedStyle(e),
        c = (cs.getPropertyValue('--riel') || cs.getPropertyValue('--trk')).trim();
      [q.top, q.bottom].forEach(y => {
        if (st[n]) {
          st[n].setAttribute('offset', (y - b.top) / k / H);
          st[n].setAttribute('stop-color', c);
          n++;
        }
      });
    });
    for (let c = n ? st[n - 1].getAttribute('stop-color') : '#1FA37A'; n < st.length; n++) {
      st[n].setAttribute('offset', 1);
      st[n].setAttribute('stop-color', c);
    }
  }
  mide() {
    if (!this.len) return;
    const b = this.root.getBoundingClientRect(),
      vh = window.innerHeight,
      max = b.height - vh;
    let L = this.len;
    if (max > 60) {
      const y = -b.top,
        f = Math.min(1, Math.max(0, y / max));
      if (f <= 0.002) L = 0;
      else if (f < 0.995) {
        const t = y + vh * (0.45 + 0.35 * f);
        let i = this.ys.findIndex(v => v > t);
        L = i < 0 ? this.len : Math.max(0, i - 1) * 10;
      }
    }
    this.meta = L;
    if (this.cur === undefined || this.mq.matches) {
      this.cur = L;
      this.pinta();
    } else if (!this.anda) {
      this.anda = true;
      this.raf = requestAnimationFrame(() => this.paso());
    }
  }
  paso() {
    const d = this.meta - this.cur;
    if (Math.abs(d) < 0.6) {
      this.cur = this.meta;
      this.anda = false;
      this.vel = 0;
      this.pinta();
      return;
    }
    const v = Math.sign(d) * Math.min(Math.abs(d) * 0.12, 90);
    this.vel = v;
    this.cur += v;
    this.pinta();
    this.raf = requestAnimationFrame(() => this.paso());
  }
  pinta() {
    const q = this.ps.getPointAtLength(this.cur),
      f = this.cur / this.len,
      b = this.ball;
    this.ps.setAttribute('stroke-dasharray', this.cur + ' ' + (this.len + 50));
    const e = Math.min(260, Math.max(0, (this.vel || 0) * 9), this.cur);
    this.pc.setAttribute('stroke-dasharray', e < 8 ? '0 99999' : '0 ' + (this.cur - e) + ' ' + e + ' 99999');
    this.root.toggleAttribute('data-llega', this.len - this.cur < 2);
    b.style.opacity = 1;
    b.style.transform = 'translate(' + q.x + 'px,' + q.y + 'px)';
    b.querySelector('[data-r=b]').setAttribute('r', 12 + 4 * Math.max(0, f * 10 - 9));
    b.querySelector('[data-r=h]').style.opacity = this.cur < 130 || this.len - this.cur < 150 ? 0 : 1;
  }
  pasa(n) {
    const o = ['guardar', 'inicio', 'leer', 'colecciones'];
    this.dir = n;
    this.setState({ tab: o[(o.indexOf(this.state.tab) + n + 4) % 4] });
  }
  // Todo lo que la página necesita saber según el estado. Las plantillas lo usan con data-clase, data-si, data-txt, data-atr y data-clic.
  valores() {
    const s = this.state,
      osc = s.tema === 'oscuro',
      captura = tipo => `${CAPTURAS}/${tipo}-${s.tab}-${osc ? 'oscuro' : 'claro'}.webp`;
    const ia = k => ({
      on: s[k],
      off: !s[k],
      cls: s[k] ? (s['g' + k] ? 'on yendo' : 'on') : 'no',
      go: s['g' + k] ? 'go' : '',
      fin: !s['g' + k],
      txt: s['g' + k] ? TXT['guardando'] : TXT['en-trails'],
      tog: () => this.tog(k),
    });
    const pestana = k => ({ on: s.tab === k, cls: s.tab === k ? 'on' : '', go: () => this.setState({ tab: k }) });
    return {
      c: ia('c'), // ChatGPT
      s: ia('s'), // Claude
      t: ia('t'), // Gemini
      t_guardar: pestana('guardar'),
      t_inicio: pestana('inicio'),
      t_leer: pestana('leer'),
      t_colecciones: pestana('colecciones'),
      captura: captura('pc'),
      capturaMovil: captura('movil'),
      capturaAlt: TXT['captura-' + s.tab],
      ant: () => this.pasa(-1),
      sig: () => this.pasa(1),
      claro: !osc,
      oscuro: osc,
      temaTxt: osc ? TXT['modo-claro'] : TXT['modo-oscuro'],
      tema: () => {
        const tema = osc ? 'claro' : 'oscuro';
        try {
          localStorage.setItem('trails-tema', tema);
        } catch {}
        this.setState({ tema });
      },
      menu: () => this.setState({ menu: !s.menu }),
      abierto: s.menu,
    };
  }

  // ---------- Conexión entre el estado y el HTML ----------
  enlaza() {
    this.v = this.valores();
    document.querySelectorAll('[data-ref]').forEach(e => (this[e.dataset.ref] = e));
    document.querySelectorAll('[data-clic]').forEach(e => e.addEventListener('click', ev => this.busca(e.dataset.clic)(ev)));
    // De cada clase que cambia se guarda la parte fija
    this.clases = [...document.querySelectorAll('[data-clase]')].map(e => {
      const variable = ['on', 'no', 'go', 'yendo'];
      return [e, (e.getAttribute('class') || '').split(' ').filter(c => c && !variable.includes(c)).join(' ')];
    });
  }
  busca(ruta) {
    return ruta.split('.').reduce((o, k) => o?.[k], this.v);
  }
  pinta0() {
    this.v = this.valores();
    this.root.classList.toggle('dark', this.state.tema === 'oscuro');
    this.clases.forEach(([e, fija]) => e.setAttribute('class', (fija + ' ' + this.busca(e.dataset.clase)).trim()));
    document.querySelectorAll('[data-si]').forEach(e => e.toggleAttribute('hidden', !this.busca(e.dataset.si)));
    document.querySelectorAll('[data-txt]').forEach(e => (e.textContent = this.busca(e.dataset.txt)));
    document.querySelectorAll('[data-atr]').forEach(e =>
      e.dataset.atr.split(' ').forEach(par => {
        const [atributo, ruta] = par.split(':'),
          valor = String(this.busca(ruta));
        if (e.getAttribute(atributo) !== valor) e.setAttribute(atributo, valor);
      }),
    );
  }
  setState(cambios) {
    Object.assign(this.state, cambios);
    this.pinta0();
    this.despues();
  }

  // En móvil, los textos largos se pliegan. En pantallas grandes está todo abierto.
  desplegables() {
    const movil = matchMedia('(max-width:860px)');
    const ajusta = () =>
      document.querySelectorAll('details[data-p]').forEach(e => {
        e.open = !movil.matches || e.dataset.p === '1';
        if (movil.matches) e.firstElementChild.removeAttribute('tabindex');
        else e.firstElementChild.setAttribute('tabindex', '-1');
      });
    ajusta();
    movil.addEventListener('change', ajusta);
  }

  menuIdiomas() {
    const d = document.querySelector('.idioma');
    if (!d) return;
    addEventListener('click', e => d.open && !d.contains(e.target) && (d.open = false));
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && d.open) {
        d.open = false;
        d.firstElementChild.focus();
      }
    });
    d.querySelectorAll('[data-idioma]').forEach(a =>
      a.addEventListener('click', () => {
        try {
          localStorage.setItem('trails-idioma', a.dataset.idioma);
        } catch {}
      }),
    );
  }
}

new Pagina();
