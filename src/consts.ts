// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'レンコン畑でつかまえて';
export const SITE_DESCRIPTION = 'DatabricksやAWSを使ったデータ基盤づくり、DSPyなどによる生成AIの活用、PostgreSQLの運用やRustでのツール開発まで、実際に手を動かして確かめたことを書いているjyuchの個人ブログです。イベントや勉強会の参加レポート、情報処理技術者試験などの資格試験の受験記、年ごとの振り返りも投稿しています。';
/** Whether the site is published on the production domain (determined by `site` in astro.config.mjs) */
export const IS_PRODUCTION = new URL(import.meta.env.SITE).hostname === 'www.jyuch.dev';
/** Image shown when a page is shared on social media (common to all pages, 300x300) */
export const OG_IMAGE = '/img/jyuch.jpg';
export const GOOGLE_ANALYTICS_ID = 'G-1F9LYQGGMB';
