/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Rule {
  id: string;
  name: string;
  logic: string;
  msg: string;
  severity: 'CRITICAL' | 'ERROR' | 'WARNING' | 'INFO';
}

export interface RuleSet {
  ruleset_name: string;
  version: string;
  rules: Rule[];
}

export type VisualEffect = 'pulse' | 'glow' | 'matrix' | 'geometric' | 'particles' | 'none';

export interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'PROCESS' | 'LLM' | 'SUCCESS' | 'ERROR';
  message: string;
}

export interface AppState {
  ruleset: RuleSet;
  logs: LogEntry[];
  isThinking: boolean;
  activeTab: string;
  language: 'zh' | 'en';
  selectedModel: string;
  systemPrompt: string;
  lastLlmResult?: string;
  vizEffect: VisualEffect;
}
