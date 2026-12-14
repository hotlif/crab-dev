import { globalStyle } from '@crab-dev/css';
import { designMotionContract as motion } from './type-motion-values.js';

// Reset the complete motion contract whenever a design boundary changes.
// Components retain their reduced-motion and forced-colors behavior.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions
globalStyle`
    :root, [data-crab-design='crab'] {
        --token-semantic-motion-interaction: ${motion.crab.interaction};
        --token-semantic-motion-fade: ${motion.crab.fade};
        --token-semantic-motion-expand: ${motion.crab.expand};
        --token-semantic-motion-slide-enter: ${motion.crab.slideEnter};
        --token-semantic-motion-slide-exit: ${motion.crab.slideExit};
        --token-semantic-motion-sheet-enter-duration: ${motion.crab.sheetEnterDuration};
        --token-semantic-motion-sheet-exit-duration: ${motion.crab.sheetExitDuration};
        --token-semantic-motion-sheet-easing: ${motion.crab.sheetEasing};
        --token-semantic-motion-layout: ${motion.crab.layout};
        --token-semantic-motion-easing-spatial-default: ${motion.crab.easingSpatialDefault};
        --token-semantic-motion-spatial-fast: ${motion.crab.spatialFast};
        --token-semantic-motion-spatial-default: ${motion.crab.spatialDefault};
        --token-semantic-motion-spatial-slow: ${motion.crab.spatialSlow};
        --token-semantic-motion-effects-fast: ${motion.crab.effectsFast};
        --token-semantic-motion-effects-default: ${motion.crab.effectsDefault};
        --token-semantic-motion-effects-slow: ${motion.crab.effectsSlow};
    }

`;
