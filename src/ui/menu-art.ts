export type MenuHero = 'shadow' | 'reveal' | 'samurai';

const EMBERS = 22;

export const menuArtHtml = (hero: MenuHero, title: string): string => `
  <div class="path-scene path-${hero}" aria-hidden="true">
    <div class="path-stage">
      <div class="path-fog"></div>
      ${hero === 'samurai' ? '' : '<div class="path-hero path-hero-shadow"></div>'}
      ${hero === 'shadow' ? '' : '<div class="path-hero path-hero-samurai"></div>'}
      <i class="path-eye path-eye-left"></i><i class="path-eye path-eye-right"></i>
    </div>
    ${Array.from({ length: EMBERS }, (_, i) => `<i class="path-ember" style="--x:${(i * 47) % 100};--d:${7 + (i % 6)}s;--w:${(i * 13) % 11}s"></i>`).join('')}
  </div>
  <div class="path-title"><h1>${title}</h1><p>Šešėlis</p></div>`;
