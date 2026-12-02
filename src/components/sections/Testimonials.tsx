import { useState } from "react";
import { useTranslation } from "react-i18next";
import styled, { css, keyframes } from "styled-components";
import { theme } from "../../styles/theme";
import TestimonialsContent from "../../content/Testimonials.json";
import { getLanguage } from "../../translation";
import { Container, Section, SectionHeader } from "../ui/layout";
import Reveal from "../ui/Reveal";

const { color, radius, shadow, bp } = theme;

interface Testimonial {
  quote: string;
  name: string;
  rating?: number;
  role?: string;
  company?: string;
}

const CARD_WIDTH = 360;
const CARD_WIDTH_SM = 290;
const GAP = 24;
const SECONDS_PER_CARD = 7;

// The track holds the quotes twice; moving it by exactly one copy (half its
// width) and starting again makes the loop seamless.
const scroll = keyframes`
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
`;

const Viewport = styled.div`
  position: relative;
  overflow: hidden;
  padding: 8px 0 16px;
  /* fade the edges so cards glide in and out */
  mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);

  @media (prefers-reduced-motion: reduce) {
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    mask-image: none;
  }
`;

const Track = styled.ul<{ $count: number; $paused: boolean }>`
  list-style: none;
  display: flex;
  width: max-content;
  margin: 0;
  padding: 0;
  animation: ${scroll} ${({ $count }) => $count * SECONDS_PER_CARD}s linear infinite;
  ${({ $paused }) =>
    $paused &&
    css`
      animation-play-state: paused;
    `}

  /* stop while someone is reading or tabbing through the quotes */
  ${Viewport}:hover &,
  &:focus-within {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Item = styled.li`
  display: flex;
  width: ${CARD_WIDTH}px;
  flex: none;
  /* spacing as a margin (not flex gap) so both copies are exactly equal
     in width and the loop has no jump */
  margin-right: ${GAP}px;
  scroll-snap-align: start;

  ${bp.sm} {
    width: ${CARD_WIDTH_SM}px;
  }

  /* the duplicate set exists only for the animation */
  @media (prefers-reduced-motion: reduce) {
    &[aria-hidden="true"] {
      display: none;
    }
  }
`;

const Quote = styled.figure`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  margin: 0;
  padding: 28px 26px 26px;
  border-radius: ${radius.lg};
  background: #fff;
  border: 1px solid ${color.line};
  box-shadow: ${shadow.sm};

  &::before {
    content: "“";
    position: absolute;
    top: 6px;
    right: 22px;
    font-size: 5rem;
    line-height: 1;
    font-weight: 800;
    color: ${color.tint};
  }

  blockquote {
    position: relative;
    margin: 0;
    font-size: 1.02rem;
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
    font-size: 0.98rem;
  }
`;

const Stars = styled.div`
  position: relative;
  display: flex;
  gap: 3px;
  color: #f5a524;

  svg {
    width: 18px;
    height: 18px;
  }
`;

const Controls = styled.div`
  display: flex;
  justify-content: center;
  margin-top: 8px;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

const PauseButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid ${color.line};
  background: #fff;
  font-size: 0.88rem;
  font-weight: 650;
  color: ${color.text};
  cursor: pointer;

  &:hover {
    border-color: ${color.brand};
    color: ${color.brand};
  }

  svg {
    width: 14px;
    height: 14px;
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

/**
 * "What our clients say": an endless, slowly moving strip of real client
 * quotes from src/content/Testimonials.json (nothing is rendered while the
 * list is empty). It pauses on hover, on keyboard focus and with the
 * Pause button, and stays still for visitors who prefer reduced motion.
 */
const Testimonials = () => {
  const { t, i18n } = useTranslation();
  const [paused, setPaused] = useState(false);
  const items = (TestimonialsContent[getLanguage(i18n.language)] ?? []) as Testimonial[];
  if (items.length === 0) return null;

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

      <Viewport>
        <Track $count={items.length} $paused={paused}>
          {items.map((item, i) => (
            <Item key={`a${i}`}>
              <QuoteCard item={item} />
            </Item>
          ))}
          {/* Second copy for the seamless loop; hidden from screen readers and keyboard. */}
          {items.map((item, i) => (
            <Item key={`b${i}`} aria-hidden="true">
              <QuoteCard item={item} />
            </Item>
          ))}
        </Track>
      </Viewport>

      <Controls>
        <PauseButton type="button" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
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
          {paused ? t("playTestimonials") : t("pauseTestimonials")}
        </PauseButton>
      </Controls>
    </Section>
  );
};

export default Testimonials;
