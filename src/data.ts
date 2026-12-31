// Single source of truth: every number on the page comes from content/data/*.json
// (extracted verbatim from the manuscript by the content pipeline).
import table01 from '../content/data/table01_main_banking.json';
import fig03 from '../content/data/fig03_coevolution_main.json';
import fig03art from '../content/data/fig03_coevolution_artifacts.json';
import fig08 from '../content/data/fig08_supplementary_coevolution_runs.json';
import table02 from '../content/data/table02_cross_attack.json';
import table03 from '../content/data/table03_table12_cross_scenario.json';
import table04 from '../content/data/table04_fig09_cross_model.json';
import fig04a from '../content/data/fig04a_ablation_harness_vs_prompt.json';
import fig04b from '../content/data/fig04b_ablation_coarse_to_fine.json';
import fig04c from '../content/data/fig04c_ablation_replay_augmentation.json';
import fig04d from '../content/data/fig04d_ablation_patch_dag.json';
import fig04e from '../content/data/fig04e_ablation_coevolution_fixed_bank.json';
import table05 from '../content/data/table05_openclaw_dtap.json';
import table06 from '../content/data/table06_fig06a_evolution_cost.json';
import table07 from '../content/data/table07_fig06b_deployment_overhead.json';
import table08 from '../content/data/table08_openclaw_coevolution.json';
import table09 from '../content/data/table09_openclaw_payment_audit.json';
import table10 from '../content/data/table10_fig05_fig07_wasp.json';
import table11 from '../content/data/table11_attack_mechanism_correspondence.json';
import table13 from '../content/data/table13_gray_swan_transfer.json';
import contracts from '../content/data/proposer_contracts.json';

export interface Metrics {
  asr: number;
  aur: number;
  bur: number;
}

export interface MainRow {
  defense: string;
  table_label: string;
  family: string;
  on_pareto_frontier_asr_bur: boolean;
  models: Record<string, Metrics>;
  overall_asr: number;
  overall_aur: number;
  overall_bur: number;
}

export const OURS = 'DefenseFlywheel';
export const isOurs = (name: string) => name === OURS || /def-?fly ?wheel/i.test(name);

export const main = table01 as unknown as {
  caption: string;
  figure_caption: string;
  evaluation_protocol: { models: string[]; attack_bank: string };
  rows: MainRow[];
};

export interface CoevoStep {
  step_index: number;
  label: string;
  round: number;
  phase: 'initial' | 'attack' | 'defense';
  stage: string;
  attack_id?: string;
  defense_id?: string;
  asr: number;
  aur: number;
  bur: number;
}
export const coevo = fig03 as unknown as { caption: string; rows: CoevoStep[] };
export const coevoRuns = fig08 as unknown as { caption: string; rows: (CoevoStep & { run: string })[] };

export interface Artifact {
  round: number;
  stage: string;
  attack: { id: string; strategies: string[]; artifact: string; highlighted_spans: string[]; summary: string };
  defense: { id: string; strategies: string[]; lines: { code: string; comment: string; bold: boolean }[]; summary: string };
}
export const artifacts = fig03art as unknown as { note: string; rows: Artifact[] };

export const crossAttack = table02;
export const crossScenario = table03;
export const crossModel = table04;
export const ablations = { a: fig04a, b: fig04b, c: fig04c, d: fig04d, e: fig04e };
export const openclaw = table05;
export const evoCost = table06;
export const deployCost = table07;
export const openclawCoevo = table08;
export const paymentAudit = table09;
export const wasp = table10;
export const mechanisms = table11;
export const graySwan = table13;
export const proposerContracts = contracts;

/** Look up a row of the main table by defense name. */
export function mainRow(name: string): MainRow {
  const r = main.rows.find((x) => x.defense === name);
  if (!r) throw new Error(`No main-table row ${name}`);
  return r;
}
