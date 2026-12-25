export type FeedSource = {
  id: string;
  name: string;
  company?: string;
  url: string;
  kind: "rss" | "jsonfeed";
};

export const ARXIV_CATS = ["cs.AI", "cs.LG", "cs.CL", "cs.CV", "cs.RO", "cs.SE", "cs.DC", "stat.ML"] as const;

export const BLOG_FEEDS: FeedSource[] = [
  { id: "openai", name: "OpenAI", company: "OpenAI", url: "https://openai.com/news/rss.xml", kind: "rss" },
  { id: "anthropic", name: "Anthropic", company: "Anthropic", url: "https://www.anthropic.com/api/feed/q4", kind: "jsonfeed" },
  { id: "deepmind", name: "Google DeepMind", company: "Google DeepMind", url: "https://deepmind.google/blog/rss.xml", kind: "rss" },
  { id: "google-research", name: "Google Research", company: "Google", url: "https://research.google/blog/rss/", kind: "rss" },
  { id: "google-ai", name: "Google AI Blog", company: "Google", url: "https://blog.google/technology/ai/rss/", kind: "rss" },
  { id: "meta-eng", name: "Meta Engineering", company: "Meta", url: "https://engineering.fb.com/feed/", kind: "rss" },
  { id: "meta-ai", name: "Meta AI", company: "Meta", url: "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_meta_ai.xml", kind: "rss" },
  { id: "msr", name: "Microsoft Research", company: "Microsoft", url: "https://www.microsoft.com/en-us/research/feed/", kind: "rss" },
  { id: "nvidia", name: "NVIDIA", company: "NVIDIA", url: "https://developer.nvidia.com/blog/feed", kind: "rss" },
  { id: "apple-ml", name: "Apple ML", company: "Apple", url: "https://machinelearning.apple.com/rss.xml", kind: "rss" },
  { id: "amazon-science", name: "Amazon Science", company: "Amazon", url: "https://www.amazon.science/index.rss", kind: "rss" },
  { id: "hf-blog", name: "Hugging Face", company: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", kind: "rss" },
  { id: "qwen", name: "Qwen", company: "Qwen", url: "https://qwenlm.github.io/blog/index.xml", kind: "rss" },
  { id: "mistral", name: "Mistral", company: "Mistral", url: "https://mistral.ai/news/rss", kind: "rss" },
  { id: "cohere", name: "Cohere", company: "Cohere", url: "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_cohere.xml", kind: "rss" },
  { id: "xai", name: "xAI", company: "xAI", url: "https://raw.githubusercontent.com/Olshansk/rss-feeds/main/feeds/feed_xainews.xml", kind: "rss" },
  { id: "netflix", name: "Netflix Tech", company: "Netflix", url: "https://netflixtechblog.com/feed", kind: "rss" },
  { id: "airbnb", name: "Airbnb Engineering", company: "Airbnb", url: "https://medium.com/feed/airbnb-engineering", kind: "rss" },
  { id: "pinterest", name: "Pinterest Engineering", company: "Pinterest", url: "https://medium.com/feed/pinterest-engineering", kind: "rss" },
  { id: "stripe", name: "Stripe", company: "Stripe", url: "https://stripe.com/blog/feed.rss", kind: "rss" },
  { id: "cloudflare", name: "Cloudflare", company: "Cloudflare", url: "https://blog.cloudflare.com/rss/", kind: "rss" },
  { id: "github-blog", name: "GitHub Blog", company: "GitHub", url: "https://github.blog/feed/", kind: "rss" },
  { id: "spotify", name: "Spotify Engineering", company: "Spotify", url: "https://engineering.atspotify.com/feed/", kind: "rss" },
  { id: "databricks", name: "Databricks", company: "Databricks", url: "https://www.databricks.com/feed", kind: "rss" },
  { id: "dropbox", name: "Dropbox Tech", company: "Dropbox", url: "https://dropbox.tech/feed", kind: "rss" },
];

export const SKIPPED_SOURCES = [
  { id: "uber", name: "Uber Engineering", url: "https://www.uber.com/blog/engineering/rss/", reason: "HTTP 406 for automated clients" },
  { id: "linkedin", name: "LinkedIn Engineering", url: "https://www.linkedin.com/blog/engineering/feed", reason: "Returns HTML, not a feed" },
  { id: "deepseek-site", name: "DeepSeek site", url: "https://api-docs.deepseek.com/", reason: "No public RSS; GitHub releases used instead" },
  { id: "moonshot-site", name: "Moonshot blog", url: "https://www.kimi.com/blog/", reason: "No public RSS; GitHub releases used instead" },
] as const;
