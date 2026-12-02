import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import PageMeta from "../../components/PageMeta";
import { getLanguage } from "../../translation";
import { Container, Section, Grid } from "../../components/ui/layout";
import Reveal from "../../components/ui/Reveal";
import PageHero from "../../components/sections/PageHero";
import CtaBand from "../../components/sections/CtaBand";
import ArticleCard from "../../components/blog/ArticleCard";
import { CATEGORIES, Category, getArticles } from "../../components/blog/articles";

const { color } = theme;

const Filters = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 36px;
`;

const Chip = styled.button`
  padding: 9px 18px;
  border-radius: 999px;
  border: 1px solid ${color.line};
  background: #fff;
  font-size: 0.92rem;
  font-weight: 650;
  color: ${color.text};
  cursor: pointer;
  transition: background 0.2s ease, color 0.2s ease, border-color 0.2s ease;

  &:hover {
    border-color: ${color.brand};
    color: ${color.brand};
  }

  &[aria-pressed="true"] {
    background: ${color.brand};
    border-color: ${color.brand};
    color: #fff;
  }
`;

const Count = styled.p`
  margin: -20px 0 24px;
  font-size: 0.9rem;
  color: ${color.muted};
`;

const Blog = () => {
  const { t, i18n } = useTranslation();
  const lang = getLanguage(i18n.language);
  const [params, setParams] = useSearchParams();
  const topicParam = params.get("topic");
  const topic = CATEGORIES.includes(topicParam as Category) ? (topicParam as Category) : null;

  const all = getArticles(lang);
  const articles = topic ? all.filter((a) => a.category === topic) : all;

  const choose = (next: Category | null) => {
    const updated = new URLSearchParams(params);
    if (next) updated.set("topic", next);
    else updated.delete("topic");
    setParams(updated, { replace: true, preventScrollReset: true });
  };

  return (
    <>
      <PageMeta page="blog" />
      <PageHero eyebrow="Blog" title={t("blogTitle")} lead={t("blogLead")} />

      <Section $tone="tint">
        <Container>
          <Filters role="group" aria-label={t("filterTopics")}>
            <Chip type="button" aria-pressed={topic === null} onClick={() => choose(null)}>
              {t("allTopics")}
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c} type="button" aria-pressed={topic === c} onClick={() => choose(c)}>
                {t(`cat_${c}`)}
              </Chip>
            ))}
          </Filters>
          <Count aria-live="polite">{t("articleCount", { count: articles.length })}</Count>
          <Grid $cols={3} $gap="24px">
            {articles.map((article, i) => (
              <Reveal key={article.id} delay={(i % 3) * 80}>
                <ArticleCard article={article} headingLevel={2} />
              </Reveal>
            ))}
          </Grid>
        </Container>
      </Section>
      <CtaBand spaced />
    </>
  );
};

export default Blog;
