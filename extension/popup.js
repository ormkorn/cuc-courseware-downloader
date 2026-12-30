"use strict";
const select = selector => document.querySelector(selector);
const files = select("#files");
const msg = select("#msg");
const refresh = select("#refresh");

function render(items) {
  select("#count").textContent = items.length + " 份文件";
  msg.textContent = items.some(item => item.preview) ? "预览文件以 PDF 保存，不含 PPT 动画。" : "";
  for (const item of items) {
    const card = select("template").content.cloneNode(true);
    const format = item.filename.split(".").pop().toUpperCase();
    const badge = card.querySelector("b");
    badge.textContent = format;
    if (format !== "PDF") badge.className = "ppt";
    card.querySelector("h2").textContent = item.filename;
    card.querySelector("small").textContent = item.preview ? "在线预览" : "课程附件";
    const button = card.querySelector("button");
    button.querySelector("span").textContent = "保存 " + format;
    button.onclick = async () => {
      button.disabled = true;
      try {
        await chrome.downloads.download({url:item.url, filename:item.filename, saveAs:true});
        msg.textContent = "已提交下载，按 Ctrl + J 查看进度。";
      } catch {
        msg.textContent = "下载取消或失败。请重新打开课件后再试。";
      } finally {
        button.disabled = false;
      }
    };
    files.append(card);
  }
}

async function scan() {
  refresh.disabled = true;
  files.replaceChildren();
  select("#count").textContent = "";
  msg.className = "";
  msg.textContent = "正在识别课件…";
  try {
    if (location.protocol === "file:") {
      const sample = new URLSearchParams(location.search).get("demo");
      if (sample === "pdf" || sample === "ppt") {
        render([{filename:sample === "pdf" ? "复习重点.pdf" : "数字图像处理概述.pptx", preview:sample === "pdf"}]);
        select(".save").onclick = () => { msg.textContent = "这是界面演示，不会下载文件。"; };
        return;
      }
    }
    const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
    if (!tab?.url?.startsWith("https://courses.cuc.edu.cn/course/")) {
      msg.className = "empty";
      msg.textContent = "请在中传畅课打开课程，再点击cuc畅课下载。";
      return;
    }
    const [{result}] = await chrome.scripting.executeScript({target:{tabId:tab.id},func:findCourseFiles});
    if (result?.length) render(result);
    else {
      msg.className = "empty";
      msg.textContent = "暂未找到课件。请打开文件预览，等第一页显示后点右上角重新识别。";
    }
  } catch {
    msg.textContent = "读取失败，请刷新课程页后重试。";
  } finally {
    refresh.disabled = false;
  }
}
refresh.onclick = scan;
scan();
