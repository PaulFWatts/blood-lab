const WASM_URL = "./wasm_hello_gui.wasm";
const INITIAL_OUT_CAPACITY = 16 * 1024;
const MAX_OUT_CAPACITY = 1024 * 1024;

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

class BloodWasmBridge {
  constructor(instance, binaryBytes) {
    this.exports = instance.exports;
    this.binaryBytes = binaryBytes;

    if (typeof this.exports.__wasm_call_ctors === "function") {
      this.exports.__wasm_call_ctors();
    }

    this.handle = this.exports.app_init();
    if (this.handle === 0n) {
      throw new Error("Blood WASM app_init() returned a null state handle.");
    }
  }

  get exportedSymbols() {
    return Object.keys(this.exports).toSorted();
  }

  get memoryBytes() {
    return this.exports.memory.buffer.byteLength;
  }

  alloc(size) {
    const ptr = this.exports.blood_alloc(size, 16) >>> 0;
    if (ptr === 0 && size > 0) {
      throw new Error(`blood_alloc(${size}, 16) failed to allocate scratch memory.`);
    }
    return ptr;
  }

  free(ptr, size) {
    if (ptr !== 0 && size > 0) {
      this.exports.blood_free(ptr, size);
    }
  }

  callJsonExport(fnName, requestObj) {
    const reqJson = requestObj === null ? null : JSON.stringify(requestObj);
    const reqBytes = reqJson === null ? new Uint8Array(0) : encoder.encode(reqJson);

    let reqPtr = 0;
    if (reqBytes.length > 0) {
      reqPtr = this.alloc(reqBytes.length);
      new Uint8Array(this.exports.memory.buffer, reqPtr, reqBytes.length).set(reqBytes);
    }

    try {
      let outCap = INITIAL_OUT_CAPACITY;
      while (outCap <= MAX_OUT_CAPACITY) {
        const outPtr = this.alloc(outCap);
        try {
          const started = performance.now();
          const rc =
            reqJson === null
              ? this.exports[fnName](this.handle, outPtr, outCap)
              : this.exports[fnName](this.handle, reqPtr, reqBytes.length, outPtr, outCap);
          const durationMs = performance.now() - started;

          if (rc === -3) {
            outCap *= 2;
            continue;
          }
          if (rc === -2) {
            throw new Error(`Blood WASM ${fnName}() rejected malformed JSON input.`);
          }
          if (rc === -1) {
            throw new Error(`Blood WASM ${fnName}() received an invalid state handle.`);
          }
          if (rc < 0) {
            throw new Error(`Blood WASM ${fnName}() returned unexpected error code ${rc}.`);
          }

          // Re-create the typed array view after the call in case memory.grow() ran.
          const view = new Uint8Array(this.exports.memory.buffer, outPtr, rc);
          const rawResponse = decoder.decode(view);
          return {
            snapshot: JSON.parse(rawResponse),
            rawRequest: reqJson ?? "(no payload)",
            rawResponse,
            durationMs,
          };
        } finally {
          this.free(outPtr, outCap);
        }
      }
      throw new Error(`Blood WASM ${fnName}() response exceeded ${MAX_OUT_CAPACITY} bytes.`);
    } finally {
      this.free(reqPtr, reqBytes.length);
    }
  }

  preview(requestObj) {
    return this.callJsonExport("app_preview", requestObj);
  }

  greet(requestObj) {
    return this.callJsonExport("app_greet", requestObj);
  }

  reset() {
    return this.callJsonExport("app_reset", null);
  }

  destroy() {
    if (this.handle !== 0n) {
      this.exports.app_destroy(this.handle);
      this.handle = 0n;
    }
  }
}

