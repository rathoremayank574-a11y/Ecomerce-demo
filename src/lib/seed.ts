import { Product, ProductAttrs, MarketplaceSource } from '@/models/Product';

interface SeedCategory {
  name: string;
  brandPrefix: string;
  category: string;
  imageIds: string[];
  marketplace: MarketplaceSource;
  titles: string[];
}

const seedCategories: SeedCategory[] = [
  {
    name: 'The Heritage Editorial',
    brandPrefix: 'Punjab Archive',
    category: 'Heritage Occasionwear',
    marketplace: 'Tata Cliq Luxury',
    imageIds: ['photo-1617137968427-85924c800a22', 'photo-1529139574466-a303027c1d8b', 'photo-1539109136881-3be0616acf4b', 'photo-1515886657613-9f3515b0c78f', 'photo-1517841905240-472988babdf9', 'photo-1524504388940-b1c1722653e1', 'photo-1516762689617-e1cffcef479d', 'photo-1496747611176-843222e1e57c', 'photo-1509631179647-0177331693ae', 'photo-1503342217505-b0a15ec3261c', 'photo-1512436991641-6745cdb1723f', 'photo-1495385794356-15371f348c31'],
    titles: ['Ivory Darbar Kurta Set', 'Noor Velvet Bandhgala', 'Saffron Court Drape', 'Amritsar Brocade Jacket', 'Patiala Pearl Co-ord', 'Royal Sand Silk Set', 'Kesar Evening Sherwani', 'Monochrome Phulkari Cape', 'Champagne Jutti Ensemble', 'Midnight Festive Waistcoat', 'Anarkali Studio Edit', 'Heritage Gold Collar']
  },
  {
    name: 'Modern Minimalist',
    brandPrefix: 'North Line',
    category: 'Minimal Street Luxury',
    marketplace: 'Luxury Zara',
    imageIds: ['photo-1591047139829-d91aecb6caea', 'photo-1543076447-215ad9ba6923', 'photo-1556821840-3a63f95609a7', 'photo-1521572163474-6864f9cf17ab', 'photo-1503342217505-b0a15ec3261c', 'photo-1515886657613-9f3515b0c78f', 'photo-1523398002811-999ca8dec234', 'photo-1489987707025-afc232f7ea0f', 'photo-1506629905607-d9afedb01299', 'photo-1509631179647-0177331693ae', 'photo-1483985988355-763728e1935b', 'photo-1445205170230-053b83016050'],
    titles: ['Noir Sculpted Bomber', 'Alabaster Oversized Tee', 'Black Line Hoodie', 'Studio Cargo Trouser', 'Charcoal Denim Coat', 'Quiet Luxury Track Set', 'Champagne Zip Overshirt', 'Minimal Court Sneaker', 'Shadow Knit Polo', 'Clean Rib Tank', 'Matte Black Utility Vest', 'Ivory Wide-Leg Denim']
  },
  {
    name: 'Artisanal Luxe',
    brandPrefix: 'Atelier Ludhiana',
    category: 'Hand-Finished Luxe',
    marketplace: 'Collective',
    imageIds: ['photo-1512436991641-6745cdb1723f', 'photo-1496747611176-843222e1e57c', 'photo-1524504388940-b1c1722653e1', 'photo-1517841905240-472988babdf9', 'photo-1529139574466-a303027c1d8b', 'photo-1509631179647-0177331693ae', 'photo-1539109136881-3be0616acf4b', 'photo-1515886657613-9f3515b0c78f', 'photo-1516762689617-e1cffcef479d', 'photo-1558769132-cb1aea458c5e', 'photo-1542291026-7eec264c27ff', 'photo-1473966968600-fa801b869a1a'],
    titles: ['Handloom Gold Stole', 'Pearl Thread Jacket', 'Artisan Mirrorwork Shirt', 'Luxe Khadi Co-ord', 'Woven Champagne Shawl', 'Studio Embroidered Cape', 'Ivory Thread Kurta', 'Noir Needlework Coat', 'Heritage Loom Trouser', 'Gold Trim Mule', 'Runway Jutti Sneaker', 'Patiala Craft Cargo']
  }
];

function imageUrl(id: string): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1400&q=88`;
}

function slugify(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function buildProducts(): ProductAttrs[] {
  return seedCategories.flatMap((category, categoryIndex) =>
    category.titles.map((title, index) => {
      const basePrice = 4999 + categoryIndex * 1800 + index * 420;
      const discountPrice = index % 3 === 0 ? Math.round(basePrice * 0.82) : index % 3 === 1 ? Math.round(basePrice * 0.9) : undefined;
      const slug = slugify(title);

      return {
        title,
        slug,
        description: `${title} is curated for Punjab Fashion's ${category.name} edit, pairing premium textures, restrained detailing, and editorial styling for an interview-ready luxury commerce demo.`,
        images: [imageUrl(category.imageIds[index]), imageUrl(category.imageIds[(index + 3) % category.imageIds.length])],
        brand: `${category.brandPrefix} ${String(index + 1).padStart(2, '0')}`,
        luxuryCategory: category.category,
        presentationCategory: category.name,
        basePrice,
        discountPrice,
        originalAffiliateLink: `https://example.com/${category.marketplace.toLowerCase().replaceAll(' ', '-')}/${slug}?utm_source=punjab-fashion-demo`,
        maskedTrackingUrl: `/go/${slug}`,
        marketplaceSource: category.marketplace,
        stockStatus: index % 11 === 0 ? 'preorder' : index % 7 === 0 ? 'low_stock' : 'in_stock',
        flags: {
          isTrending: index % 4 === 0,
          isPremium: true,
          isEditorialPick: index % 5 === 0,
          isHero: categoryIndex === 0 && index === 0
        },
        sortRank: categoryIndex * 100 + index + 1
      };
    })
  );
}

export const presentationProducts = buildProducts();

export async function seedPresentationProducts(): Promise<number> {
  const existing = await Product.estimatedDocumentCount();
  if (existing > 0) return existing;

  await Product.insertMany(presentationProducts, { ordered: false });
  return presentationProducts.length;
}
