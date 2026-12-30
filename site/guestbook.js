(function () {
  var root = document.getElementById("guestbook");
  if (!root) return;
  var lang = root.getAttribute("data-lang") || "zh";
  var T = lang === "en"
    ? { empty: "No messages yet. Be the first!", sending: "Sending...", sent: "Thanks! Your message is posted.",
        rate: "Please wait a minute before posting again.", error: "Could not send. Please check your input.",
        network: "Network error. Please try again.", by: "" }
    : { empty: "还没有留言，来第一个吧！", sending: "发送中…", sent: "留言成功，谢谢！",
        rate: "请等一分钟再留言。", error: "发送失败，请检查输入内容。",
        network: "网络错误，请稍后再试。", by: "" };

  var list = document.getElementById("gb-list");
  var form = document.getElementById("gb-form");
  var status = document.getElementById("gb-status");

  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleString(lang === "en" ? "en-US" : "zh-CN", { hour12: false });
  }

  function render(items) {
    list.textContent = "";
    if (!items.length) {
      var empty = document.createElement("p");
      empty.className = "gb-empty";
      empty.textContent = T.empty;
      list.appendChild(empty);
      return;
    }
    items.forEach(function (m) {
      var item = document.createElement("div");
      item.className = "gb-item";
      var head = document.createElement("div");
      head.className = "gb-head";
      var name = document.createElement("strong");
      name.textContent = m.name;
      var time = document.createElement("span");
      time.textContent = fmtTime(m.at);
      head.appendChild(name);
      head.appendChild(time);
      var body = document.createElement("p");
      body.className = "gb-body";
      body.textContent = m.message;
      item.appendChild(head);
      item.appendChild(body);
      list.appendChild(item);
    });
  }

  function load() {
    fetch("/api/messages", { cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(render)
      .catch(function () { status.textContent = T.network; });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = form.querySelector("button[type=submit]");
    status.textContent = T.sending;
    btn.disabled = true;
    fetch("/api/messages", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: form.elements.name.value,
        message: form.elements.message.value,
        website: form.elements.website.value // honeypot, must stay empty
      })
    })
      .then(function (r) {
        if (r.status === 201 || r.status === 200) {
          status.textContent = T.sent;
          form.elements.message.value = "";
          load();
        } else if (r.status === 429) {
          status.textContent = T.rate;
        } else {
          status.textContent = T.error;
        }
      })
      .catch(function () { status.textContent = T.network; })
      .finally(function () { btn.disabled = false; });
  });

  load();
})();
