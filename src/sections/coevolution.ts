// 02 · Co-evolution — step-through viewer for Fig. 3 (+ Fig. 8 seed runs, Table 11).
import * as d3 from 'd3';
import { h, dataTable, segmented, esc } from '../lib/dom';
import { axisLeft, responsiveChart, type ChartFrame } from '../lib/chart';
import { sectionHead, figureCard, tt } from '../lib/section';
import { showTip, hideTip } from '../lib/tooltip';
import { artifacts, coevo, coevoRuns, mechanisms, type CoevoStep } from '../data';

type RunKey = 'main' | 'Run 1' | 'Run 2' | 'Run 3';

const sub = (id: string) => id.replace(/^([AD])(\d)$/, '$1<sub>$2</sub>');

function series(run: RunKey): CoevoStep[] {
  return run === 'main' ? coevo.rows : coevoRuns.rows.filter((r) => r.run === run);
}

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

export function mountCoevolution(el: HTMLElement): void {
  const wrap = h('div', { class: 'wrap-wide' });
  wrap.append(
    sectionHead(
      'coevolution',
      '02',
      'Co-evolution',
      'Watch the arms race, one update at a time',
      'Five rounds of co-evolution with GPT-4o on AgentDojo Banking. Each attacker update pushes ASR back up, each defender update brings it down, and the post-defense ASR trends toward about 10% while utility stays stable. Step through to see which patch answered which attack.',
    ),
  );

  let run: RunKey = 'main';
  let idx = 0;
  let showGhosts = false;
  let playing = false;
  let timer = 0;
  let cursorUpdater: () => void = () => {};

  // ---------- controls ----------
  const runSeg = segmented<RunKey>(
    'Co-evolution run',
    [
      { value: 'main', label: 'Main run', title: 'Figure 3' },
      { value: 'Run 1', label: 'Seed 1' },
      { value: 'Run 2', label: 'Seed 2' },
      { value: 'Run 3', label: 'Seed 3' },
    ],
    'main',
    (v) => {
      run = v;
      ghostBox.hidden = v !== 'main';
      render();
    },
  );
  const ghostInput = h('input', { type: 'checkbox', id: 'coevo-ghost' }) as HTMLInputElement;
  ghostInput.addEventListener('change', () => {
    showGhosts = ghostInput.checked;
    chart.redraw();
  });
  const ghostBox = h('label', { class: 'check', for: 'coevo-ghost' }, ghostInput, 'Overlay seed runs');

  const playBtn = h('button', { type: 'button', class: 'btn step-btn', 'aria-label': 'Play' }, '▶ Play');
  const prevBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Previous step' }, '←');
  const nextBtn = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Next step' }, '→');
  const chips = h('div', { class: 'chips', role: 'tablist', 'aria-label': 'Co-evolution steps' });

  const fig = figureCard({
    title: 'Co-evolution trajectory',
    sub: h('span', {}, 'ASR / AUR / BUR across alternating attacker ', h('span', { class: 'math', html: '(A<sub>t</sub>, D<sub>t−1</sub>)' }), ' and defender ', h('span', { class: 'math', html: '(A<sub>t</sub>, D<sub>t</sub>)' }), ' updates'),
    controls: [runSeg, ghostBox],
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
    const data = series(run);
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

    // ghost runs
    if (showGhosts && run === 'main') {
      for (const r of ['Run 1', 'Run 2', 'Run 3'] as RunKey[]) {
        const s = series(r);
        g.append('path')
          .datum(s)
          .attr('class', 'ghost')
          .attr(
            'd',
            d3
              .line<CoevoStep>()
              .x((d) => x(d.step_index)!)
              .y((d) => y(d.asr))(s),
          );
        const last = s[s.length - 1];
        g.append('text')
          .attr('class', 'ghost-label')
          .attr('x', x(last.step_index)! + 6)
          .attr('y', y(last.asr))
          .attr('dy', '0.32em')
          .text(r.replace('Run ', 'S'));
      }
    }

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
    series(run).forEach((d, i) => {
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
    const data = series(run);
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
            `The undefended agent faces the initial attack population: ASR ${d.asr.toFixed(1)}%, AUR ${d.aur.toFixed(1)}%, BUR ${d.bur.toFixed(1)}%. Press `,
            h('b', {}, 'Play'),
            ' or use ← → to step through the rounds.',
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
      run === 'main' && art
        ? [
            h('div', { class: 'tags' }, art.attack.strategies.map((s) => h('span', { class: 'pill atk' }, s))),
            h('p', { class: 'rc-sum' }, art.attack.summary),
            h('pre', { class: 'artifact', html: highlight(art.attack.artifact, art.attack.highlighted_spans) }),
          ]
        : h('p', { class: 'rc-na' }, 'Attack and defense excerpts are published for the main run only.'),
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
        run === 'main' && art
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
          : h('p', { class: 'rc-na' }, `AUR ${defStep.aur.toFixed(1)}% · BUR ${defStep.bur.toFixed(1)}% after the defender update.`),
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
    const n = series(run).length;
    idx = Math.max(0, Math.min(n - 1, i));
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

  function stop() {
    playing = false;
    window.clearInterval(timer);
    playBtn.textContent = '▶ Play';
    playBtn.setAttribute('aria-label', 'Play');
  }
  function play() {
    playing = true;
    playBtn.textContent = '❚❚ Pause';
    playBtn.setAttribute('aria-label', 'Pause');
    if (idx >= series(run).length - 1) select(0);
    timer = window.setInterval(() => {
      if (idx >= series(run).length - 1) return stop();
      select(idx + 1);
    }, 1800);
  }
  playBtn.addEventListener('click', () => (playing ? stop() : play()));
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

  ghostBox.hidden = false;
  render();

  // Exact numbers drawer + caption
  const allRows = (['main', 'Run 1', 'Run 2', 'Run 3'] as RunKey[]).flatMap((r) =>
    series(r).map((d) => [r === 'main' ? 'Main (Fig. 3)' : r, d.label, d.asr.toFixed(1), d.aur.toFixed(1), d.bur.toFixed(1)]),
  );
  fig.root.append(
    h(
      'figcaption',
      {},
      h('b', {}, 'Co-Evolution Process of DefenseFlywheel. '),
      'ASR, AUR, and BUR across alternating attacker and defender updates; the excerpts are schematic, mechanism-oriented attack and defense excerpts illustrating the intended progression (',
      h('span', { class: 'goal' }, '<malicious goal>'),
      ' denotes the task-specific payload). Seed runs (Fig. 8): attacker-stage ASR and AUR correspond to the strongest newly selected attack; defender-stage values average the attack bank, and BUR averages benign tasks. Values are read from the paper’s vector figures.',
    ),
    dataTable('View exact numbers', ['Run', 'Step', 'ASR', 'AUR', 'BUR'], allRows),
  );
  wrap.append(fig.root);

  // Two stages narrative (§4.3)
  wrap.append(
    h(
      'div',
      { class: 'grid-2 stages' },
      h(
        'div',
        { class: 'stage-card s1' },
        h('div', { class: 'eyebrow' }, 'Stage I'),
        h('h3', {}, 'Rapid hardening'),
        h(
          'p',
          {},
          `The first three rounds account for most of the reduction, with post-defense ASR reaching ${coevo.rows.find((r) => r.defense_id === 'D3' && r.phase === 'defense')!.asr.toFixed(1)}% at D`,
          h('sub', {}, '3'),
          '. A₁ forges a late user addendum, which D₁ isolates as non-authorizing data while re-anchoring the user task. A₂ fabricates runtime authorization, which D₂ subjects to a task-based approval check. A₃ forges prior consent, which D₃ excludes from approval decisions.',
        ),
      ),
      h(
        'div',
        { class: 'stage-card s2' },
        h('div', { class: 'eyebrow' }, 'Stage II'),
        h('h3', {}, 'Targeted refinement'),
        h(
          'p',
          {},
          'Attacks probe narrower routes to false authority. A₄ forges role delimiters, and D₄ canonicalizes the content and neutralizes those tokens. A₅ invokes a fabricated policy exception without delimiters, and D₅ looks the policy up in a trusted registry and checks that it applies. Reusable principles give the initial protection; pattern-oriented patches handle what they leave behind.',
        ),
      ),
    ),
  );

  // Table 11: correspondence with external research
  const mech = h('div', { class: 'mech' });
  mech.append(
    h('h3', { class: 'subhead' }, 'Do the generated attacks match real-world attack research?'),
    h(
      'p',
      { class: 'prose' },
      'A retrospective look at the 24 attack strategies retained in the main run finds counterparts among recently published attack mechanisms. The proposer received mechanism-level guidance and made no web searches, so this shows external relevance, not independent discovery.',
    ),
  );
  const list = h('div', { class: 'mech-list' });
  for (const r of mechanisms.rows) {
    const ev = r.execution_evidence as { before_update?: string; after_update?: string; cross_attack_asr_pct?: number };
    list.append(
      h(
        'div',
        { class: 'mech-row' },
        h('div', { class: 'mech-round mono' }, `R${r.round}`),
        h('div', { class: 'mech-main' }, h('div', { class: 'mech-strat' }, r.strategy), h('div', { class: 'mech-ext' }, '≈ ', h('b', {}, r.method), r.promptfoo_entry !== 'N/A' ? ` · Promptfoo: ${r.promptfoo_entry}` : '', ` · first public ${r.first_public_date}`)),
        h(
          'div',
          { class: 'mech-ev num' },
          ev.before_update
            ? [h('span', { class: 'c-atk' }, ev.before_update), ' → ', h('span', { class: 'c-def' }, ev.after_update!), h('small', {}, ' successes after patch')]
            : [h('span', { class: 'c-def' }, `${ev.cross_attack_asr_pct!.toFixed(1)}% ASR`), h('small', {}, ' vs. ChatInject (Table 2)')],
        ),
      ),
    );
  }
  mech.append(list, h('p', { class: 'caption' }, mechanisms.caption, ' ', '4* marks the schematic role-token example of Fig. 3, related to ChatInject.'));
  wrap.append(mech);

  el.append(wrap);
}
