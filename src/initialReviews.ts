import { ProductReview } from './types';

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    orderId: 'order-101',
    rating: 5,
    text: "Extremely comfortable and gorgeous cream pastel color. Perfect sizing and support for long walks. Absolutely love the design detailing on the tongue!",
    author: "Alina Putri",
    date: "2026-07-10T12:00:00Z",
    recommended: true,
    tags: ["Superb Quality", "Perfect Sizing"]
  },
  {
    id: 'rev-2',
    productId: 'prod-2',
    orderId: 'order-101',
    rating: 5,
    text: "Delicately sweet, my absolute favorite scent. Beautiful circular aesthetic bottle. Received with luxury velvet wrap and premium shipping packaging!",
    author: "Alina Putri",
    date: "2026-07-10T12:05:00Z",
    recommended: true,
    tags: ["Beautiful Wrap", "Superb Quality"]
  },
  {
    id: 'rev-3',
    productId: 'prod-4',
    orderId: 'order-102',
    rating: 4,
    text: "Excellent styling and premium heavy acetate build. Blocked solar rays perfectly. One minor scratch on packaging box but glasses are pristine.",
    author: "Marcus Aurelius",
    date: "2026-07-10T09:30:00Z",
    recommended: true,
    tags: ["Superb Quality", "Sleek Aesthetics"]
  },
  {
    id: 'rev-4',
    productId: 'prod-8',
    orderId: 'order-custom-mock',
    rating: 5,
    text: "These pink baby tulips are gorgeous! Extremely fresh stems, wonderfully arranged in high-quality kraft paper. Exceeded all expectations.",
    author: "Sarah Jenkins",
    date: "2026-07-09T14:20:00Z",
    recommended: true,
    tags: ["Beautiful Wrap", "Excellent Selection"]
  },
  {
    id: 'rev-5',
    productId: 'prod-3',
    orderId: 'order-101',
    rating: 4,
    text: "Beautiful olive green leather shoulder bag. Very sleek and minimalist, fits my phone and small cosmetic items easily. Fast and premium shipping.",
    author: "Alina Putri",
    date: "2026-07-11T16:45:00Z",
    recommended: true,
    tags: ["Sleek Aesthetics", "Good Capacity"]
  }
];
