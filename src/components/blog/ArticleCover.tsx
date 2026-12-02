import styled from "styled-components";
import { theme } from "../../styles/theme";
import Icon, { IconName } from "../ui/Icon";
import { Category } from "./articles";

const { color, radius } = theme;

// One look per category, all within the site's navy/orange palette.
const backgrounds: Record<Category, string> = {
  planning: `radial-gradient(240px 160px at 100% 0%, rgba(255,130,92,0.35), transparent 70%),
    linear-gradient(135deg, ${color.brand}, ${color.brandSoft})`,
  operations: `radial-gradient(240px 160px at 0% 100%, rgba(79,91,213,0.55), transparent 70%),
    linear-gradient(135deg, ${color.brandDeep}, #1d2a7a)`,
  growth: `radial-gradient(260px 180px at 100% 100%, rgba(255,130,92,0.55), transparent 70%),
    linear-gradient(135deg, ${color.brand}, #3a2a7a)`,
};

const Wrap = styled.div<{ $category: Category; $large?: boolean }>`
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  aspect-ratio: ${({ $large }) => ($large ? "4 / 3" : "16 / 9")};
  border-radius: ${({ $large }) => ($large ? radius.lg : "0")};
  background: ${({ $category }) => backgrounds[$category]};
  color: #fff;

  /* dot grid */
  &::before {
    content: "";
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgba(255, 255, 255, 0.12) 1.2px, transparent 1.2px);
    background-size: 18px 18px;
    mask-image: linear-gradient(135deg, transparent 20%, #000 90%);
  }

  /* large faint icon in the corner */
  > svg:first-child {
    position: absolute;
    right: -6%;
    bottom: -14%;
    width: 58%;
    height: auto;
    opacity: 0.1;
  }
`;

const Badge = styled.span<{ $large?: boolean }>`
  position: relative;
  display: grid;
  place-items: center;
  width: ${({ $large }) => ($large ? "96px" : "64px")};
  height: ${({ $large }) => ($large ? "96px" : "64px")};
  border-radius: ${({ $large }) => ($large ? "26px" : "18px")};
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(6px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.18);
`;

/** Decorative cover for an article: category colour + its icon. */
const ArticleCover = ({ category, icon, large }: { category: Category; icon: string; large?: boolean }) => (
  <Wrap $category={category} $large={large} aria-hidden="true">
    <Icon name={icon as IconName} size={200} strokeWidth={1.2} />
    <Badge $large={large}>
      <Icon name={icon as IconName} size={large ? 44 : 30} strokeWidth={1.8} />
    </Badge>
  </Wrap>
);

export default ArticleCover;
