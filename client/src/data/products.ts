import type { Product, ProductCategory } from '../types/product';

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
import fallbackProductImg from '../assets/images/product-fallback.svg';

export const PRODUCT_FALLBACK_IMAGE = fallbackProductImg;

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

export const PRODUCTS: Product[] = [
  {
    id: 'fc-str-001',
    name: 'FitCart Pro Adjustable Dumbbells (20 kg Pair)',
    slug: 'fitcart-pro-adjustable-dumbbells',
    description:
      'Space-saving cast-iron adjustable dumbbell set with knurled chrome handles and quick-lock spin collars. Engineered for progressive overload at home or in compact training spaces.',
    price: 4499,
    category: 'Strength Training',
    imageUrl: adjustableDumbbellsImg,
    stock: 6,
    featured: true,
    brand: 'FitCart Pro',
    specifications: {
      Weight: '2 x 10 kg (20 kg total)',
      Material: 'Cast Iron & Chrome Steel',
      Handle: 'Anti-slip Knurled Grip',
    },
  },
  {
    id: 'fc-str-002',
    name: 'Cast Iron Powder-Coated Kettlebell (16 kg)',
    slug: 'cast-iron-kettlebell-16kg',
    description:
      'Single-piece solid cast iron kettlebell finished in matte black powder coat for secure chalk grip and chip resistance during swings, snatches, and Turkish get-ups.',
    price: 2699,
    category: 'Strength Training',
    imageUrl: kettlebellImg,
    stock: 10,
    featured: true,
    brand: 'FitCart Pro',
    specifications: {
      Weight: '16 kg',
      Finish: 'Matte Powder Coat',
      Base: 'Flat Anti-Roll Bottom',
    },
  },
  {
    id: 'fc-str-003',
    name: 'Heavy Fabric Resistance Bands (Set of 3)',
    slug: 'heavy-fabric-resistance-bands',
    description:
      'Non-slip woven cotton-latex loop bands in light, medium, and heavy tension levels. Built without roll-up or pinching for lower-body activation and warm-ups.',
    price: 899,
    category: 'Strength Training',
    imageUrl: resistanceBandsImg,
    stock: 22,
    featured: true,
    brand: 'FitCart',
    specifications: {
      Levels: 'Light, Medium, Heavy',
      Material: 'Woven Cotton + Natural Latex',
      Width: '8 cm Anti-Slip Band',
    },
  },
  {
    id: 'fc-str-004',
    name: 'Ergonomic Steel Push-Up Bars (Pair)',
    slug: 'ergonomic-steel-push-up-bars',
    description:
      'Angled heavy-gauge steel push-up stands with high-density foam grips and non-skid rubber feet to reduce wrist strain and increase chest range of motion.',
    price: 749,
    category: 'Strength Training',
    imageUrl: pushUpBarsImg,
    stock: 16,
    featured: false,
    brand: 'FitCart',
    specifications: {
      LoadCapacity: '150 kg',
      Frame: 'Powder-Coated Steel',
      Grip: 'Cushioned EVA Foam',
    },
  },
  {
    id: 'fc-acc-005',
    name: '10mm Leather Powerlifting Belt',
    slug: 'leather-powerlifting-belt',
    description:
      'Full-grain matte black leather lifting belt with double-prong stainless steel buckle. Stabilizes intra-abdominal pressure on heavy squats and deadlifts.',
    price: 2299,
    category: 'Gym Accessories',
    imageUrl: liftingBeltImg,
    stock: 9,
    featured: true,
    brand: 'FitCart Pro',
    specifications: {
      Thickness: '10 mm',
      Width: '4 inches Uniform Profile',
      Buckle: 'Brushed Steel Double-Prong',
    },
  },
  {
    id: 'fc-acc-006',
    name: 'Ventilated Padded Gym Gloves (Pair)',
    slug: 'ventilated-padded-gym-gloves',
    description:
      'Breathable stretch-mesh training gloves with reinforced suede palm padding and integrated wrist support straps to prevent calluses and improve bar control.',
    price: 699,
    category: 'Gym Accessories',
    imageUrl: gymGlovesImg,
    stock: 25,
    featured: true,
    brand: 'FitCart',
    specifications: {
      Palm: 'Silicone-Grip Microfiber',
      Closure: 'Hook-and-Loop Wrist Wrap',
      Care: 'Hand Washable',
    },
  },
  {
    id: 'fc-acc-007',
    name: 'Heavy-Duty Elastic Wrist Wraps (18")',
    slug: 'heavy-duty-wrist-wraps',
    description:
      'Competition-grade cotton-elastic wrist wraps featuring reinforced thumb loops and wide hook-and-loop fasteners for locked-in wrist stability during bench and overhead presses.',
    price: 499,
    category: 'Gym Accessories',
    imageUrl: wristWrapsImg,
    stock: 30,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Length: '18 inches (45 cm)',
      Material: 'Cotton-Elastic Blend',
      Includes: '1 Pair (Left & Right)',
    },
  },
  {
    id: 'fc-acc-008',
    name: 'Padded Cotton Lifting Straps (Pair)',
    slug: 'padded-cotton-lifting-straps',
    description:
      'Extra-long heavy-weave cotton lifting straps with neoprene wrist cushioning. Eliminates grip fatigue on heavy deadlifts, rows, and lat pulldowns.',
    price: 449,
    category: 'Gym Accessories',
    imageUrl: liftingStrapsImg,
    stock: 19,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Length: '23 inches',
      Padding: '5 mm Neoprene Wrist Pad',
      Stitching: 'Triple-Reinforced Seam',
    },
  },
  {
    id: 'fc-acc-009',
    name: 'Cable Machine Padded Ankle Straps (Pair)',
    slug: 'cable-machine-ankle-straps',
    description:
      'Neoprene-lined nylon ankle cuffs fitted with twin welded steel D-rings for smooth cable kickbacks, hip abductions, and leg curls.',
    price: 599,
    category: 'Gym Accessories',
    imageUrl: ankleStrapsImg,
    stock: 14,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Hardware: 'Dual Welded Steel D-Rings',
      Padding: 'Breathable Neoprene',
      Fit: 'Adjustable Hook-and-Loop',
    },
  },
  {
    id: 'fc-acc-010',
    name: 'Adjustable Resistance Hand Gripper (10–60 kg)',
    slug: 'adjustable-hand-gripper',
    description:
      'Dial-adjustable forearm and crush-grip trainer with high-tension stainless spring and non-slip rubberized handles to build deadlift and pull-up grip strength.',
    price: 399,
    category: 'Gym Accessories',
    imageUrl: handGripperImg,
    stock: 28,
    featured: false,
    brand: 'FitCart',
    specifications: {
      ResistanceRange: '10 kg to 60 kg',
      Spring: 'Heat-Treated Alloy Steel',
      Weight: '165 g',
    },
  },
  {
    id: 'fc-rec-011',
    name: 'High-Density Grid Foam Roller (33 cm)',
    slug: 'high-density-grid-foam-roller',
    description:
      'Hollow-core EVA foam roller with multi-zone massage ridges to release tight fascia, improve thoracic mobility, and accelerate post-session muscle recovery.',
    price: 1199,
    category: 'Recovery and Mobility',
    imageUrl: foamRollerImg,
    stock: 12,
    featured: true,
    brand: 'FitCart',
    specifications: {
      Dimensions: '33 cm x 14 cm',
      Core: 'Reinforced ABS Inner Tube',
      Surface: 'High-Density EVA Foam',
    },
  },
  {
    id: 'fc-rec-012',
    name: 'Deep-Tissue Myofascial Massage Ball',
    slug: 'deep-tissue-massage-ball',
    description:
      'Firm solid silicone trigger-point ball engineered to target knots in shoulders, glutes, calves, and plantar fascia without losing shape.',
    price: 349,
    category: 'Recovery and Mobility',
    imageUrl: massageBallImg,
    stock: 35,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Diameter: '6.5 cm',
      Material: 'High-Density Silicone Rubber',
      Firmness: 'Extra Firm',
    },
  },
  {
    id: 'fc-rec-013',
    name: '7mm Neoprene Compression Knee Sleeves (Pair)',
    slug: 'neoprene-compression-knee-sleeves',
    description:
      'Contoured 7mm SBR neoprene knee sleeves delivering joint warmth, proprioceptive feedback, and compression support for heavy squatting.',
    price: 1799,
    category: 'Recovery and Mobility',
    imageUrl: kneeSleevesImg,
    stock: 0,
    featured: false,
    brand: 'FitCart Pro',
    specifications: {
      Thickness: '7 mm SBR Neoprene',
      Seams: 'Flatlock Reinforced',
      SoldAs: 'Pair',
    },
  },
  {
    id: 'fc-yog-014',
    name: '6mm Non-Slip TPE Yoga & Training Mat',
    slug: 'non-slip-tpe-yoga-mat',
    description:
      'Dual-textured eco-friendly TPE mat offering superior wet/dry traction and joint cushioning for yoga flows, core circuits, and stretching.',
    price: 1399,
    category: 'Yoga and Fitness',
    imageUrl: yogaMatImg,
    stock: 15,
    featured: true,
    brand: 'FitCart',
    specifications: {
      Dimensions: '183 cm x 61 cm x 6 mm',
      Material: 'Closed-Cell TPE',
      Includes: 'Woven Carry Strap',
    },
  },
  {
    id: 'fc-yog-015',
    name: 'High-Density EVA Yoga Blocks (Pair)',
    slug: 'high-density-eva-yoga-blocks',
    description:
      'Beveled-edge supportive EVA foam blocks that deepen stretches, stabilize balance poses, and assist mobility progression.',
    price: 649,
    category: 'Yoga and Fitness',
    imageUrl: yogaBlocksImg,
    stock: 20,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Dimensions: '23 cm x 15 cm x 7.5 cm',
      Density: 'High-Density EVA',
      Quantity: 'Set of 2 Blocks',
    },
  },
  {
    id: 'fc-yog-016',
    name: 'Ball-Bearing Speed Skipping Rope',
    slug: 'ball-bearing-speed-skipping-rope',
    description:
      'Tangle-free coated steel cable paired with knurled aluminum 360-degree dual ball-bearing handles for double-unders and high-intensity cardio conditioning.',
    price: 549,
    category: 'Yoga and Fitness',
    imageUrl: skippingRopeImg,
    stock: 24,
    featured: false,
    brand: 'FitCart',
    specifications: {
      CableLength: '3 m (Adjustable)',
      Bearings: '360° Dual Ball-Bearing',
      Handles: 'Anodized Aluminum',
    },
  },
  {
    id: 'fc-yog-017',
    name: 'Dual-Wheel Core Ab Roller',
    slug: 'dual-wheel-core-ab-roller',
    description:
      'Wide-stance dual-wheel abdominal roller with solid stainless axle and cushioned non-slip handles for controlled core rollouts.',
    price: 799,
    category: 'Yoga and Fitness',
    imageUrl: exerciseWheelImg,
    stock: 11,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Wheels: 'Dual Anti-Skid TPR',
      Shaft: 'Reinforced Steel Rod',
      Grip: 'Ergonomic Foam',
    },
  },
  {
    id: 'fc-bag-018',
    name: 'FitCart Apex 35L Training Duffel Bag',
    slug: 'fitcart-apex-training-duffel-bag',
    description:
      'Water-resistant matte ballistic nylon gym duffel featuring a ventilated shoe compartment, padded laptop sleeve, and reinforced haul handles.',
    price: 2199,
    category: 'Bags and Hydration',
    imageUrl: gymBagImg,
    stock: 8,
    featured: true,
    brand: 'FitCart Pro',
    specifications: {
      Capacity: '35 Liters',
      Material: '900D Water-Resistant Nylon',
      Compartments: 'Main + Shoe Tunnel + Bottle Pocket',
    },
  },
  {
    id: 'fc-bag-019',
    name: 'Leakproof Pro Shaker Bottle (700 ml)',
    slug: 'leakproof-pro-shaker-bottle',
    description:
      'BPA-free matte black protein shaker with integrated stainless mixing whisk, embossed volume scale, and leakproof flip-lock spout.',
    price: 499,
    category: 'Bags and Hydration',
    imageUrl: shakerBottleImg,
    stock: 40,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Capacity: '700 ml',
      Material: 'BPA-Free Tritan + Steel Whisk',
      DishwasherSafe: 'Top Rack Safe',
    },
  },
  {
    id: 'fc-bag-020',
    name: 'Insulated Stainless Steel Water Bottle (1L)',
    slug: 'insulated-stainless-water-bottle-1l',
    description:
      'Double-wall vacuum-insulated 304 stainless steel gym flask that keeps water ice-cold for 24 hours through long training sessions.',
    price: 999,
    category: 'Bags and Hydration',
    imageUrl: waterBottleImg,
    stock: 18,
    featured: false,
    brand: 'FitCart',
    specifications: {
      Capacity: '1000 ml (1 Liter)',
      Material: '18/8 Food-Grade Stainless Steel',
      Insulation: '24h Cold / 12h Hot',
    },
  },
];

export const HERO_BANNER_IMAGE =
  new URL('../assets/images/hero-gym.jpg', import.meta.url).href;
export const PROMO_BANNER_IMAGE =
  new URL('../assets/images/promo-training.jpg', import.meta.url).href;
