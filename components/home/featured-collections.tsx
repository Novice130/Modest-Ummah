'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import type { CategoryNode } from '@/types';
import { SectionHeading } from '@/components/home/section-heading';

interface Collection {
  name: string;
  description: string;
  href: string;
  image: string | null;
}

/**
 * Top-level categories become the homepage collections. `image` is set per
 * category in the admin; a category without one renders a gradient tile
 * rather than a broken <Image>.
 */
function toCollections(categories: CategoryNode[]): Collection[] {
  return categories.map((c) => ({
    name: c.name,
    description:
      c.description ||
      (c.children.length > 0
        ? `${c.children.slice(0, 3).map((x) => x.name).join(', ')} & more`
        : `Shop ${c.name.toLowerCase()}`),
    href: `/shop/${c.slug}`,
    image: c.image || null,
  }));
}


export default function FeaturedCollections({
  categories = [],
}: {
  categories?: CategoryNode[];
}) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const collections = toCollections(categories);
  if (collections.length === 0) return null;

  return (
    <section className="py-12 md:py-20">
      <div className="container-custom">
        <SectionHeading title="Shop by category" />
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
          {collections.map((collection) => (
            <li key={collection.href}>
              <Link href={collection.href} className="group block rounded-2xl">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-secondary">
                  {collection.image && !failedImages[collection.name] ? (
                    <Image
                      src={collection.image}
                      alt=""
                      fill
                      onError={() => setFailedImages((prev) => ({ ...prev, [collection.name]: true }))}
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
                      sizes="(max-width: 768px) 50vw, 33vw"
                    />
                  ) : null}
                </div>
                <h3 className="font-heading text-xl md:text-2xl mt-3 group-hover:text-primary">{collection.name}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{collection.description}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-primary">
                  Shop {collection.name.toLowerCase()} <ArrowRight aria-hidden className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
