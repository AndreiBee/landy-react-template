import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import TestimonialsContent from "../../content/Testimonials.json";
import { getLanguage } from "../../translation";
import { Container, Section, SectionHeader } from "../ui/layout";
import Reveal from "../ui/Reveal";
import Icon from "../ui/Icon";

const { color, radius, shadow, bp } = theme;

interface Testimonial {
  quote: string;
  name: string;
  rating?: number;
  role?: string;
  company?: string;
}

const INTERVAL_MS = 5000; // time each quote stays in the centre

/*
 * All cards sit in the same grid cell (so the stage is as tall as the
 * tallest quote) and are moved sideways relative to the centre:
 * offset 0 = centre, ±1 = the half-visible neighbours, the rest hidden.
 */
const Stage = styled.div`
  position: relative;
  display: grid;
  justify-items: center;
  overflow: hidden;
  padding: 12px 0 20px;
  touch-action: pan-y;
  --gap: 28px;
  /* soften the cut-off neighbours at the edges */
  mask-image: linear-gradient(90deg, transparent 0, #000 14%, #000 86%, transparent 100%);

  ${bp.sm} {
    --gap: 12px;
    mask-image: linear-gradient(90deg, transparent 0, #000 5%, #000 95%, transparent 100%);
  }
`;

const Slide = styled.div<{ $offset: number }>`
  grid-area: 1 / 1;
  display: flex;
  width: min(580px, 74vw);
  transform: translateX(calc(${({ $offset }) => $offset} * (100% + var(--gap))))
    scale(${({ $offset }) => ($offset === 0 ? 1 : 0.92)});
  opacity: ${({ $offset }) => ($offset === 0 ? 1 : Math.abs($offset) === 1 ? 0.45 : 0)};
  transition: transform 0.8s cubic-bezier(0.22, 0.7, 0.2, 1), opacity 0.8s ease;
  cursor: ${({ $offset }) => (Math.abs($offset) === 1 ? "pointer" : "default")};
  pointer-events: ${({ $offset }) => (Math.abs($offset) <= 1 ? "auto" : "none")};

  /* narrower on phones so the neighbours still peek in at the sides */
  ${bp.sm} {
    width: 70vw;
  }
`;

const Quote = styled.figure`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  margin: 0;
  padding: clamp(26px, 4vw, 40px) clamp(22px, 4vw, 40px) clamp(24px, 3vw, 32px);
  border-radius: ${radius.lg};
  background: #fff;
  border: 1px solid ${color.line};
  box-shadow: ${shadow.md};

  &::before {
    content: "“";
    position: absolute;
    top: 8px;
    right: 26px;
    font-size: 6rem;
    line-height: 1;
    font-weight: 800;
    color: ${color.tint};
  }

  blockquote {
    position: relative;
    margin: 0;
    font-size: clamp(1rem, 1.6vw, 1.15rem);
    line-height: 1.7;
    color: ${color.ink};
  }

  figcaption {
    margin-top: auto;
    font-size: 0.9rem;
    color: ${color.muted};
  }

  figcaption strong {
    display: block;
    color: ${color.ink};
    font-size: 1rem;
  }
`;

const Stars = styled.div`
  position: relative;
  display: flex;
  gap: 3px;
  color: #f5a524;

  svg {
    width: 20px;
    height: 20px;
  }
`;

const Controls = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 14px;
  margin-top: 6px;
`;

const RoundButton = styled.button`
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid ${color.line};
  background: #fff;
  color: ${color.brand};
  cursor: pointer;
  transition: border-color 0.2s ease, background 0.2s ease;

  &:hover {
    border-color: ${color.brand};
    background: ${color.tint};
  }

  svg {
    width: 18px;
    height: 18px;
  }

  .flip {
    transform: rotate(180deg);
  }
`;

const Dots = styled.div`
  display: flex;
  gap: 8px;

  button {
    width: 8px;
    height: 8px;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: ${color.line};
    cursor: pointer;
    transition: width 0.3s ease, background 0.3s ease;
  }

  button[aria-current="true"] {
    width: 22px;
    background: ${color.brand};
  }

  ${bp.sm} {
    display: none;
  }
