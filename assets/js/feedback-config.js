// Single on/off switch for the feedback system.
// true  = feedback overlay is available on every page (click or right-click
//         any element to annotate it; entries can be pushed to the repo).
// false = feedback.js does nothing, the site ships without any feedback UI.
window.FEEDBACK_CONFIG = {
  enabled: false,
  // Where "Save to repo" commits entries (GitHub Contents API), and where
  // "Send as issue" opens the prefilled issue.
  repo: "balis199/balis199.github.io",
  feedbackPath: "feedback/pending.json",
  issueLabel: "feedback",
};
