import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';

interface BaseProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

type ButtonVariantProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    as?: 'button';
    href?: never;
  };

type AnchorVariantProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    as: 'a';
    href: string;
  };

export type MagneticButtonProps = ButtonVariantProps | AnchorVariantProps;

export function MagneticButton(props: MagneticButtonProps) {
  const { children, strength = 0.28, className = '', as = 'button', ...rest } = props;
  const elRef = useRef<HTMLElement | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    const inner = innerRef.current;
    if (!el || prefersReducedMotion()) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    const ctx = gsap.context(() => {
      const onMove = (e: PointerEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        const maxPullX = Math.min(rect.width * 0.25, 18);
        const maxPullY = Math.min(rect.height * 0.35, 12);
        const x = gsap.utils.clamp(-maxPullX, maxPullX, relX * strength);
        const y = gsap.utils.clamp(-maxPullY, maxPullY, relY * strength);

        gsap.to(el, {
          x,
          y,
          duration: 0.35,
          ease: 'power3.out',
          overwrite: 'auto',
        });

        if (inner) {
          gsap.to(inner, {
            x: x * 0.35,
            y: y * 0.35,
            duration: 0.35,
            ease: 'power3.out',
            overwrite: 'auto',
          });
        }
      };

      const onLeave = () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.85,
          ease: 'elastic.out(1, 0.35)',
          overwrite: 'auto',
        });
        if (inner) {
          gsap.to(inner, {
            x: 0,
            y: 0,
            duration: 0.85,
            ease: 'elastic.out(1, 0.35)',
            overwrite: 'auto',
          });
        }
      };

      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);

      return () => {
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerleave', onLeave);
      };
    }, elRef);

    return () => ctx.revert();
  }, [strength]);

  const combinedClass = `magnetic-btn ${className}`.trim();

  if (as === 'a') {
    const anchorProps = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        ref={(node) => {
          elRef.current = node;
        }}
        className={combinedClass}
        {...anchorProps}
      >
        <span ref={innerRef} className="magnetic-inner">
          {children}
        </span>
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={(node) => {
        elRef.current = node;
      }}
      type={buttonProps.type ?? 'button'}
      className={combinedClass}
      {...buttonProps}
    >
      <span ref={innerRef} className="magnetic-inner">
        {children}
      </span>
    </button>
  );
}
