// Follow saved or shared anchors, including those whose section has moved.
(() => {
  // Sections that used to be on the homepage, and where their content lives now.
  const moved = {
    experience: "my-story.html#experience",
    projects: "projects.html",
    "selected-work": "projects.html",
    sleeve: "projects.html#sleeve",
    "human-ai-attraction": "projects.html#human-ai-attraction",
    "free-courses": "resources.html#free-courses",
    "free-shop": "resources.html#free-shop",
  };

  function followHash() {
    if (!location.hash) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target && Object.hasOwn(moved, id)) {
      location.replace(moved[id]);
      return;
    }
    const chapter = target?.closest("details");
    if (!chapter) return;
    chapter.open = true;
    requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  window.addEventListener("hashchange", followHash);
  window.addEventListener("pageshow", followHash);
  followHash();
})();
