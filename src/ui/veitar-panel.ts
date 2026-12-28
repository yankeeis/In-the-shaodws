import { POWERS, REST_OF_NAME_GOLD, canGiveRest, canSell, maskName, offerCount, sellPower } from '../game/name-letters';
import type { LetterState, PowerDef, PowerId } from '../game/name-letters';

export interface VeitarPanelOptions {
  readonly name: string;
  readonly state: LetterState;
  readonly onSell: (power: PowerId) => void;
  readonly onGiveRest: () => void;
}

const row = (power: PowerDef, { name, state }: VeitarPanelOptions): string => {
  const sold = state.sold.includes(power.id);
  const next = sellPower(name, state, power.id);
  const note = sold ? 'Parduota' : next ? `Liks: ${maskName(name, next)}` : 'Nebėra raidžių';
  return `<div class="pn-selected pn-shop-row">
    <span class="pn-sel-text"><b>${power.name} · ${power.effect}</b><small>${note}</small></span>
    <button type="button" class="pn-btn" data-power="${power.id}"${canSell(name, state, power.id) ? '' : ' disabled'}>${sold ? '✓' : 'Parduoti'}</button></div>`;
};

export const renderVeitar = (body: HTMLElement, options: VeitarPanelOptions): void => {
  const { name, state, onSell, onGiveRest } = options;
  body.innerHTML = `<div class="pn-title-row"><h2>Veitar</h2><span class="pn-count-box">${maskName(name, state)}</span></div>
    <p class="pn-shop-note">Galia už raides. Pardavimų: ${Math.min(state.sold.length, offerCount(name))} iš ${offerCount(name)}. Kuo mažiau vardo, tuo brangiau tau kainuos gyventi.</p>
    ${POWERS.map((power) => row(power, options)).join('')}
    ${canGiveRest(name, state) ? `<div class="pn-selected pn-shop-row">
    <span class="pn-sel-text"><b>Likęs vardas · ${REST_OF_NAME_GOLD} aukso</b><small>Atiduosi raides, kurias tau grąžino žmonės. Neliks nieko</small></span>
    <button type="button" class="pn-btn" data-rest>Atiduoti</button></div>` : ''}`;
  const rest = body.querySelector<HTMLButtonElement>('[data-rest]');
  rest?.addEventListener('click', () => {
    if (rest.dataset['armed'] === '1') { onGiveRest(); return; }
    rest.dataset['armed'] = '1';
    rest.textContent = 'Tikrai?';
  });
  body.querySelectorAll<HTMLButtonElement>('[data-power]').forEach((button) =>
    button.addEventListener('click', () => {
      const power = POWERS.find((entry) => entry.id === button.dataset['power']);
      if (!power) return;
      if (button.dataset['armed'] !== '1') {
        button.dataset['armed'] = '1';
        button.textContent = 'Tikrai?';
        return;
      }
      onSell(power.id);
    }));
};
