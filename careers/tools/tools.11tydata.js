// One Markdown file per tool (or bonus card) in this folder.
// Live tools get a page at /careers/tools/<slug>/. Drafts stay in the
// collection (so lists can show them as "coming soon") but get no page.
const SITE = "https://www.adityajhunjhunwala.com";
const DOOR_LABELS = { students: "Students", parents: "Parents", educators: "Educators", counsellors: "Counsellors" };

const isLive = (data) => data.status === "live" && !data.bonus;

module.exports = {
  tags: ["careerTool"],
  layout: "careers-tool.njk",
  eleventyComputed: {
    permalink: (data) => (isLive(data) ? `/careers/tools/${data.slug}/` : false),
    description: (data) => data.summary,
    jsonLd: (data) => {
      if (!isLive(data)) return undefined;
      const url = `${SITE}/careers/tools/${data.slug}/`;
      const ld = {
        "@context": "https://schema.org",
        "@type": "LearningResource",
        name: data.title,
        description: data.summary,
        url,
        learningResourceType: "Worksheet",
        isAccessibleForFree: true,
        inLanguage: "en-IN",
        teaches: data.question,
        audience: (data.doors || []).map((d) => ({ "@type": "Audience", audienceType: DOOR_LABELS[d] || d })),
        author: { "@type": "Person", name: "Aditya Jhunjhunwala", url: SITE + "/" },
        isPartOf: { "@type": "CollectionPage", name: "Career clarity: tool library", url: `${SITE}/careers/tools/` }
      };
      return JSON.stringify(ld, null, 2);
    }
  }
};
