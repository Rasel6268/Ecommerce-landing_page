import { useEffect, useRef } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import { SOCIAL_METRICS, type SocialMetric } from '../data/products';

function formatMetric(value: number, metric: SocialMetric): string {
  const formatted = metric.decimals
    ? value.toFixed(metric.decimals)
    : Math.round(value).toLocaleString('en-US');
  return `${metric.prefix ?? ''}${formatted}${metric.suffix}`;
}

export function SocialProofMetrics() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const valueRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(MOTION_QUERIES.anyMotion, () => {
        gsap.from('.proof-card', {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });

        SOCIAL_METRICS.forEach((metric, idx) => {
          const el = valueRefs.current[idx];
          if (!el) return;
          const proxy = { val: 0 };
          el.textContent = formatMetric(0, metric);

          gsap.to(proxy, {
            val: metric.value,
            duration: 1.7,
            delay: idx * 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 86%',
              once: true,
            },
            onUpdate: () => {
              el.textContent = formatMetric(proxy.val, metric);
            },
          });
        });
      });

      mm.add(MOTION_QUERIES.reducedMotion, () => {
        SOCIAL_METRICS.forEach((metric, idx) => {
          const el = valueRefs.current[idx];
          if (el) el.textContent = formatMetric(metric.value, metric);
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="proof" ref={sectionRef} className="proof-section" aria-label="Alpine performance metrics">
      <div className="container">
        <div className="proof-grid">
          {SOCIAL_METRICS.map((metric, idx) => (
            <div key={metric.id} className="proof-card">
              <span
                ref={(el) => {
                  valueRefs.current[idx] = el;
                }}
                className="proof-value"
              >
                {formatMetric(metric.value, metric)}
              </span>
              <span className="proof-label">{metric.label}</span>
              <span className="proof-sublabel">{metric.sublabel}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