async function loadBloodWasm(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch ${url} (HTTP ${response.status}). Build the WASM binary first with blood build.`,
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const bytes = await response.arrayBuffer();

  try {
    const result = await WebAssembly.instantiate(bytes, {});
    return new BloodWasmBridge(result.instance, bytes.byteLength);
  } catch (err) {
    throw new Error(
      `Failed to instantiate Blood WASM module (${contentType || "unknown MIME type"}): ${err.message}`,
      { cause: err },
    );
  }
}

function setupThemeToggle() {
  const meta = document.querySelector('meta[name="color-scheme"]');
  const button = document.getElementById("theme-toggle");
  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  const applyStoredTheme = () => {
    let stored = null;
    try {
      stored = localStorage.getItem("color-scheme");
    } catch {}
    meta.content = stored === "light" || stored === "dark" ? stored : "light dark";
  };

  button.addEventListener("click", () => {
    const systemScheme = darkQuery.matches ? "dark" : "light";
    const currentRendered =
      meta.content === "light" || meta.content === "dark" ? meta.content : systemScheme;
    const targetScheme = currentRendered === "dark" ? "light" : "dark";

    if (targetScheme === systemScheme) {
      try {
        localStorage.removeItem("color-scheme");
      } catch {}
      meta.content = "light dark";
    } else {
      try {
        localStorage.setItem("color-scheme", targetScheme);
      } catch {}
      meta.content = targetScheme;
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key === "color-scheme") {
      applyStoredTheme();
    }
  });
}

function formatKiB(bytes) {
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

function formatDuration(ms) {
  if (ms < 1) {
    return `${Math.max(1, Math.round(ms * 1000))} µs`;
  }
  return `${ms.toFixed(2)} ms`;
}

async function main() {
  setupThemeToggle();

  const elements = {
    statusPill: document.getElementById("wasm-status"),
    statusText: document.getElementById("wasm-status-text"),
    errorBanner: document.getElementById("error-banner"),
    styleChip: document.getElementById("style-chip"),
    greetingOutput: document.getElementById("greeting-output"),
    greetingSubtitle: document.getElementById("greeting-subtitle"),
    metricChars: document.getElementById("metric-chars"),
    metricBytes: document.getElementById("metric-bytes"),
    metricWords: document.getElementById("metric-words"),
    metricTotal: document.getElementById("metric-total"),
    metricRtt: document.getElementById("metric-rtt"),
    form: document.getElementById("greeting-form"),
    nameInput: document.getElementById("name-input"),
    sparkleToggle: document.getElementById("toggle-sparkle"),
    uppercaseToggle: document.getElementById("toggle-uppercase"),
    greetButton: document.getElementById("greet-button"),
    copyButton: document.getElementById("copy-button"),
    resetButton: document.getElementById("reset-button"),
    historyEmpty: document.getElementById("history-empty"),
    historyList: document.getElementById("history-list"),
    wasmMeta: document.getElementById("wasm-meta"),
    symbolList: document.getElementById("symbol-list"),
    debugRequest: document.getElementById("debug-request"),
    debugResponse: document.getElementById("debug-response"),
  };

  let bridge = null;
  let lastGreetingText = "";

  const currentRequest = () => {
    const selectedStyle =
      elements.form.querySelector('input[name="style"]:checked')?.value ?? "Friendly";
    return {
      name: elements.nameInput.value,
      style: selectedStyle,
      uppercase: elements.uppercaseToggle.checked,
      include_sparkle: elements.sparkleToggle.checked,
    };
  };

  const renderResult = ({ snapshot, rawRequest, rawResponse, durationMs }) => {
    lastGreetingText = snapshot.greeting;

    elements.greetingOutput.textContent = snapshot.greeting;
    elements.greetingSubtitle.textContent = snapshot.subtitle;
    elements.styleChip.textContent = snapshot.style_label;

    elements.metricChars.textContent = String(snapshot.char_count);
    elements.metricBytes.textContent = String(snapshot.byte_count);
    elements.metricWords.textContent = String(snapshot.word_count);
    elements.metricTotal.textContent = String(snapshot.total_greetings);
    elements.metricRtt.textContent = formatDuration(durationMs);

    const hasHistory = snapshot.history.length > 0;
    elements.historyEmpty.hidden = hasHistory;
    elements.historyList.hidden = !hasHistory;
    elements.resetButton.disabled = !hasHistory;

    const historyNodes = snapshot.history.map((entry) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const head = document.createElement("div");
      head.className = "history-item-head";

      const badge = document.createElement("span");
      badge.className = "history-badge";
      badge.textContent = `#${entry.id} · ${entry.style_label}`;

      const stats = document.createElement("span");
      stats.textContent = `${entry.char_count} chars · ${entry.byte_count} B`;

      head.append(badge, stats);

      const text = document.createElement("p");
      text.className = "history-text";
      text.textContent = entry.greeting;

      li.append(head, text);
      return li;
    });
    elements.historyList.replaceChildren(...historyNodes);

    elements.debugRequest.textContent =
      rawRequest === "(no payload)"
        ? rawRequest
        : JSON.stringify(JSON.parse(rawRequest), null, 2);
    elements.debugResponse.textContent = JSON.stringify(snapshot, null, 2);
    elements.wasmMeta.textContent = `Binary ${formatKiB(bridge.binaryBytes)} · Linear Memory ${formatKiB(bridge.memoryBytes)}`;
  };

  const showError = (err) => {
    elements.statusPill.dataset.state = "error";
    elements.statusText.textContent = "WASM Load Failed";
    elements.errorBanner.hidden = false;
    elements.errorBanner.textContent = err instanceof Error ? err.message : String(err);
  };

  try {
    bridge = await loadBloodWasm(WASM_URL);

    elements.statusPill.dataset.state = "ready";
    elements.statusText.textContent = `WASM Ready (${formatKiB(bridge.binaryBytes)})`;
    elements.greetButton.disabled = false;
    elements.copyButton.disabled = false;

    const symbolItems = bridge.exportedSymbols.map((name) => {
      const li = document.createElement("li");
      li.className = "symbol-tag";
      li.textContent = name;
      return li;
    });
    elements.symbolList.replaceChildren(...symbolItems);

    renderResult(bridge.preview(currentRequest()));
  } catch (err) {
    showError(err);
    return;
  }

  const runPreview = () => {
    if (!bridge) return;
    renderResult(bridge.preview(currentRequest()));
  };

  elements.nameInput.addEventListener("input", runPreview);
  elements.sparkleToggle.addEventListener("change", runPreview);
  elements.uppercaseToggle.addEventListener("change", runPreview);
  for (const radio of elements.form.querySelectorAll('input[name="style"]')) {
    radio.addEventListener("change", runPreview);
  }

  for (const presetButton of elements.form.querySelectorAll("[data-preset]")) {
    presetButton.addEventListener("click", () => {
      elements.nameInput.value = presetButton.dataset.preset ?? "";
      elements.nameInput.focus();
      runPreview();
    });
  }

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!bridge) return;
    renderResult(bridge.greet(currentRequest()));
  });

  elements.resetButton.addEventListener("click", () => {
    if (!bridge) return;
    renderResult(bridge.reset());
  });

  elements.copyButton.addEventListener("click", async () => {
    if (!lastGreetingText) return;
    const original = elements.copyButton.textContent;
    try {
      await navigator.clipboard.writeText(lastGreetingText);
      elements.copyButton.textContent = "Copied!";
    } catch {
      elements.copyButton.textContent = "Copy unavailable";
    }
    window.setTimeout(() => {
      elements.copyButton.textContent = original;
    }, 1400);
  });

  window.addEventListener("pagehide", () => {
    bridge?.destroy();
  });
}

main();
