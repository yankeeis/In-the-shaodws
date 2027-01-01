export type MenuHero = 'shadow' | 'reveal' | 'samurai';

const EMBERS = 22;
const SPARKS = 16;
const BIRDS = 3;

export const menuArtHtml = (hero: MenuHero, title: string): string => `
  <div class="path-scene path-${hero}" aria-hidden="true">
    <div class="path-stage">
      <div class="path-moon"></div><div class="path-rays"></div>
      ${Array.from({ length: BIRDS }, (_, i) => `<i class="path-bird" style="--y:${26 + i * 5};--d:${19 + i * 4}s;--w:${i * 3.5 + 2}s"></i>`).join('')}
      <div class="path-fog"></div><div class="path-mist path-mist-far"></div>
      ${hero === 'samurai' ? '' : '<div class="path-hero path-hero-shadow"></div>'}
      ${hero === 'shadow' ? '' : '<div class="path-hero path-hero-samurai"></div>'}
      <i class="path-eye path-eye-left"></i><i class="path-eye path-eye-right"></i>
      <div class="path-mist path-mist-near"></div>
    </div>
    ${Array.from({ length: SPARKS }, (_, i) => `<i class="path-spark" style="--x:${(i * 61) % 100};--d:${5 + (i % 5)}s;--w:${(i * 7) % 9}s"></i>`).join('')}
    ${Array.from({ length: EMBERS }, (_, i) => `<i class="path-ember" style="--x:${(i * 47) % 100};--d:${7 + (i % 6)}s;--w:${(i * 13) % 11}s"></i>`).join('')}
  </div>
  <div class="path-title"><h1>${title}</h1><p>Šešėlis</p></div>`;
