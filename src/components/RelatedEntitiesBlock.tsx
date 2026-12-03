import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ResolvedRelationship } from '../lib/ecosystem';
import { getEntityCanonicalPath } from '../lib/ecosystem';
import { PILLARS } from '../data/ecosystemData';
import { PillarIcon } from './PillarIcon';

interface RelatedEntitiesBlockProps {
  relationships: ResolvedRelationship[];
  title?: string;
}

export const RelatedEntitiesBlock: React.FC<RelatedEntitiesBlockProps> = ({
  relationships,
  title = 'Connected Ecosystem Records',
}) => {
  if (relationships.length === 0) return null;

  return (
    <section aria-labelledby="related-entities-heading" className="pt-8">
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
        <div>
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#5A5A55]">
            Connected Knowledge Graph
          </p>
          <h2 id="related-entities-heading" className="mt-1 font-editorial text-2xl sm:text-3xl text-[#111111]">
            {title}
          </h2>
        </div>
        <span className="font-mono text-xs text-[#5A5A55] tabular-nums">
          {relationships.length} linked {relationships.length === 1 ? 'record' : 'records'}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {relationships.map((rel) => {
          const pillarMeta = PILLARS.find((p) => p.slug === rel.relatedEntity.pillar);
          const href = getEntityCanonicalPath(rel.relatedEntity.pillar, rel.relatedEntity.slug);

          return (
            <Link
              key={rel.id}
              to={href}
              className="group flex flex-col justify-between bg-[#FFFFFF] border border-[#111111]/8 p-6 hover:border-[#111111]/25 hover:shadow-[0_10px_24px_rgba(17,17,17,0.05)] transition-all"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.66rem] uppercase tracking-[0.08em]">
                  <span className="inline-flex items-center gap-2">
                    <span className="bg-[#111111] text-white px-1.5 py-0.5 font-semibold">
                      {rel.relationshipLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#5A5A55]">
                      <PillarIcon pillar={rel.relatedEntity.pillar} className="w-3 h-3" />
                      <span>{pillarMeta?.singular || rel.relatedEntity.pillar}</span>
                    </span>
                  </span>
                  <span
                    className={
                      rel.documented
                        ? 'text-[#5A5A55]'
                        : 'bg-[#F6D884] text-[#111111] px-1.5 py-0.5 font-semibold'
                    }
                  >
                    {rel.documented ? 'Source-linked' : 'Suggested link'}
                  </span>
                </div>

                <h3 className="mt-3 font-editorial text-xl text-[#111111] group-hover:underline underline-offset-4">
                  {rel.relatedEntity.name}
                </h3>
                <p className="mt-1 text-xs text-[#5A5A55]">{rel.relatedEntity.locality}</p>
                <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[#5A5A55]">
                  {rel.evidenceNote}
                </p>
              </div>

              <div className="mt-4 pt-3 flex items-center justify-between font-mono text-[0.68rem] uppercase tracking-[0.08em] text-[#111111]">
                <span>Open {pillarMeta?.singular || 'record'}</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
};