`;

const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
    <path d="M12 2.8l2.85 5.78 6.38.93-4.62 4.5 1.09 6.35L12 17.36l-5.7 3 1.09-6.35-4.62-4.5 6.38-.93z" />
  </svg>
);

const QuoteCard = ({ item }: { item: Testimonial }) => {
  const { t } = useTranslation();
  const rating = Math.max(0, Math.min(5, Math.round(item.rating ?? 0)));
  return (
    <Quote>
      {rating > 0 && (
        <Stars role="img" aria-label={t("ratingLabel", { rating })}>
          {Array.from({ length: rating }, (_, i) => (
            <StarIcon key={i} />
          ))}
        </Stars>
      )}
      <blockquote>
        <p>{item.quote}</p>
      </blockquote>
      <figcaption>
        <strong>{item.name}</strong>
        {[item.role, item.company].filter(Boolean).join(", ")}
      </figcaption>
    </Quote>
  );
};

/** Position of card i relative to the active one, wrapped to -n/2..n/2. */
const offsetOf = (i: number, active: number, n: number) => {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
};

/**
 * "What our clients say": real client quotes from
 * src/content/Testimonials.json in an endless, auto-advancing carousel. One
 * quote sits in the centre with its neighbours half-visible on each side.
 * Moves every few seconds; pauses on hover, keyboard focus, when the tab is
 * hidden and via the Pause button. Arrows, dots, clicking a side quote and
 * swiping also move it. Renders nothing while the list is empty.
 */
const Testimonials = () => {
  const { t, i18n } = useTranslation();
  const items = (TestimonialsContent[getLanguage(i18n.language)] ?? []) as Testimonial[];
  const n = items.length;

  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false); // by the Pause button
  const [held, setHeld] = useState(false); // hover or keyboard focus
  const touchX = useRef<number | null>(null);

  const go = useCallback((step: number) => setActive((a) => (((a + step) % n) + n) % n), [n]);

  // Start from the first quote again when the language (and list) changes.
  useEffect(() => setActive(0), [i18n.language]);

  useEffect(() => {
    if (paused || held || n < 2) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") go(1);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, held, n, go]);

  if (n === 0) return null;

  return (
    <Section $tone="tint" aria-labelledby="testimonials-title">
      <Container>
        <Reveal>
          <SectionHeader
            eyebrow={t("testimonialsEyebrow")}
            title={<span id="testimonials-title">{t("testimonialsTitle")}</span>}
            center
          />
        </Reveal>
      </Container>

      <div
        role="region"
        aria-roledescription={t("carousel")}
        aria-labelledby="testimonials-title"
        onMouseEnter={() => setHeld(true)}
        onMouseLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHeld(false);
        }}
      >
        <Stage
          aria-live={paused || held ? "polite" : "off"}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          }}
        >
          {items.map((item, i) => {
            const offset = offsetOf(i, active, n);
            return (
              <Slide
                key={`${item.name}-${i}`}
                $offset={offset}
                role="group"
                aria-roledescription={t("slide")}
                aria-label={t("slideLabel", { current: i + 1, total: n })}
                aria-hidden={offset !== 0}
                onClick={() => offset !== 0 && go(offset)}
              >
                <QuoteCard item={item} />
              </Slide>
            );
          })}
        </Stage>

        <Controls>
          <RoundButton type="button" onClick={() => go(-1)} aria-label={t("prevTestimonial")}>
            <Icon name="arrowRight" size={18} strokeWidth={2.2} className="flip" />
          </RoundButton>
          <RoundButton
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? t("playTestimonials") : t("pauseTestimonials")}
            title={paused ? t("playTestimonials") : t("pauseTestimonials")}
          >
            {paused ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 4.5v15l12.5-7.5z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="4.5" width="4" height="15" rx="1" />
                <rect x="14" y="4.5" width="4" height="15" rx="1" />
              </svg>
            )}
          </RoundButton>
          <RoundButton type="button" onClick={() => go(1)} aria-label={t("nextTestimonial")}>
            <Icon name="arrowRight" size={18} strokeWidth={2.2} />
          </RoundButton>
        </Controls>

        <Controls>
          <Dots>
            {items.map((item, i) => (
              <button
                key={`dot-${item.name}-${i}`}
                type="button"
                aria-label={t("slideLabel", { current: i + 1, total: n })}
                aria-current={i === active}
                onClick={() => setActive(i)}
              />
            ))}
          </Dots>
        </Controls>
      </div>
    </Section>
  );
};

export default Testimonials;
