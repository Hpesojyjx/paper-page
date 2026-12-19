// 页面内容集中在这里。链接留空时显示为占位，删掉对应条目即可隐藏。
// 本地图片、视频可以放在 index.html 旁边，填写相对路径，例如 "figure-1.webp"。
const paper = {
  title: "Paper Title",
  subtitle: "Paper subtitle",
  // 长标题可另填首屏短标题，正文仍显示完整标题。
  shortTitle: "",
  // 首屏背景影片，窄屏或省流量模式使用轻量版。正文视频单独配置。
  cover: {
    video: "media/film-1080.mp4?v=film10",
    mobile: "media/film-720.mp4?v=film10",
    image: "media/dawn.webp?v=film10",
  },
  authors: [
    { name: "First Author", affiliation: "1*", url: "" },
    { name: "Second Author", affiliation: "1,2*", url: "" },
    { name: "Third Author", affiliation: "2", url: "" },
  ],
  affiliations: ["First Affiliation", "Second Affiliation"],
  note: "* Equal contribution",
  links: [
    { label: "Paper", url: "", icon: "paper" },
    { label: "Code", url: "", icon: "code" },
    { label: "Model", url: "", icon: "model" },
  ],
  // 章节及内容块可以直接增删、调序。每节 id 需唯一，左侧目录自动生成。
  sections: [
    {
      id: "abstract", title: "Abstract",
      blocks: [
        { text: "Summarize the research question, the approach, and the main finding here." },
      ],
    },
    // 正文介绍视频就绪后可单独添加。
    // { id: "overview", title: "Full video", blocks: [{video: "media/overview.mp4"}] },
    {
      id: "contributions", title: "Contributions",
      blocks: [
        { list: ["First contribution", "Second contribution", "Third contribution"] },
      ],
    },
    {
      id: "method", title: "Method",
      blocks: [
        { text: "Describe the approach and explain how its main components work together." },
        { image: "", alt: "Method overview", caption: "Figure 1. Method overview." },
      ],
    },
    {
      id: "results", title: "Results",
      blocks: [
        { text: "Introduce the evaluation setting and summarize the comparison." },
        { table: [
          ["Method", "Metric A", "Metric B", "Metric C"],
          ["Baseline", "—", "—", "—"],
          ["Proposed method", "—", "—", "—"],
        ], caption: "Table 1. Main results." },
      ],
    },
    {
      id: "examples", title: "Demonstrations",
      blocks: [
        { gallery: [
          { image: "", alt: "Example 1", caption: "Figure 2. First example." },
          { image: "", alt: "Example 2", caption: "Figure 3. Second example." },
          { image: "", alt: "Example 3", caption: "Figure 4. Third example." },
        ] },
      ],
    },
    {
      id: "limitations", title: "Limitations",
      blocks: [
        { text: "Describe the limitations and where the method can fail." },
      ],
    },
    {
      id: "citation", title: "Citation",
      blocks: [
        { bibtex: `@misc{citation_key,
  title  = {Paper Title},
  author = {First Author and Second Author and Third Author},
  year   = {YYYY}
}` },
      ],
    },
  ],
};
