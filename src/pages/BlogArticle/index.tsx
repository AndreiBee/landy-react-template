import { useTranslation } from "react-i18next";
import { Link, Navigate, useParams } from "react-router-dom";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import PageMeta, { SITE_URL } from "../../components/PageMeta";
import JsonLd from "../../components/JsonLd";
import { getLanguage, Language, SUPPORTED_LANGUAGES } from "../../translation";
import { localizePath, useLocalizedPath } from "../../common/utils/localize";
import { Container, Section, Eyebrow, Lead, Card, Grid } from "../../components/ui/layout";
import Icon from "../../components/ui/Icon";
import CtaBand from "../../components/sections/CtaBand";
import ArticleCover from "../../components/blog/ArticleCover";
import ArticleCard from "../../components/blog/ArticleCard";
import { formatDate, getArticles, readingMinutes } from "../../components/blog/articles";
import NotFound from "../NotFound";

const { color, bp, radius } = theme;

const Hero = styled.header`
  padding: clamp(40px, 6vw, 80px) 0 clamp(40px, 5vw, 64px);
  background: radial-gradient(900px 420px at 90% -20%, rgba(255, 130, 92, 0.14), transparent 65%), ${color.bg};
  border-bottom: 1px solid ${color.line};
`;

const HeroGrid = styled.div`
  display: grid;
  grid-template-columns: 1.35fr 0.65fr;
  gap: clamp(28px, 5vw, 64px);
  align-items: center;

  ${bp.md} {
    grid-template-columns: 1fr;
  }

  h1 {
    font-size: clamp(2rem, 4.2vw, 3rem);
  }
`;

const HeroText = styled.div`
  display: grid;
  gap: 18px;
  justify-items: start;
`;

const CoverWrap = styled.div`
  ${bp.md} {
    max-width: 360px;
  }
`;

const Breadcrumbs = styled.nav`
  font-size: 0.9rem;
  color: ${color.muted};

  ol {
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin: 0;
    padding: 0;
  }

  li + li::before {
    content: "/";
    margin-right: 6px;
    color: ${color.line};
  }

  a {
    color: ${color.muted};
  }

  a:hover {
    color: ${color.brand};
  }
`;

const Meta = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  font-size: 0.9rem;
  color: ${color.muted};
`;

const Body = styled(Card)`
  max-width: 780px;
  margin: 0 auto;
  padding: clamp(28px, 5vw, 56px);
  display: grid;
  gap: 36px;
  font-size: 1.07rem;
  line-height: 1.8;

  h2 {
    font-size: 1.45rem;
    margin-bottom: 12px;
  }

  section p + p {
    margin-top: 14px;
  }

  ul {
    list-style: none;
    display: grid;
    gap: 12px;
    margin-top: 4px;
  }

  li {
    display: flex;
    gap: 12px;
  }

  li svg {
    flex: none;
    margin-top: 7px;
    color: ${color.accentDeep};
  }
