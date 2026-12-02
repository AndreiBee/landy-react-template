import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import { theme } from "../../styles/theme";
import { getLanguage } from "../../translation";
import { useLocalizedPath } from "../../common/utils/localize";
import Icon from "../ui/Icon";
import ArticleCover from "./ArticleCover";
import { Article, formatDate, readingMinutes } from "./articles";

const { color, radius, shadow } = theme;

const Card = styled.article`
  position: relative;
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr;
  overflow: hidden;
  border-radius: ${radius.lg};
  background: ${color.surface};
  border: 1px solid ${color.line};
  box-shadow: ${shadow.sm};
  transition: transform 0.25s ease, box-shadow 0.25s ease;

  &:hover,
  &:focus-within {
    transform: translateY(-4px);
    box-shadow: ${shadow.md};
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 22px 24px 24px;

  h2,
  h3 {
    font-size: 1.15rem;
    line-height: 1.3;
  }

  /* the whole card is clickable via the title link */
  h2 a,
  h3 a {
    color: ${color.ink};
  }

  h2 a::after,
  h3 a::after {
    content: "";
    position: absolute;
    inset: 0;
  }

  p {
    font-size: 0.95rem;
    color: ${color.text};
  }
`;

const Category = styled.span`
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${color.accentText};
`;

const Meta = styled.p`
  && {
    margin-top: auto;
    padding-top: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 0.85rem;
    color: ${color.muted};
  }

  svg {
    flex: none;
  }
`;

const ArticleCard = ({ article, headingLevel = 3 }: { article: Article; headingLevel?: 2 | 3 }) => {
  const { t, i18n } = useTranslation();
  const lang = getLanguage(i18n.language);
  const lp = useLocalizedPath();
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <Card>
      <ArticleCover category={article.category} icon={article.icon} />
      <Body>
        <Category>{t(`cat_${article.category}`)}</Category>
        <Heading>
          <Link to={lp(`/blog/${article.slug}`)}>{article.title}</Link>
        </Heading>
        <p>{article.description}</p>
        <Meta>
          <Icon name="clock" size={15} />
          <time dateTime={article.published}>{formatDate(article.published, lang)}</time>
          <span aria-hidden="true">·</span>
          {t("readingTime", { min: readingMinutes(article) })}
        </Meta>
      </Body>
    </Card>
  );
};

export default ArticleCard;
