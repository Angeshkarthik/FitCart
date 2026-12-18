import type { ProductCategory } from '../types/product';

import adjustableDumbbellsImg from '../assets/images/adjustable-dumbbells.jpg';
import kettlebellImg from '../assets/images/kettlebell.jpg';
import resistanceBandsImg from '../assets/images/resistance-bands.jpg';
import pushUpBarsImg from '../assets/images/push-up-bars.jpg';
import liftingBeltImg from '../assets/images/lifting-belt.jpg';
import gymGlovesImg from '../assets/images/gym-gloves.jpg';
import wristWrapsImg from '../assets/images/wrist-wraps.jpg';
import liftingStrapsImg from '../assets/images/lifting-straps.jpg';
import ankleStrapsImg from '../assets/images/ankle-straps.svg';
import handGripperImg from '../assets/images/hand-gripper.jpg';
import foamRollerImg from '../assets/images/foam-roller.svg';
import massageBallImg from '../assets/images/massage-ball.svg';
import kneeSleevesImg from '../assets/images/knee-sleeves.svg';
import yogaMatImg from '../assets/images/yoga-mat.jpg';
import yogaBlocksImg from '../assets/images/yoga-blocks.jpg';
import skippingRopeImg from '../assets/images/skipping-rope.svg';
import exerciseWheelImg from '../assets/images/exercise-wheel.svg';
import gymBagImg from '../assets/images/gym-bag.svg';
import shakerBottleImg from '../assets/images/shaker-bottle.svg';
import waterBottleImg from '../assets/images/water-bottle.svg';
import heroGymImg from '../assets/images/hero-gym.jpg';
import promoTrainingImg from '../assets/images/promo-training.jpg';
import fallbackProductImg from '../assets/images/product-fallback.svg';

export const PRODUCT_FALLBACK_IMAGE = fallbackProductImg;
export const HERO_BANNER_IMAGE = heroGymImg;
export const PROMO_BANNER_IMAGE = promoTrainingImg;

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  'adjustable-dumbbells.jpg': adjustableDumbbellsImg,
  'kettlebell.jpg': kettlebellImg,
  'resistance-bands.jpg': resistanceBandsImg,
  'push-up-bars.jpg': pushUpBarsImg,
  'lifting-belt.jpg': liftingBeltImg,
  'gym-gloves.jpg': gymGlovesImg,
  'wrist-wraps.jpg': wristWrapsImg,
  'lifting-straps.jpg': liftingStrapsImg,
  'ankle-straps.svg': ankleStrapsImg,
  'hand-gripper.jpg': handGripperImg,
  'foam-roller.svg': foamRollerImg,
  'massage-ball.svg': massageBallImg,
  'knee-sleeves.svg': kneeSleevesImg,
  'yoga-mat.jpg': yogaMatImg,
  'yoga-blocks.jpg': yogaBlocksImg,
  'skipping-rope.svg': skippingRopeImg,
  'exercise-wheel.svg': exerciseWheelImg,
  'gym-bag.svg': gymBagImg,
  'shaker-bottle.svg': shakerBottleImg,
  'water-bottle.svg': waterBottleImg,
};

/**
 * Resolves a backend image identifier (e.g. "adjustable-dumbbells.jpg")
 * to its bundled Vite asset URL, falling back safely if unknown.
 */
export function resolveProductImage(imageKey?: string): string {
  if (!imageKey) return PRODUCT_FALLBACK_IMAGE;
  const trimmed = imageKey.trim();
  if (PRODUCT_IMAGE_MAP[trimmed]) {
    return PRODUCT_IMAGE_MAP[trimmed];
  }
  const baseName = trimmed.split('/').pop() ?? '';
  return PRODUCT_IMAGE_MAP[baseName] ?? PRODUCT_FALLBACK_IMAGE;
}

export interface CategoryMeta {
  name: ProductCategory;
  tagline: string;
  imageUrl: string;
}

export const CATEGORY_META: CategoryMeta[] = [
  {
    name: 'Strength Training',
    tagline: 'Free weights & resistance gear',
    imageUrl: adjustableDumbbellsImg,
  },
  {
    name: 'Gym Accessories',
    tagline: 'Belts, wraps, gloves & grips',
    imageUrl: liftingBeltImg,
  },
  {
    name: 'Recovery and Mobility',
    tagline: 'Rollers, compression & relief',
    imageUrl: foamRollerImg,
  },
  {
    name: 'Yoga and Fitness',
    tagline: 'Mats, blocks & conditioning',
    imageUrl: yogaMatImg,
  },
  {
    name: 'Bags and Hydration',
    tagline: 'Duffels, shakers & flasks',
    imageUrl: gymBagImg,
  },
];
