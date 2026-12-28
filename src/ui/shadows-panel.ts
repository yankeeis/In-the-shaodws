import { SHADOWS } from '../data/shadows';
import type { ShadowDef } from '../data/shadows';
import { codexPortrait } from '../game/codex-portrait';
import type { ShadowState } from '../game/shadows';

export interface ShadowsPanelOptions {
  readonly state: ShadowState;
  readonly inCombat: boolean;
  readonly onEquip: (id: string | null) => void;
}

export const shadowIconHtml = (shadow: ShadowDef): string => {
  const portrait = codexPortrait(shadow.kind);
  return `<span class="sh-icon" style="background-image:url(${portrait.file});background-size:${portrait.sheetW}px auto;background-position:${portrait.posX}px ${portrait.posY}px"></span>`;
};

const row = (shadow: ShadowDef, { state, inCombat }: ShadowsPanelOptions): string => {
  if (!state.owned.includes(shadow.id)) {
    return `<div class="sh-row unknown"><span class="sh-frame">${shadowIconHtml(shadow)}</span><span class="sh-text"><b>???</b><small>Dar nerastas</small></span></div>`;
  }
  const worn = state.equipped === shadow.id;
  return `<div class="sh-row${worn ? ' worn' : ''}"><span class="sh-frame">${shadowIconHtml(shadow)}</span>
    <span class="sh-text"><b>${shadow.name}${worn ? ' · uždėtas' : ''}</b><em>${shadow.skillName} · ${shadow.cooldownMs / 1000} s</em><small>${shadow.description}</small></span>
    <button type="button" class="pn-btn" data-shadow="${worn ? '' : shadow.id}"${inCombat ? ' disabled' : ''}>${worn ? 'Nuimti' : 'Uždėti'}</button></div>`;
};

export const renderShadows = (body: HTMLElement, options: ShadowsPanelOptions): void => {
  const { state, inCombat } = options;
  const intro = state.owned.length === 0
    ? '<p class="sh-help"><b>Dar neturi nė vieno šešėlio.</b> Nugalėk bosą arba violetinį unikalų priešą, prieik prie jo šešėlio ant žemės ir paspausk veiksmo mygtuką. Uždėtas šešėlis duoda papildomą skilą.</p>'
    : inCombat ? '<p class="sh-help warn">Kovos metu šešėlio keisti negalima.</p>'
      : '<p class="sh-help">Uždėti gali tik vieną šešėlį.</p>';
  body.insertAdjacentHTML('beforeend', `<div class="sh-count">Surinkta ${state.owned.length} / ${SHADOWS.length}</div>${intro}${SHADOWS.map((shadow) => row(shadow, options)).join('')}`);
  body.querySelectorAll<HTMLButtonElement>('[data-shadow]').forEach((button) =>
    button.addEventListener('click', () => options.onEquip(button.dataset['shadow'] || null)));
};
