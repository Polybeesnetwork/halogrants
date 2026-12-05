/* The Sovereign Protocol — site interactions (no dependencies) */
(function () {
  "use strict";

  var CONFIG = window.SOVEREIGN_CONFIG || { links: {}, ogListUrl: "/data/og-list.json" };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Toast ---------- */
  var toastEl = $("[data-toast]");
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2800);
  }

  /* ---------- Year ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Config links ---------- */
  $$("[data-link]").forEach(function (a) {
    var url = CONFIG.links && CONFIG.links[a.getAttribute("data-link")];
    if (url && url !== "#") {
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); toast("Coming soon — stay tuned, OG."); });
    }
  });

  /* ---------- Header: scroll state + mobile nav ---------- */
  var header = $(".site-header");
  var nav = $("#main-nav");
  var toggle = $(".nav-toggle");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function closeNav() { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  $$("a", nav).forEach(function (a) { a.addEventListener("click", closeNav); });

  /* ---------- Active nav link on scroll ---------- */
  var navLinks = $$("a[href^='#']", nav);
  var sections = navLinks.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 80 + "ms";
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Pass card tilt ---------- */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reduceMotion) {
    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width;
        var y = (e.clientY - r.top) / r.height;
        card.style.transform = "perspective(1000px) rotateY(" + (x - 0.5) * 8 + "deg) rotateX(" + (0.5 - y) * 8 + "deg)";
        card.style.setProperty("--mx", x * 100 + "%");
        card.style.setProperty("--my", y * 100 + "%");
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- Lightbox ---------- */
  var lb = $("[data-lightbox-root]");
  var lbImg = $("img", lb);
  var lastFocus = null;
  function openLightbox(src, alt) {
    lastFocus = document.activeElement;
    lbImg.src = src; lbImg.alt = alt || "";
    lb.hidden = false;
    $(".lightbox-close", lb).focus();
  }
  function closeLightbox() { lb.hidden = true; if (lastFocus) lastFocus.focus(); }
  $$("[data-lightbox]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var img = $("img", btn);
      openLightbox(btn.getAttribute("data-lightbox"), img && img.alt);
    });
  });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.closest(".lightbox-close")) closeLightbox(); });

  /* ---------- Wallet modal ---------- */
  var modal = $("[data-wallet-modal]");
  function openModal() { lastFocus = document.activeElement; modal.hidden = false; $(".modal-close", modal).focus(); }
  function closeModal() { modal.hidden = true; if (lastFocus) lastFocus.focus(); }
  modal.addEventListener("click", function (e) { if (e.target === modal || e.target.closest(".modal-close")) closeModal(); });

  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (!lb.hidden) closeLightbox();
    if (!modal.hidden) closeModal();
    if (nav.classList.contains("open")) closeNav();
  });

  /* ---------- Solana wallet connect (Phantom / Solflare / Backpack) ---------- */
  var wallet = { provider: null, address: null };
  function getProvider() {
    if (window.phantom && window.phantom.solana && window.phantom.solana.isPhantom) return window.phantom.solana;
    if (window.solflare && window.solflare.isSolflare) return window.solflare;
    if (window.backpack && window.backpack.solana) return window.backpack.solana;
    if (window.solana) return window.solana;
    return null;
  }
  function short(addr) { return addr.slice(0, 4) + "…" + addr.slice(-4); }
  function setConnected(addr) {
    wallet.address = addr;
    $$("[data-connect-wallet]").forEach(function (b) {
      b.classList.toggle("connected", !!addr);
      var label = $("[data-wallet-label]", b);
      if (label) label.textContent = addr ? short(addr) : "Connect Wallet";
      b.title = addr ? "Connected: " + addr + " (click to disconnect)" : "";
    });
    var input = $("#elig-input");
    if (addr && input && !input.value) input.value = addr;
  }

  async function connect() {
    var provider = getProvider();
    if (!provider) { openModal(); return; }
    try {
      var res = await provider.connect();
      var pk = (res && res.publicKey) || provider.publicKey;
      if (!pk) throw new Error("No public key returned");
      wallet.provider = provider;
      setConnected(pk.toString());
      toast("Wallet connected — welcome, Sovereign.");
      if (provider.on) {
        provider.on("disconnect", function () { setConnected(null); });
        provider.on("accountChanged", function (next) { setConnected(next ? next.toString() : null); });
      }
    } catch (err) {
      toast("Connection cancelled.");
    }
  }
  async function disconnect() {
    try { if (wallet.provider && wallet.provider.disconnect) await wallet.provider.disconnect(); } catch (e) { /* ignore */ }
    setConnected(null);
    toast("Wallet disconnected.");
  }
  $$("[data-connect-wallet]").forEach(function (b) {
    b.addEventListener("click", function () { wallet.address ? disconnect() : connect(); });
  });

  /* ---------- OG list (eligibility + honor roll) ---------- */
  var ogListPromise = fetch(CONFIG.ogListUrl, { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var members = Array.isArray(data.members) ? data.members : [];
      return { snapshotFinal: !!data.snapshotFinal, members: members };
    })
    .catch(function () { return null; });

  var BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
  var form = $("[data-elig-form]");
  var result = $("[data-elig-result]");
  function showResult(cls, msg) { result.className = "elig-result " + cls; result.textContent = msg; }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    var addr = form.wallet.value.trim();
    if (!addr) { showResult("err", "Enter a wallet address, or connect your wallet first."); return; }
    if (!BASE58.test(addr)) { showResult("err", "That doesn't look like a valid Solana address."); return; }
    showResult("", "Checking the snapshot…");
    var list = await ogListPromise;
    if (!list) { showResult("err", "Couldn't load the snapshot right now. Please try again later."); return; }
    var hit = list.members.find(function (m) { return m.wallet === addr; });
    if (hit) {
      var diamond = String(hit.tier).toLowerCase() === "diamond";
      showResult(diamond ? "diamond" : "ok",
        diamond ? "💎 Diamond Hands confirmed — you qualify for the Diamond Hands Pass."
                : "✊ OG confirmed — you qualify for the Original Gangster Pass.");
    } else if (!list.snapshotFinal) {
      showResult("no", "Not found yet — the snapshot is still being finalised. If you contributed or crowdfunded, check back soon.");
    } else {
      showResult("no", "This wallet isn't on the early-adopter snapshot. If you believe that's wrong, reach out to the team on Discord.");
    }
  });

  ogListPromise.then(function (list) {
    if (!list || !list.members.length) return;
    var roll = $("[data-honor-roll]");
    roll.innerHTML = "";
    list.members.forEach(function (m) {
      if (!m || !m.wallet) return;
      var diamond = String(m.tier).toLowerCase() === "diamond";
      var row = document.createElement("div");
      row.className = "member";
      var name = document.createElement("span");
      name.textContent = m.name ? m.name : short(m.wallet);
      name.title = m.wallet;
      var tier = document.createElement("span");
      tier.className = "tier " + (diamond ? "tier-diamond" : "tier-og");
      tier.textContent = diamond ? "DIAMOND" : "OG";
      row.appendChild(name); row.appendChild(tier);
      roll.appendChild(row);
    });
  });
})();