`;

const Tip = styled.aside`
  display: flex;
  gap: 16px;
  padding: 22px 24px;
  border-radius: ${radius.md};
  background: linear-gradient(135deg, #fff4ef, #fff);
  border: 1px solid #ffd9cc;

  strong {
    display: block;
    margin-bottom: 4px;
    color: ${color.accentText};
    font-size: 0.8rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  > svg {
    flex: none;
    margin-top: 4px;
    color: ${color.accentDeep};
  }

  p {
    color: ${color.ink};
  }
`;

const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding-top: 24px;
  border-top: 1px solid ${color.line};
`;

const Tags = styled.ul`
  && {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin: 0;
  }

  li {
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 0.8rem;
    font-weight: 650;
    color: ${color.brand};
    background: ${color.tint};
  }
`;

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;

  svg {
    transform: rotate(180deg);
  }
`;

const Related = styled.div`
  max-width: ${theme.width.container};
  margin: clamp(56px, 7vw, 88px) auto 0;

  > h2 {
    margin-bottom: 28px;
  }
`;

const BlogArticle = () => {
  const { t, i18n } = useTranslation();
  const lang = getLanguage(i18n.language);
  const lp = useLocalizedPath();
  const { slug } = useParams();

  const articles = getArticles(lang);
  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    // Switching language keeps the slug from the other language: find the
    // same article there and redirect to this language's address.
    const other = SUPPORTED_LANGUAGES.flatMap((l) => getArticles(l)).find((a) => a.slug === slug);
    const match = other && articles.find((a) => a.id === other.id);
    return match ? <Navigate replace to={lp(`/blog/${match.slug}`)} /> : <NotFound />;
  }

  const paths = Object.fromEntries(
    SUPPORTED_LANGUAGES.map((l) => [l, `/blog/${getArticles(l).find((a) => a.id === article.id)?.slug ?? article.slug}`])
  ) as Record<Language, string>;
  const url = `${SITE_URL}${localizePath(lang, paths[lang])}`;
  const minutes = readingMinutes(article);

  // Same topic first, then the newest others.
  const related = [
    ...articles.filter((a) => a.id !== article.id && a.category === article.category),
    ...articles.filter((a) => a.id !== article.id && a.category !== article.category),
  ].slice(0, 3);

  return (
    <>
      <PageMeta title={`${article.title} | Arvion`} description={article.description} paths={paths} type="article" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              "@id": `${url}#article`,
              headline: article.title,
              description: article.description,
              image: `${SITE_URL}/img/og-image.jpg`,
              datePublished: article.published,
              ...(article.updated ? { dateModified: article.updated } : {}),
              inLanguage: lang,
              mainEntityOfPage: url,
              keywords: article.tags.join(", "),
              articleSection: t(`cat_${article.category}`),
              timeRequired: `PT${minutes}M`,
              author: { "@id": `${SITE_URL}/#organization` },
              publisher: { "@id": `${SITE_URL}/#organization` },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Arvion", item: `${SITE_URL}${localizePath(lang, "/")}` },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}${localizePath(lang, "/blog")}` },
                { "@type": "ListItem", position: 3, name: article.title, item: url },
              ],
            },
          ],
        }}
      />

      <Hero>
        <Container>
          <HeroGrid>
            <HeroText>
              <Breadcrumbs aria-label={t("breadcrumbs")}>
                <ol>
                  <li>
                    <Link to={lp("/")}>Arvion</Link>
                  </li>
                  <li>
                    <Link to={lp("/blog")}>Blog</Link>
                  </li>
                  <li>
                    <Link to={`${lp("/blog")}?topic=${article.category}`}>{t(`cat_${article.category}`)}</Link>
                  </li>
                </ol>
              </Breadcrumbs>
              <Eyebrow>{t(`cat_${article.category}`)}</Eyebrow>
              <h1>{article.title}</h1>
              <Lead>{article.intro}</Lead>
              <Meta>
                <span>
                  {t("published")} <time dateTime={article.published}>{formatDate(article.published, lang)}</time>
                </span>
                {article.updated && article.updated !== article.published && (
                  <span>
                    {t("updated")} <time dateTime={article.updated}>{formatDate(article.updated, lang)}</time>
                  </span>
                )}
                <span>{t("readingTime", { min: minutes })}</span>
              </Meta>
            </HeroText>
            <CoverWrap>
              <ArticleCover category={article.category} icon={article.icon} large />
            </CoverWrap>
          </HeroGrid>
        </Container>
      </Hero>

      <Section $tone="tint">
        <Container>
          <Body as="article">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.text?.map((p) => (
                  <p key={p.slice(0, 32)}>{p}</p>
                ))}
                {section.list && (
                  <ul>
                    {section.list.map((item) => (
                      <li key={item}>
                        <Icon name="check" size={16} strokeWidth={2.4} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            <Tip>
              <Icon name="sparkle" size={24} />
              <div>
                <strong>{t("ourTip")}</strong>
                <p>{article.tip}</p>
              </div>
            </Tip>

            <Footer>
              <Tags aria-label={t("tags")}>
                {article.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </Tags>
              <Back to={lp("/blog")}>
                <Icon name="arrowRight" size={18} strokeWidth={2.2} />
                {t("allArticles")}
              </Back>
            </Footer>
          </Body>

          <Related>
            <h2>{t("keepReading")}</h2>
            <Grid $cols={3} $gap="24px">
              {related.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </Grid>
          </Related>
        </Container>
      </Section>
      <CtaBand spaced />
    </>
  );
};

export default BlogArticle;
