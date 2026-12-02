import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import TestimonialsContent from "../../content/Testimonials.json";
import { getLanguage } from "../../translation";
import { Container, Section, SectionHeader } from "../ui/layout";
import Reveal from "../ui/Reveal";

const { color, radius, shadow, bp } = theme;

/* Cards flow into columns (masonry), so any number of quotes of any
   length fills the space without gaps or a stranded last card. */
const Columns = styled.div`
  columns: 3;
  column-gap: 24px;

  ${bp.lg} {
    columns: 2;
  }

  ${bp.sm} {
    columns: 1;
  }

  > div {
    break-inside: avoid;
    margin-bottom: 24px;
  }
`;

interface Testimonial {
  quote: string;
  name: string;
  role?: string;
  company?: string;
}

const Quote = styled.figure`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 0;
  padding: 32px 28px 28px;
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
    font-size: 1.05rem;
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

/**
 * "What our clients say". Shows real client quotes from
 * src/content/Testimonials.json and renders nothing while that list is empty.
 */
const Testimonials = () => {
  const { t, i18n } = useTranslation();
  const items = (TestimonialsContent[getLanguage(i18n.language)] ?? []) as Testimonial[];
  if (items.length === 0) return null;

  return (
    <Section $tone="tint" aria-labelledby="testimonials-title">
      <Container>
        <Reveal>
          <SectionHeader eyebrow={t("testimonialsEyebrow")} title={<span id="testimonials-title">{t("testimonialsTitle")}</span>} center />
        </Reveal>
        <Columns>
          {items.map((item, i) => (
            <Reveal key={item.name + i} delay={(i % 3) * 90}>
              <Quote>
                <blockquote>
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption>
                  <strong>{item.name}</strong>
                  {[item.role, item.company].filter(Boolean).join(", ")}
                </figcaption>
              </Quote>
            </Reveal>
          ))}
        </Columns>
      </Container>
    </Section>
  );
};

export default Testimonials;
