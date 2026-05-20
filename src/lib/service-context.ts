export const SERVICES = [
  {
    id: 1,
    title: "Conversion-Focused Landing Page",
    category: "Landing Page",
    description: "High-converting landing pages for leads/sales.",
    price: "$1,000 – $2,500",
    features: ["Custom conversion-focused design", "Mobile responsive design", "Fast performance optimization"]
  },
  {
    id: 2,
    title: "Full Shopify / WooCommerce Store Setup",
    category: "E-commerce",
    description: "Complete setup of a fully branded ecommerce store.",
    price: "$2,000 – $5,000",
    features: ["Theme customization", "Payment gateway integration", "Automated email flows"]
  },
  {
    id: 3,
    title: "Website Redesign",
    category: "Web Design",
    description: "Modern UI/UX and performance upgrade for existing websites.",
    price: "$2,000 – $5,000",
    features: ["Custom page design", "Social media integration", "Lead generation forms"]
  },
  {
    id: 4,
    title: "Meta Ads Funnel Setup & Optimization",
    category: "Advertising",
    description: "Scalable customer acquisition via Meta ads.",
    price: "$1,500 – $3,500",
    features: ["Tracking setup", "Campaign structure creation", "Creative direction"]
  },
  {
    id: 5,
    title: "Google Ads Lead Generation Setup",
    category: "Advertising",
    description: "High-intent customer targeting via Google Search.",
    price: "$1,200 – $3,000",
    features: ["Keyword targeting strategy", "Conversion tracking integration", "Performance optimization"]
  },
  {
    id: 6,
    title: "LinkedIn B2B Lead Generation System",
    category: "B2B Outreach",
    description: "Automated B2B lead generation via LinkedIn.",
    price: "$1,500 – $3,000",
    features: ["Profile optimization", "Outreach messaging sequences", "Automation setup"]
  },
  {
    id: 7,
    title: "Full Sales & Lead Funnel Build",
    category: "Sales Funnel",
    description: "Complete funnel system from lead capture to conversion.",
    price: "$2,000 – $5,000",
    features: ["Funnel pages", "Email automation flows", "Lead tracking system"]
  },
  {
    id: 8,
    title: "Video Ads Production",
    category: "Video Marketing",
    description: "AI and motion graphics marketing videos.",
    price: "$2,000 – $4,000",
    features: ["Script creation", "Professional editing", "Motion graphics"]
  },
  {
    id: 9,
    title: "AI Content Generation & Auto Posting",
    category: "Automation",
    description: "Automated social media content system.",
    price: "$1,500",
    features: ["AI image generation", "Automated scheduling", "Social media publishing"]
  },
  {
    id: 10,
    title: "CGI-Based Video Editing",
    category: "Video Production",
    description: "High-end cinematic marketing visuals using CGI.",
    price: "$900",
    features: ["Advanced visual effects", "Professional CGI editing", "Cinematic transitions"]
  },
  {
    id: 11,
    title: "Marketing & Business Automation",
    category: "Workflow",
    description: "Custom workflows connecting operations and marketing.",
    price: "Custom pricing",
    features: ["Automation workflow design", "Tool integration", "System optimization"]
  }
];

export const PRESET_SERVICES_CONTEXT = SERVICES.map(s => `${s.id}. ${s.title}: ${s.description} Price: ${s.price}`).join('\n');

export const COMPANY_ABOUT = "Crazy Turtle is a 360-degree marketing agency specializing in building digital systems, marketing funnels, advertising campaigns, and automation solutions that help businesses grow online.";