function findCourseFiles() {
  const site = "https://courses.cuc.edu.cn";
  if (location.origin !== site || !location.pathname.startsWith("/course/")) return [];
  const visible = e => e.getClientRects().length && getComputedStyle(e).visibility === "visible";
  const results = [];
  function add(raw, hint, preview) {
    try {
      const url = new URL(raw);
      if (![site,"https://media.courses.cuc.edu.cn"].includes(url.origin) ||
          url.username || url.password || !url.pathname.startsWith("/download/file/")) return;
      const named = url.searchParams.get("name") || "";
      const ext = preview ? "pdf" : (named || hint || url.pathname).match(/\.(pptx?|pdf)$/i)?.[1]?.toLowerCase();
      if (!ext || results.some(x => x.url === url.href)) return;
      let base = (named || hint || "课程资料").replace(/\.(pdf|pptx?)$/i,"")
        .replace(/[<>:"/\\|?*\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,"_").trim().slice(0,96).replace(/[. ]+$/,"");
      if (/^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(base)) base = "_" + base;
      results.push({url:url.href,filename:(base || "课程资料")+"."+ext,preview});
    } catch {}
  }
  for (const el of document.querySelectorAll("iframe#pdf-viewer")) {
    if (!visible(el)) continue;
    try {
      const frame = new URL(el.src);
      if (frame.origin === site && frame.pathname === "/note-bene/pdf-viewer")
        add(frame.searchParams.get("file"),el.title,true);
    } catch {}
  }
  for (const a of document.querySelectorAll("a[href]")) {
    if (visible(a) && (a.hasAttribute("download") || /下载/.test(a.innerText)))
      add(a.href,a.download || a.innerText,false);
  }
  return results;
}
