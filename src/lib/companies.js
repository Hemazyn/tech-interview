export const companies = [
  { name: "Meta", slug: "meta", tier: "MAMAA" },
  { name: "Apple", slug: "apple", tier: "MAMAA" },
  { name: "Microsoft", slug: "microsoft", tier: "MAMAA" },
  { name: "Amazon", slug: "amazon", tier: "MAMAA" },
  { name: "Google", slug: "google", tier: "MAMAA" },
  { name: "NVIDIA", slug: "nvidia", tier: "MANGOS" },
  { name: "OpenAI", slug: "openai", tier: "MANGOS" },
  { name: "Anthropic", slug: "anthropic", tier: "MANGOS" },
  { name: "SpaceX", slug: "spacex", tier: "MANGOS" },
  { name: "Netflix", slug: "netflix", tier: "MANGOS" },
  { name: "Stripe", slug: "stripe", tier: "Top Tier" },
  { name: "Airbnb", slug: "airbnb", tier: "Top Tier" },
  { name: "Uber", slug: "uber", tier: "Top Tier" },
  { name: "LinkedIn", slug: "linkedin", tier: "Top Tier" },
  { name: "Salesforce", slug: "salesforce", tier: "Top Tier" },
  { name: "Shopify", slug: "shopify", tier: "Top Tier" },
  { name: "Spotify", slug: "spotify", tier: "Top Tier" },
  { name: "Pinterest", slug: "pinterest", tier: "Top Tier" },
  { name: "Atlassian", slug: "atlassian", tier: "Top Tier" },
  { name: "Datadog", slug: "datadog", tier: "Top Tier" },
]

export const companyOptions = companies.map(({ name, slug, tier }) => ({
  value: slug,
  label: name,
  description: `${tier} — interview style focus`,
}))

export const companyNames = companies.map((c) => c.name)
