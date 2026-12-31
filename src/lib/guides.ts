/** In-app help for each screen. Keep it in step with what the API actually does. */
export interface GuideSection {
  heading: string;
  /** Numbered when `steps`, bulleted otherwise. */
  steps?: boolean;
  items: string[];
}
export interface Guide {
  title: string;
  intro: string;
  sections: GuideSection[];
}

export const GUIDES = {
  overview: {
    title: "Getting started",
    intro: "Three steps to start watching a website.",
    sections: [
      { heading: "Set up", steps: true, items: [
        "Add your website on the Websites page.",
        "Open it and verify that you own the domain.",
        "Create a monitor to check that it stays online.",
      ] },
      { heading: "Then", items: [
        "Choose email or Telegram alerts on the Notifications page.",
        "Run SEO, Performance and Security audits whenever you want a report on your site.",
      ] },
    ],
  },
  websites: {
    title: "Websites",
    intro: "A website must be added and verified before it can be monitored.",
    sections: [
      { heading: "Add a website", steps: true, items: [
        "Press Add website and enter a name and the full address, such as https://example.com.",
        "Open the website from the list and verify ownership.",
      ] },
      { heading: "Good to know", items: [
        "Groups are optional labels to help you organise sites.",
        "Your plan limits how many websites you can add.",
      ] },
    ],
  },
  website: {
    title: "Verify and monitor",
    intro: "Verification proves the site is yours. Checks start only after that.",
    sections: [
      { heading: "Verify with any one method", items: [
        "DNS TXT record: add the record where you manage your domain. It can take a few minutes to appear.",
        "Meta tag: paste the tag into the head section of your home page.",
        "File upload: publish the text file at the path shown.",
      ] },
      { heading: "After verifying", steps: true, items: [
        "Keep Monitoring switched on. While it is off, no checks run.",
        "Add a monitor for uptime.",
        "Look at Hack detection to see whether anything suspicious was found.",
      ] },
    ],
  },
  hackDetection: {
    title: "Hack detection",
    intro: "We compare your site with how it looked before and warn you about signs of a break-in.",
    sections: [
      { heading: "Checked every 15 minutes", items: [
        "Home page: defacement, crypto miners, spam wording, disguised scripts, hidden links, new script or frame sources, form targets, redirects and large text changes.",
        "Nameservers and mail servers.",
        "Google Safe Browsing warnings.",
      ] },
      { heading: "Checked every 6 hours", items: [
        "Up to 10 other pages.",
        "Cloaking: different content shown to search engines or to mobile visitors coming from Google.",
        "Check page now runs everything at once. It can take a minute.",
      ] },
      { heading: "If you get a warning", steps: true, items: [
        "Read the message and open your site to see what changed.",
        "If you made the change, an admin can press These changes are mine.",
        "If you did not, change your passwords, remove the unknown code and update your software. Ask your developer or host for help.",
        "Cloaking and Google Safe Browsing warnings cannot be accepted. They clear once the problem is fixed.",
      ] },
      { heading: "What it cannot see", items: [
        "Files and databases on your server, new admin users or failed logins.",
        "Content that appears only after JavaScript runs.",
        "A clean result does not prove the site has not been broken into.",
      ] },
      { heading: "Firewalls", items: [
        "Cloudflare, Wordfence or another firewall may block our checks, and your site can then look down when it is not.",
        "Look in the firewall log for blocked requests. Most of our checks identify themselves as SiteStayUpBot, so you can allow that name.",
        "Any visitor can copy that name, so do not switch off other protection for it.",
      ] },
    ],
  },
  monitors: {
    title: "Monitors",
    intro: "A monitor visits an address on a schedule and tells you when it stops working.",
    sections: [
      { heading: "Types", items: [
        "HTTP: checks that the page answers with a success status.",
        "Keyword: also checks that some text is on the page, or is not on it.",
        "API: checks an API endpoint.",
      ] },
      { heading: "Settings", items: [
        "Interval: how often to check, in minutes.",
        "Timeout: how long to wait for an answer.",
        "Retries per check: extra attempts straight away, so a brief glitch does not count.",
        "Failures before down: how many failed checks in a row mark the site as down.",
      ] },
      { heading: "Showing Monitoring off?", items: ["Open the website and switch Monitoring on."] },
    ],
  },
  incidents: {
    title: "Incidents",
    intro: "An incident is opened when a monitor goes down, and closes by itself when it recovers.",
    sections: [
      { heading: "Statuses", items: [
        "Open: the site is down and nobody has taken it yet.",
        "Investigating: someone is looking into it.",
        "Acknowledged: the team knows about it.",
        "Resolved: it is over. An admin can also resolve it by hand.",
      ] },
      { heading: "Find the cause", items: ["Open an incident to see its timeline, or ask for an AI analysis. Treat the AI answer as a suggestion."] },
    ],
  },
  security: {
    title: "Security audits",
    intro: "A one-time check of common weaknesses. It runs only when you press Run audit.",
    sections: [
      { heading: "What it checks", items: [
        "HTTPS and the SSL certificate.",
        "Security headers.",
        "Private files that anyone can download, such as .env or database backups.",
        "Google Safe Browsing and domain expiry.",
      ] },
      { heading: "Reading the result", steps: true, items: [
        "Fix critical findings first, then high.",
        "If a private file was found, block or remove it and change every password inside it.",
        "Run the audit again to confirm.",
      ] },
      { heading: "Audit or hack detection?", items: ["An audit finds weak points. Hack detection, on each website page, looks for signs that someone already got in."] },
    ],
  },
  seo: {
    title: "SEO audits",
    intro: "We crawl your pages and list technical problems that can hurt search results.",
    sections: [
      { heading: "Run one", steps: true, items: [
        "Press Run audit and pick a website.",
        "Max pages limits how many pages are read. Max depth is how many clicks from the home page to follow.",
        "Open the result and fix critical issues first.",
      ] },
    ],
  },
  performance: {
    title: "Performance audits",
    intro: "Scores for your home page from Google PageSpeed Insights.",
    sections: [
      { heading: "Scores", items: ["90 to 100 is good, 50 to 89 needs work, below 50 is poor."] },
      { heading: "Tips", items: [
        "Test mobile as well as desktop. Mobile is usually lower.",
        "Scores vary a little between runs.",
      ] },
    ],
  },
  notifications: {
    title: "Notifications",
    intro: "Choose where alerts go and which ones you want. These settings are yours alone.",
    sections: [
      { heading: "Settings", items: [
        "Channels: email, Telegram or both.",
        "Minimum severity: alerts below this level are not sent. Critical only will skip ordinary downtime alerts.",
        "Cooldown: the minimum gap before the same alert is repeated.",
        "Events: switch each kind of alert on or off. Keep Possible hack detected on.",
      ] },
      { heading: "Not receiving alerts?", steps: true, items: [
        "Check the event and channel are switched on and you pressed Save preferences.",
        "For email, look in your spam folder.",
        "For Telegram, press Start in the bot and check your chat ID.",
      ] },
    ],
  },
  reports: {
    title: "Reports",
    intro: "Summaries you can share with a client or your team.",
    sections: [
      { heading: "Make a report", steps: true, items: [
        "Pick the report type and website.",
        "Set a date range, or leave it empty for all time.",
        "Press Generate, then export as PDF, Excel or JSON.",
      ] },
    ],
  },
  team: {
    title: "Team",
    intro: "Invite people to this workspace and choose what they can do.",
    sections: [
      { heading: "Roles", items: [
        "Viewer: can look, cannot change anything.",
        "Member: can also add and edit, and run checks and audits.",
        "Admin: can also manage members, delete things, resolve incidents and accept hack detection changes.",
        "Owner: full control of the workspace.",
      ] },
      { heading: "Inviting", items: ["The link works for 7 days and the person must sign in with the invited email address."] },
    ],
  },
  ai: {
    title: "AI assistant",
    intro: "Ask about your sites, using the data we have collected.",
    sections: [
      { heading: "Use it", items: [
        "Type a question, and pick a website if it is about one.",
        "Or pick a website and run an analysis.",
        "Answers appear under History and can be wrong, so check before acting on them.",
      ] },
    ],
  },
} satisfies Record<string, Guide>;

export type GuideKey = keyof typeof GUIDES;
