// Window events that let independent components talk without shared React state.
//
//   AGENT_RUN     start a simulated agent run, detail: { from: hubName } picks that hub's run
//                 (AgentConsole listens)
//   AGENT_STEP    one step of a run, detail: { from: hubName | null, to: hubName } (Scene listens)
//   PALETTE_OPEN  open the command palette (CommandPalette listens)
export const AGENT_RUN = 'portfolio:agent-run';
export const AGENT_STEP = 'portfolio:agent-step';
export const PALETTE_OPEN = 'portfolio:palette-open';

// Element the 3D scene writes its camera depth into (the sidebar's "depth" readout).
export const DEPTH_ID = 'scene-depth';
// Element the scene writes the current stage caption into (under the depth readout).
export const STAGE_ID = 'scene-stage';

export function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

// The hub/agent nodes drawn in the 3D scene and used by the simulated runs.
export const HUBS = ['planner', 'retriever', 'voice', 'tools', 'memory', 'evaluator'];
