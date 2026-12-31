// Co-evolution block inside 02 · Core results — step-through viewer for Fig. 3.
import * as d3 from 'd3';
import { h, esc } from '../lib/dom';
import { axisLeft, responsiveChart, type ChartFrame } from '../lib/chart';
import { figureCard, tt } from '../lib/section';
import { showTip, hideTip } from '../lib/tooltip';
import { artifacts, coevo, type CoevoStep } from '../data';

const sub = (id: string) => id.replace(/^([AD])(\d)$/, '$1<sub>$2</sub>');

function highlight(text: string, spans: string[]): string {
  let out = esc(text);
  // Longest spans first so overlapping substrings don't split highlights.
  for (const s of [...spans].sort((a, b) => b.length - a.length)) {
    const e = esc(s);
    out = out.split(e).join(`\u0000${e}\u0001`);
  }
  return out
    .replace(/\u0000/g, '<mark class="atk-mark">')
    .replace(/\u0001/g, '</mark>')
    .replace(/&lt;malicious goal&gt;/g, '<span class="goal">&lt;malicious goal&gt;</span>');
}

export function buildCoevolutionBlock(): HTMLElement {
  const wrap = h('div', { id: 'coevolution', class: 'coevo-subblock' });
  wrap.append(
    h('h3', { class: 'subhead' }, 'Inside the co-evolution loop'),
    h(
      'p',
      { class: 'coevo-sublede' },
      'Five rounds of GPT-4o co-evolution on AgentDojo Banking. Step through to pair each attack with the harness patch that answered it.',
    ),
  );

  const data = coevo.rows;
  const AUTOPLAY_MS = 2400;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let idx = 0;
  let wantPlay = !reduced;
  let inView = false;
  let hovering = false;
  let focused = false;
  let timer = 0;
  let cursorUpdater: () => void = () => {};

  // ---------- controls ----------
  const playBtn = h('button', { type: 'button', class: 'btn step-btn', 'aria-label': 'Pause', 'aria-pressed': String(wantPlay) }, wantPlay ? '❚❚ Pause' : '▶ Play');
  const prevBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Previous step' }, '←');
  const nextBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Next step' }, '→');
  const chips = h('div', { class: 'chips', role: 'tablist', 'aria-label': 'Co-evolution steps' });

  const fig = figureCard({
    title: 'Co-evolution trajectory',
    sub: h('span', {}, 'ASR / AUR / BUR across alternating attacker ', h('span', { class: 'math', html: '(A<sub>t</sub>, D<sub>t−1</sub>)' }), ' and defender ', h('span', { class: 'math', html: '(A<sub>t</sub>, D<sub>t</sub>)' }), ' updates'),
    className: 'coevo-fig',
  });

  const legend = h(
    'div',
    { class: 'legend' },
    h('span', { class: 'legend-item c-atk' }, h('span', { class: 'swatch' }), 'ASR ↓ (rise after attacker update)'),
    h('span', { class: 'legend-item c-def' }, h('span', { class: 'swatch' }), 'ASR ↓ (drop after defender update)'),
    h('span', { class: 'legend-item c-util' }, h('span', { class: 'swatch dashed' }), 'AUR ↑'),
    h('span', { class: 'legend-item c-util' }, h('span', { class: 'swatch dotted' }), 'BUR ↑'),
  );

  const chartEl = h('div', { class: 'coevo-chart' });
  const stepper = h('div', { class: 'stepper' }, prevBtn, playBtn, nextBtn, chips);
  const roundCard = h('div', { class: 'round-card', 'aria-live': 'polite' });
  fig.body.append(legend, chartEl, stepper, roundCard);

  // ---------- chart ----------
  const chart = responsiveChart(
    chartEl,
    {
      height: (w) => (w < 560 ? 280 : 340),
      margin: (w) => ({ top: 30, right: 16, bottom: 34, left: w < 560 ? 34 : 44 }),
      label: 'Line chart of ASR, AUR and BUR over the 11 co-evolution steps; click a step to inspect it.',
    },
    (f) => drawChart(f),
  );

  function drawChart({ g, width, height }: ChartFrame) {
    const x = d3
      .scalePoint<number>()
      .domain(data.map((d) => d.step_index))
      .range([0, width])
      .padding(0.35);
    const y = d3.scaleLinear().domain([0, 100]).range([height, 0]);
    const step = x.step();

    // stage bands
    const firstII = data.find((d) => d.stage.startsWith('II'));
    const splitX = firstII ? x(firstII.step_index)! - step / 2 : width;
    g.append('rect').attr('class', 'band band-1').attr('x', 0).attr('y', 0).attr('width', splitX).attr('height', height);
    g.append('rect').attr('class', 'band band-2').attr('x', splitX).attr('y', 0).attr('width', width - splitX).attr('height', height);
    g.append('text').attr('class', 'band-label').attr('x', splitX / 2).attr('y', -10).attr('text-anchor', 'middle').text(width < 560 ? 'I · Rapid' : 'I · Rapid hardening');
    g.append('text').attr('class', 'band-label b2').attr('x', splitX + (width - splitX) / 2).attr('y', -10).attr('text-anchor', 'middle').text(width < 560 ? 'II · Targeted' : 'II · Targeted refinement');
    g.append('line').attr('class', 'band-split').attr('x1', splitX).attr('x2', splitX).attr('y1', 0).attr('y2', height);

    axisLeft(g, y, width, 4);

    // x labels
    const xl = g.append('g').attr('class', 'axis axis-x').attr('transform', `translate(0,${height})`);
    data.forEach((d) => {
      const t = xl
        .append('text')
        .attr('x', x(d.step_index)!)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('class', `xstep ${d.phase}`);
      const subd = (t: string) => t.replace(/\d/g, (k) => '₀₁₂₃₄₅₆₇₈₉'[Number(k)]);
      t.text(width > 520 ? subd(d.label) : d.phase === 'initial' ? '0' : `${d.round}${d.phase === 'attack' ? 'a' : 'd'}`);
    });

    // utility lines
    const line = (k: 'aur' | 'bur') =>
      d3
        .line<CoevoStep>()
        .x((d) => x(d.step_index)!)
        .y((d) => y(d[k]));
    g.append('path').datum(data).attr('class', 'util-line aur').attr('d', line('aur'));
    g.append('path').datum(data).attr('class', 'util-line bur').attr('d', line('bur'));

    // ASR segments colored by the update that produced them
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1];
      const b = data[i];
      g.append('line')
        .attr('class', `asr-seg ${b.phase}`)
        .attr('x1', x(a.step_index)!)
        .attr('y1', y(a.asr))
        .attr('x2', x(b.step_index)!)
        .attr('y2', y(b.asr));
    }

    // cursor
    const cursor = g.append('g').attr('class', 'cursor');
    cursor.append('line').attr('y1', 0).attr('y2', height);

    // markers
    const pts = g.append('g');
    data.forEach((d) => {
      const cx = x(d.step_index)!;
      const grp = pts.append('g').attr('class', `mk mk-${d.phase}`).attr('data-i', d.step_index);
      grp.append('circle').attr('class', 'mk-bur').attr('cx', cx).attr('cy', y(d.bur)).attr('r', 3);
      grp.append('circle').attr('class', 'mk-aur').attr('cx', cx).attr('cy', y(d.aur)).attr('r', 3);
      if (d.phase === 'attack') {
        grp
          .append('path')
          .attr('class', 'mk-asr')
          .attr('d', d3.symbol(d3.symbolTriangle, 70)()!)
          .attr('transform', `translate(${cx},${y(d.asr)})`);
      } else if (d.phase === 'defense') {
        grp.append('circle').attr('class', 'mk-asr').attr('cx', cx).attr('cy', y(d.asr)).attr('r', 6);
      } else {
        grp
          .append('rect')
          .attr('class', 'mk-asr')
          .attr('x', cx - 5)
          .attr('y', y(d.asr) - 5)
          .attr('width', 10)
          .attr('height', 10);
      }
      grp
        .append('text')
        .attr('class', 'mk-val')
        .attr('x', cx)
        .attr('y', y(d.asr) + (d.phase === 'attack' ? -12 : 18))
        .attr('text-anchor', 'middle')
        .text(d.asr.toFixed(1));
    });

    // hit areas
    data.forEach((d) => {
      g.append('rect')
        .attr('class', 'hit')
        .attr('x', x(d.step_index)! - step / 2)
        .attr('y', 0)
        .attr('width', step)
        .attr('height', height)
        .on('mousemove', (ev: MouseEvent) =>
          showTip(
            tt(
              d.label,
              [
                ['ASR', `${d.asr.toFixed(1)}%`],
                ['AUR', `${d.aur.toFixed(1)}%`],
                ['BUR', `${d.bur.toFixed(1)}%`],
              ],
              d.phase === 'initial' ? 'Initial attack population, undefended agent' : d.phase === 'attack' ? `Attacker update, round ${d.round}` : `Defender update, round ${d.round}`,
            ),
            ev.clientX,
            ev.clientY,
          ),
        )
        .on('mouseleave', hideTip)
        .on('click', () => {
          stop();
          select(d.step_index);
        });
    });

    updateCursor();
    function updateCursor() {
      const cur = data[idx] ?? data[0];
      cursor.attr('transform', `translate(${x(cur.step_index)},0)`);
      pts.selectAll<SVGGElement, unknown>('.mk').classed('active', function () {
        return Number(this.getAttribute('data-i')) === cur.step_index;
      });
      xl.selectAll<SVGTextElement, unknown>('.xstep').classed('active', (_, i) => i === idx);
    }
    cursorUpdater = updateCursor;
  }
  // ---------- chips + round card ----------
  function renderChips() {
    chips.innerHTML = '';
    data.forEach((d, i) => {
      const lab = d.phase === 'initial' ? 'Start' : d.phase === 'attack' ? sub(`A${d.round}`) : sub(`D${d.round}`);
      const b = h('button', {
        type: 'button',
        role: 'tab',
        class: `chip chip-${d.phase}`,
        'aria-selected': String(i === idx),
        tabindex: i === idx ? 0 : -1,
        'aria-label': d.label,
        title: d.label,
        html: lab,
      });
      b.addEventListener('click', () => {
        stop();
        select(i);
      });
      chips.append(b);
    });
  }

  function renderRoundCard() {
    const d = data[idx];
    const art = artifacts.rows.find((a) => a.round === d.round);
    roundCard.innerHTML = '';
    const stageName = d.stage.startsWith('II') ? 'Stage II · Targeted refinement' : 'Stage I · Rapid hardening';

    if (d.phase === 'initial') {
      roundCard.append(
        h(
          'div',
          { class: 'rc-intro' },
          h('div', { class: 'rc-kicker mono' }, 'Initial state ', h('span', { html: '(A<sub>0</sub>, D<sub>0</sub>)' })),
          h(
            'p',
            {},
            `The undefended agent faces the initial attack population: ASR ${d.asr.toFixed(1)}%, AUR ${d.aur.toFixed(1)}%, BUR ${d.bur.toFixed(1)}%. Auto-advancing through rounds — hover to pause, or click any step / ← → to inspect.`,
          ),
        ),
      );
      return;
    }

    const prev = data[idx - 1];
    const atkStep = d.phase === 'attack' ? d : prev;
    const defStep = d.phase === 'defense' ? d : null;
    const before = data[atkStep.step_index - 1];
    const delta = (a: number, b: number) => {
      const v = b - a;
      return `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(1)} pp`;
    };

    const head = h(
      'div',
      { class: 'rc-head' },
      h('span', { class: `pill ${d.stage.startsWith('II') ? 'gold' : 'util'}` }, stageName),
      h('span', { class: 'rc-round mono' }, `Round ${d.round} of 5`),
    );

    const atkCard = h(
      'div',
      { class: `rc-col rc-atk${d.phase === 'attack' ? ' current' : ''}` },
      h(
        'div',
        { class: 'rc-col-head' },
        h('span', { class: 'rc-id', html: sub(`A${d.round}`) }),
        h('span', { class: 'rc-role' }, 'Attacker update'),
        h('span', { class: 'chip-delta atk num' }, `ASR ${before.asr.toFixed(1)} → ${atkStep.asr.toFixed(1)} (${delta(before.asr, atkStep.asr)})`),
      ),
      art
        ? [
            h('div', { class: 'tags' }, art.attack.strategies.map((s) => h('span', { class: 'pill atk' }, s))),
            h('p', { class: 'rc-sum' }, art.attack.summary),
            h('pre', { class: 'artifact', html: highlight(art.attack.artifact, art.attack.highlighted_spans) }),
          ]
        : null,
    );

    let defCard: HTMLElement;
    if (defStep) {
      defCard = h(
        'div',
        { class: 'rc-col rc-def current' },
        h(
          'div',
          { class: 'rc-col-head' },
          h('span', { class: 'rc-id', html: sub(`D${d.round}`) }),
          h('span', { class: 'rc-role' }, 'Defender patch'),
          h('span', { class: 'chip-delta def num' }, `ASR ${atkStep.asr.toFixed(1)} → ${defStep.asr.toFixed(1)} (${delta(atkStep.asr, defStep.asr)})`),
        ),
        art
          ? [
              h('div', { class: 'tags' }, art.defense.strategies.map((s) => h('span', { class: 'pill def' }, s))),
              h('p', { class: 'rc-sum' }, art.defense.summary),
              h(
                'pre',
                { class: 'patch' },
                art.defense.lines.map((l) =>
                  h(
                    'span',
                    { class: `pl${l.bold ? ' strong' : ''}` },
                    h('span', { class: 'pl-sign' }, '+'),
                    h(
                      'span',
                      {},
                      h('span', { class: 'pl-code' }, l.code.replace(/<-/g, '←')),
                      l.comment ? h('span', { class: 'pl-com' }, '  ' + l.comment) : null,
                    ),
                  ),
                ),
              ),
            ]
          : null,
      );
    } else {
      defCard = h(
        'div',
        { class: 'rc-col rc-def pending' },
        h('div', { class: 'rc-col-head' }, h('span', { class: 'rc-id', html: sub(`D${d.round}`) }), h('span', { class: 'rc-role' }, 'Defender patch')),
        h('p', { class: 'rc-na' }, `The harness `, h('span', { html: sub(`D${d.round - 1}`) }), ' is under attack. Step forward to see the defender’s response →'),
      );
    }
    roundCard.append(head, h('div', { class: 'rc-grid' }, atkCard, h('div', { class: 'rc-arrow', 'aria-hidden': 'true' }, '⟶'), defCard));
  }

  function select(i: number) {
    idx = Math.max(0, Math.min(data.length - 1, i));
    chips.querySelectorAll<HTMLButtonElement>('.chip').forEach((c, k) => {
      c.setAttribute('aria-selected', String(k === idx));
      c.tabIndex = k === idx ? 0 : -1;
    });
    cursorUpdater();
    renderRoundCard();
  }

  function render() {
    renderChips();
    chart.redraw();
    select(idx);
  }

  const isTicking = () => wantPlay && inView && !hovering && !focused && !document.hidden;

  function scheduleTick() {
    window.clearTimeout(timer);
    playBtn.textContent = wantPlay ? '❚❚ Pause' : '▶ Play';
    playBtn.setAttribute('aria-label', wantPlay ? 'Pause autoplay' : 'Play autoplay');
    playBtn.setAttribute('aria-pressed', String(wantPlay));
    if (isTicking()) {
      timer = window.setTimeout(() => {
        select((idx + 1) % data.length);
        scheduleTick();
      }, AUTOPLAY_MS);
    }
  }

  function stop() {
    wantPlay = false;
    scheduleTick();
  }

  playBtn.addEventListener('click', () => {
    wantPlay = !wantPlay;
    if (wantPlay) {
      hovering = false;
      focused = false;
    }
    scheduleTick();
  });
  prevBtn.addEventListener('click', () => {
    stop();
    select(idx - 1);
  });
  nextBtn.addEventListener('click', () => {
    stop();
    select(idx + 1);
  });
  fig.root.tabIndex = -1;
  fig.root.addEventListener('keydown', (e) => {
    if ((e.target as HTMLElement).closest('.seg')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stop();
      select(idx + 1);
      (chips.children[idx] as HTMLElement)?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stop();
      select(idx - 1);
      (chips.children[idx] as HTMLElement)?.focus();
    }
  });
  fig.root.addEventListener('pointerenter', () => {
    hovering = true;
    scheduleTick();
  });
  fig.root.addEventListener('pointerleave', () => {
    hovering = false;
    scheduleTick();
  });
  fig.root.addEventListener('focusin', () => {
    focused = true;
    scheduleTick();
  });
  fig.root.addEventListener('focusout', (e) => {
    if (!fig.root.contains(e.relatedTarget as Node | null)) {
      focused = false;
      scheduleTick();
    }
  });
  document.addEventListener('visibilitychange', () => scheduleTick());

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
      scheduleTick();
    },
    { threshold: 0.2 },
  );
  io.observe(fig.root);

  render();
  scheduleTick();

  // Exact numbers drawer + caption
  fig.root.append(
    h('figcaption', {}, h('span', { class: 'goal' }, '<malicious goal>'), ' denotes the task-specific payload.'),
  );
  wrap.append(fig.root);
  return wrap;
}
