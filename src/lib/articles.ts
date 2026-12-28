import data from "../../data/articles.json";

export type Article = {
  slug: string;
  title: string;
  summary: string;
  date: string;
  body: string[];
};

export const articles = data.articles as Article[];

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug);
}
