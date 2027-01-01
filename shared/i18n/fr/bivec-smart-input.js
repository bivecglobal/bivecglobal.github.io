/* Generado por tools/espejo/espejo.py a partir de /shared/bivec-smart-input.js: no editar aquí. */
/* ==========================================================================
   BIVEC Open Lab — Smart Guided Input Adapter (v367)
   Enhances all 26 standalone APA 7 calculators with:
   1. 3-mode input switcher: Pegar texto | Subir Excel/CSV | Mini-tabla táctil
   2. 1-click bridge to active BIVEC Studio sessionStorage dataset
   3. Automatic Google Forms Likert text -> numeric (1-5) rescue banner
   4. Automatic Long-Format (Grupo | Puntaje) -> Wide-Column pivot on group tests
   5. Touch-friendly 2x2 quick table for Chi-cuadrado & plain-Spanish G*Power hint
   6. Mobile smooth auto-scroll to results on Example / Compute click
   Zero external runtime cost until user clicks Upload (lazy-loads BivecStudioIO).
   ========================================================================== */
(function (global) {
  "use strict";

  var GROUP_SLUGS = {
    "t-de-student-apa7": true,
    "u-de-mann-whitney-apa7": true,
    "anova-un-factor-apa7": true,
    "kruskal-wallis-apa7": true,
    "tamano-efecto-d-cohen": true
  };

  var LIKERT_MAPS = [
    {
      name: "Accord (1–5)",
      pairs: [
        [/^muy\s+en\s+desacuerdo$|^totalmente\s+en\s+desacuerdo$|^completamente\s+en\s+desacuerdo$|^strongly\s+disagree$/i, 1],
        [/^en\s+desacuerdo$|^algo\s+en\s+desacuerdo$|^desacuerdo$|^disagree$/i, 2],
        [/^ni\s+de\s+acuerdo\s+ni\s+en\s+desacuerdo$|^neutral$|^indiferente$|^indeciso$|^ni\s+acuerdo\s+ni\s+desacuerdo$/i, 3],
        [/^de\s+acuerdo$|^algo\s+de\s+acuerdo$|^acuerdo$|^agree$/i, 4],
        [/^muy\s+de\s+acuerdo$|^totalmente\s+de\s+acuerdo$|^completamente\s+de\s+acuerdo$|^strongly\s+agree$/i, 5]
      ]
    },
    {
      name: "Fréquence (1–5)",
      pairs: [
        [/^nunca$|^jam[aá]s$|^never$/i, 1],
        [/^casi\s+nunca$|^rara\s+vez$|^raramente$|^rarely$/i, 2],
        [/^a\s+veces$|^algunas\s+veces$|^ocasionalmente$|^sometimes$/i, 3],
        [/^casi\s+siempre$|^frecuentemente$|^a\s+menudo$|^often$/i, 4],
        [/^siempre$|^todos\s+los\s+d[ií]as$|^always$/i, 5]
      ]
    },
    {
      name: "Oui / Non (1 / 0)",
      pairs: [
        [/^no$|^falso$|^incorrecto$|^false$/i, 0],
        [/^s[ií]$|^verdadero$|^correcto$|^true$/i, 1]
      ]
    }
  ];

  function getSlug() {
    var m = String((document.documentElement.getAttribute("data-es")||location.pathname)).match(/\/herramientas\/([^/]+)\/?/);
    return m ? m[1] : "";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normalizeUnicodeNumStr(raw) {
    return String(raw == null ? "" : raw)
      .replace(/[\uFF10-\uFF19]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/\uFF0E/g, ".").replace(/\uFF0C/g, ",").replace(/\uFF0B/g, "+")
      .replace(/[\uFF0D\u2212\u2013\u2014]/g, "-")
      .replace(/[\u00A0\u202F]/g, " ");
  }

  function normalizeSmartNumeric(raw) {
    var s = normalizeUnicodeNumStr(raw).trim().replace(/\s+/g, "");
    if (s.charAt(0) === "+") s = s.slice(1);
    if (!s) return "";
    if (/^-?,\d+$/.test(s)) s = s.replace(",", "0.");
    else if (/^-?\.\d+$/.test(s)) s = s.replace(".", "0.");
    else if (/^-?\d{1,3}(?:\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^-?\d{1,3}(?:,\d{3})+\.\d+$/.test(s)) s = s.replace(/,/g, "");
    else if (/^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
    return s;
  }

  function isNumVal(v) {
    if (v === null || v === undefined) return false;
    var s = normalizeSmartNumeric(v);
    if (!s) return false;
    return Number.isFinite(Number(s));
  }

  function triggerTextareaUpdate(ta) {
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    if (typeof global.runCalc === "function") {
      try { global.runCalc(); } catch (_) {}
    }
  }

  function matchLikertValue(cell) {
    var s = String(cell == null ? "" : cell).trim();
    if (!s) return null;
    for (var i = 0; i < LIKERT_MAPS.length; i++) {
      var pairs = LIKERT_MAPS[i].pairs;
      for (var j = 0; j < pairs.length; j++) {
        if (pairs[j][0].test(s)) return { val: pairs[j][1], mapName: LIKERT_MAPS[i].name };
      }
    }
    return null;
  }

  function detectLikertText(raw, slug) {
    if (slug === "chi-cuadrado-apa7") return null;
    var lines = String(raw || "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return null;
    var sep = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].indexOf(";") >= 0 ? ";" : ",");
    var hits = 0;
    var sample = "";
    var mapName = "";
    // Start at row 1 to never trigger on column header names like "Sí" / "No"
    for (var r = 1; r < Math.min(lines.length, 40); r++) {
      var parts = lines[r].split(sep);
      for (var c = 0; c < parts.length; c++) {
        var m = matchLikertValue(parts[c]);
        if (m) {
          if (m.mapName.indexOf("Oui / Non") === 0 && slug !== "calculadora-kr20") continue;
          hits++;
          if (!sample) sample = parts[c].trim();
          if (!mapName) mapName = m.mapName;
        }
      }
    }
    return hits >= 2 ? { hits: hits, sample: sample, mapName: mapName, sep: sep } : null;
  }

  function convertLikertText(raw) {
    var lines = String(raw || "").split(/\r?\n/);
    var firstNonEmpty = lines.find(function (l) { return l.trim(); }) || "";
    var sep = firstNonEmpty.indexOf("\t") >= 0 ? "\t" : (firstNonEmpty.indexOf(";") >= 0 ? ";" : ",");
    return lines.map(function (line) {
      if (!line.trim()) return "";
      var parts = line.split(sep);
      return parts.map(function (cell) {
        var m = matchLikertValue(cell);
        return m ? String(m.val) : cell.trim();
      }).join("\t");
    }).join("\n");
  }

  function readStudioSession() {
    try {
      if (typeof sessionStorage === "undefined") return null;
      var raw = sessionStorage.getItem("bivec:studio_user_file");
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.columns) || !parsed.columns.length) return null;
      var rows = null;
      if (Array.isArray(parsed.grid) && parsed.grid.length) {
        var cols = parsed.columns;
        rows = parsed.grid.map(function (arr) {
          var obj = {};
          for (var i = 0; i < cols.length; i++) obj[cols[i]] = arr[i] == null ? "" : arr[i];
          return obj;
        });
      } else if (Array.isArray(parsed.rows) && parsed.rows.length) {
        rows = parsed.rows;
      }
      if (!rows || !rows.length) return null;
      return {
        fileName: (parsed.meta && parsed.meta.fileName) || parsed.fileName || "Base_Studio",
        columns: parsed.columns,
        rows: rows
      };
    } catch (_) {
      return null;
    }
  }

  function ensureStudioIO(cb) {
    if (global.BivecStudioIO && typeof global.BivecStudioIO.parseAnyFile === "function") {
      cb(global.BivecStudioIO);
      return;
    }
    var existing = document.querySelector('script[data-bvc-si-io="1"]');
    if (existing) {
      existing.addEventListener("load", function () { cb(global.BivecStudioIO); });
      return;
    }
    var s = document.createElement("script");
    s.src = "/shared/studio/bivec-studio-io.js?v=20261231v472";
    s.setAttribute("data-bvc-si-io", "1");
    s.onload = function () { cb(global.BivecStudioIO); };
    s.onerror = function () { cb(null); };
    document.head.appendChild(s);
  }

  function parseSimpleCsv(text) {
    var lines = String(text || "").replace(/^\uFEFF/, "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length < 2) return null;
    var sep = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].indexOf(";") >= 0 ? ";" : ",");
    var cols = lines[0].split(sep).map(function (c, i) { return c.replace(/^"|"$/g, "").trim() || ("Col_" + (i + 1)); });
    var rows = [];
    for (var i = 1; i < lines.length; i++) {
      var vals = lines[i].split(sep);
      var obj = {};
      for (var j = 0; j < cols.length; j++) {
        obj[cols[j]] = (vals[j] || "").replace(/^"|"$/g, "").trim();
      }
      rows.push(obj);
    }
    return { columns: cols, rows: rows };
  }

  function formatColumnsAsTsv(columns, rows, selectedCols, slug) {
    if (!selectedCols.length) return "";
    // Check if Long-Format (1 categorical group col + 1 numeric value col) on group-comparison calculators
    if (GROUP_SLUGS[slug] && selectedCols.length === 2) {
      var c0 = selectedCols[0], c1 = selectedCols[1];
      var num0 = 0, num1 = 0, tot = Math.min(rows.length, 200);
      for (var i = 0; i < tot; i++) {
        if (isNumVal(rows[i][c0])) num0++;
        if (isNumVal(rows[i][c1])) num1++;
      }
      var grpCol = null, valCol = null;
      if (num0 / Math.max(tot, 1) < 0.4 && num1 / Math.max(tot, 1) >= 0.7) { grpCol = c0; valCol = c1; }
      else if (num1 / Math.max(tot, 1) < 0.4 && num0 / Math.max(tot, 1) >= 0.7) { grpCol = c1; valCol = c0; }
      if (grpCol && valCol) {
        var buckets = {};
        var order = [];
        for (var r = 0; r < rows.length; r++) {
          var g = String(rows[r][grpCol] == null ? "" : rows[r][grpCol]).trim();
          var v = rows[r][valCol];
          if (!g || !isNumVal(v)) continue;
          if (!buckets[g]) { buckets[g] = []; order.push(g); }
          buckets[g].push(normalizeSmartNumeric(v));
        }
        if (order.length >= 2 && order.length <= 12) {
          var maxLen = 0;
          order.forEach(function (g) { if (buckets[g].length > maxLen) maxLen = buckets[g].length; });
          var outLines = [order.join("\t")];
          for (var k = 0; k < maxLen; k++) {
            outLines.push(order.map(function (g) { return buckets[g][k] != null ? buckets[g][k] : ""; }).join("\t"));
          }
          return outLines.join("\n");
        }
      }
    }

    // Standard wide columns (auto-convert Likert text cells if present)
    var out = [selectedCols.join("\t")];
    for (var rr = 0; rr < rows.length; rr++) {
      var line = selectedCols.map(function (col) {
        var raw = rows[rr][col];
        if (raw === null || raw === undefined) return "";
        var m = matchLikertValue(raw);
        if (m) return String(m.val);
        return isNumVal(raw) ? normalizeSmartNumeric(raw) : String(raw).trim();
      });
      if (line.some(function (x) { return x !== ""; })) out.push(line.join("\t"));
    }
    return out.join("\n");
  }

  function buildMiniGridFromTextarea(ta) {
    var lines = String(ta.value || "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (lines.length >= 2) {
      var sep = lines[0].indexOf("\t") >= 0 ? "\t" : (lines[0].indexOf(";") >= 0 ? ";" : (lines[0].indexOf(",") >= 0 ? "," : /\s+/));
      var parsed = lines.slice(0, 12).map(function (l) { return l.trim().split(sep); });
      var maxC = Math.min(8, Math.max(2, parsed[0].length));
      var headers = [];
      var hasHeader = parsed[0].some(function (x) { return !isNumVal(x); });
      if (hasHeader) {
        headers = parsed[0].slice(0, maxC);
        parsed = parsed.slice(1);
      } else {
        for (var i = 0; i < maxC; i++) headers.push("Col_" + (i + 1));
      }
      var dataRows = parsed.slice(0, 10).map(function (row) {
        var arr = [];
        for (var j = 0; j < maxC; j++) arr.push(row[j] != null ? row[j] : "");
        return arr;
      });
      while (dataRows.length < 4) dataRows.push(new Array(maxC).fill(""));
      return { headers: headers, rows: dataRows };
    }
    return {
      headers: ["Var_1", "Var_2", "Var_3"],
      rows: [["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""], ["", "", ""]]
    };
  }

  function attachSmartTextarea(ta, slug) {
    if (!ta || ta.dataset.bvcSmartReady === "1") return;
    ta.dataset.bvcSmartReady = "1";

    var sessionData = readStudioSession();
    var bar = document.createElement("div");
    bar.className = "wb-si-bar";
    bar.innerHTML =
      '<div class="wb-si-tabs" role="group" aria-label="Mode de saisie des données">' +
        '<button type="button" class="wb-si-tab" data-mode="paste" aria-pressed="true">Coller du texte</button>' +
        '<button type="button" class="wb-si-tab" data-mode="upload" aria-pressed="false">Importer Excel / CSV</button>' +
        '<button type="button" class="wb-si-tab" data-mode="grid" aria-pressed="false">Mini-tableau</button>' +
      '</div>' +
      (sessionData
        ? '<button type="button" class="wb-si-preset-btn" data-use-studio="1">Utiliser les données de Studio (' + esc(sessionData.fileName.slice(0, 22)) + ')</button>'
        : "");

    var rescueBox = document.createElement("div");
    rescueBox.style.display = "none";

    var uploadPane = document.createElement("div");
    uploadPane.className = "wb-si-drop";
    uploadPane.style.display = "none";
    uploadPane.innerHTML =
      '<p>Glissez votre fichier <strong>Excel (.xlsx), CSV ou SPSS (.sav)</strong>. Tout est lu 100 % sur votre appareil.</p>' +
      '<div class="wb-si-drop-acts">' +
        '<label class="btn" style="cursor:pointer;">Choisir un fichier<input type="file" accept=".xlsx,.xls,.csv,.tsv,.sav,.zsav" hidden /></label>' +
      '</div>' +
      '<div class="wb-si-colpick" style="display:none;"></div>';

    var gridPane = document.createElement("div");
    gridPane.className = "wb-si-grid-wrap";
    gridPane.style.display = "none";

    ta.parentNode.insertBefore(bar, ta);
    ta.parentNode.insertBefore(rescueBox, ta);
    ta.parentNode.insertBefore(uploadPane, ta);
    ta.parentNode.insertBefore(gridPane, ta);

    var gridState = null;

    function syncGridToTextarea() {
      if (!gridState) return;
      var lines = [gridState.headers.join("\t")];
      gridState.rows.forEach(function (r) {
        if (r.some(function (c) { return String(c).trim() !== ""; })) {
          lines.push(r.map(function (c) { return isNumVal(c) ? normalizeSmartNumeric(c) : String(c).trim(); }).join("\t"));
        }
      });
      if (lines.length > 1) {
        ta.value = lines.join("\n");
        triggerTextareaUpdate(ta);
      }
    }

    function renderGrid() {
      if (!gridState) gridState = buildMiniGridFromTextarea(ta);
      var html = '<table class="wb-si-grid"><thead><tr>' +
        gridState.headers.map(function (h, ci) {
          return '<th><input type="text" data-gh="' + ci + '" value="' + esc(h) + '" aria-label="Colonne ' + (ci + 1) + '" /></th>';
        }).join("") +
        '</tr></thead><tbody>' +
        gridState.rows.map(function (row, ri) {
          return '<tr>' + row.map(function (val, ci) {
            return '<td><input type="text" inputmode="decimal" data-gr="' + ri + '" data-gc="' + ci + '" value="' + esc(val) + '" aria-label="Ligne ' + (ri + 1) + ' Colonne ' + (ci + 1) + '" /></td>';
          }).join("") + '</tr>';
        }).join("") +
        '</tbody></table>' +
        '<div class="wb-si-grid-foot">' +
          '<button type="button" class="wb-si-preset-btn" data-gadd="row">+ Ligne</button>' +
          '<button type="button" class="wb-si-preset-btn" data-gadd="col">+ Colonne</button>' +
          '<button type="button" class="wb-si-preset-btn" data-gapply="1" style="margin-left:auto;background:var(--wb-brand);color:#fff;border-color:var(--wb-brand);">Calculer le tableau</button>' +
        '</div>';
      gridPane.innerHTML = html;

      gridPane.querySelectorAll("input[data-gh]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          gridState.headers[Number(inp.dataset.gh)] = inp.value;
        });
      });
      gridPane.querySelectorAll("input[data-gr]").forEach(function (inp) {
        inp.addEventListener("input", function () {
          gridState.rows[Number(inp.dataset.gr)][Number(inp.dataset.gc)] = inp.value;
        });
      });
      gridPane.querySelector('[data-gadd="row"]').addEventListener("click", function () {
        gridState.rows.push(new Array(gridState.headers.length).fill(""));
        renderGrid();
      });
      gridPane.querySelector('[data-gadd="col"]').addEventListener("click", function () {
        if (gridState.headers.length >= 10) return;
        gridState.headers.push("Var_" + (gridState.headers.length + 1));
        gridState.rows.forEach(function (r) { r.push(""); });
        renderGrid();
      });
      gridPane.querySelector('[data-gapply="1"]').addEventListener("click", function () {
        syncGridToTextarea();
        scrollToResultsMobile();
      });
    }

    function setMode(mode) {
      bar.querySelectorAll(".wb-si-tab").forEach(function (b) {
        b.setAttribute("aria-pressed", b.dataset.mode === mode ? "true" : "false");
      });
      ta.style.display = mode === "paste" ? "" : "none";
      uploadPane.style.display = mode === "upload" ? "block" : "none";
      gridPane.style.display = mode === "grid" ? "block" : "none";
      if (mode === "grid") {
        gridState = buildMiniGridFromTextarea(ta);
        renderGrid();
      }
    }

    function showColumnPicker(ds) {
      var pickBox = uploadPane.querySelector(".wb-si-colpick");
      if (!pickBox) return;
      var cols = ds.columns || [];
      var rows = ds.rows || [];
      // Detect numeric vs grouping columns
      var colMeta = cols.map(function (c) {
        var ok = 0, tot = 0;
        for (var i = 0; i < Math.min(rows.length, 150); i++) {
          var v = rows[i][c];
          if (v === null || v === undefined || String(v).trim() === "") continue;
          tot++;
          if (isNumVal(v) || matchLikertValue(v)) ok++;
        }
        return { name: c, isNum: tot >= 3 && ok / tot >= 0.65 };
      });
      var selected = [];
      if (GROUP_SLUGS[slug]) {
        var firstCat = colMeta.find(function (m) { return !m.isNum; });
        var firstNum = colMeta.find(function (m) { return m.isNum; });
        if (firstCat && firstNum) selected = [firstCat.name, firstNum.name];
      }
      if (!selected.length) {
        selected = colMeta.filter(function (m) { return m.isNum; }).slice(0, 12).map(function (m) { return m.name; });
      }
      if (!selected.length) selected = cols.slice(0, 6);

      var selSet = {};
      selected.forEach(function (c) { selSet[c] = true; });
      pickBox.style.display = "block";
      pickBox.innerHTML =
        '<div><strong>' + esc(ds.fileName || "Fichier chargé") + '</strong> (' + rows.length + ' lignes) · Choisissez les colonnes à analyser :</div>' +
        '<div class="wb-si-colchips">' +
          cols.slice(0, 30).map(function (c) {
            return '<label class="wb-si-chip"><input type="checkbox" value="' + esc(c) + '"' + (selSet[c] ? " checked" : "") + ' /><span>' + esc(c) + '</span></label>';
          }).join("") +
        '</div>' +
        '<button type="button" class="btn" data-si-apply="1" style="min-height:34px;padding:6px 12px;">Charger les colonnes et calculer</button>';

      pickBox.querySelector('[data-si-apply="1"]').addEventListener("click", function () {
        var chosen = [];
        pickBox.querySelectorAll('input[type="checkbox"]:checked').forEach(function (cb) { chosen.push(cb.value); });
        if (!chosen.length) return;
        ta.value = formatColumnsAsTsv(cols, rows, chosen, slug);
        setMode("paste");
        triggerTextareaUpdate(ta);
        scrollToResultsMobile();
      });
    }

    function handleFile(file) {
      if (!file) return;
      var pickBox = uploadPane.querySelector(".wb-si-colpick");
      if (pickBox) {
        pickBox.style.display = "block";
        pickBox.innerHTML = "<span>Lecture locale du fichier...</span>";
      }
      var ext = (file.name.split(".").pop() || "").toLowerCase();
      if (ext === "csv" || ext === "tsv" || ext === "txt") {
        file.text().then(function (txt) {
          var parsed = parseSimpleCsv(txt);
          if (parsed && parsed.rows.length) {
            parsed.fileName = file.name;
            showColumnPicker(parsed);
          } else if (pickBox) {
            pickBox.innerHTML = "<span>Aucune ligne valide n'a été trouvée dans le fichier.</span>";
          }
        });
        return;
      }
      ensureStudioIO(function (io) {
        if (!io) {
          if (pickBox) pickBox.innerHTML = "<span>Le lecteur Excel/SPSS n'a pas pu être chargé. Essayez d'enregistrer en CSV.</span>";
          return;
        }
        io.parseAnyFile(file).then(function (ds) {
          if (!ds || !ds.rows || !ds.rows.length) {
            if (pickBox) pickBox.innerHTML = "<span>Le fichier ne contient aucune ligne valide.</span>";
            return;
          }
          ds.fileName = file.name;
          showColumnPicker(ds);
        }).catch(function (err) {
          if (pickBox) pickBox.innerHTML = "<span>Erreur de lecture du fichier : " + esc(err && err.message || err) + "</span>";
        });
      });
    }

    bar.querySelectorAll(".wb-si-tab").forEach(function (b) {
      b.addEventListener("click", function () { setMode(b.dataset.mode); });
    });

    var studioBtn = bar.querySelector("[data-use-studio]");
    if (studioBtn && sessionData) {
      studioBtn.addEventListener("click", function () {
        setMode("upload");
        showColumnPicker(sessionData);
      });
    }

    var fileInp = uploadPane.querySelector('input[type="file"]');
    if (fileInp) {
      fileInp.addEventListener("change", function (e) {
        if (e.target.files && e.target.files[0]) handleFile(e.target.files[0]);
      });
    }
    uploadPane.addEventListener("dragover", function (e) { e.preventDefault(); uploadPane.classList.add("is-over"); });
    uploadPane.addEventListener("dragleave", function () { uploadPane.classList.remove("is-over"); });
    uploadPane.addEventListener("drop", function (e) {
      e.preventDefault();
      uploadPane.classList.remove("is-over");
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });

    // Live Likert Text-Rescue watcher
    function checkLikert() {
      var info = detectLikertText(ta.value, slug);
      if (!info) {
        rescueBox.style.display = "none";
        rescueBox.innerHTML = "";
        return;
      }
      rescueBox.style.display = "block";
      rescueBox.innerHTML =
        '<div class="wb-si-rescue" role="status">' +
          '<span>Nous avons trouvé des réponses en texte (p. ex. "' + esc(info.sample) + '") · échelle ' + esc(info.mapName) + '.</span>' +
          '<button type="button" data-si-likert="1">Convertir en nombres</button>' +
        '</div>';
      rescueBox.querySelector('[data-si-likert="1"]').addEventListener("click", function () {
        ta.value = convertLikertText(ta.value);
        rescueBox.style.display = "none";
        triggerTextareaUpdate(ta);
        scrollToResultsMobile();
      });
    }
    ta.addEventListener("input", checkLikert);
    checkLikert();
  }

  function enhanceChiSquareQuickGrid() {
    var ta = document.getElementById("inData");
    if (!ta || document.getElementById("wbChiQuick")) return;
    var box = document.createElement("div");
    box.id = "wbChiQuick";
    box.className = "wb-chi-quick";
    box.innerHTML =
      '<h3>Saisie rapide 2×2 (effectifs observés)</h3>' +
      '<div class="wb-chi-2x2">' +
        '<span></span><input type="text" id="wbChiC1" value="Oui" aria-label="Colonne 1" /><input type="text" id="wbChiC2" value="Non" aria-label="Colonne 2" />' +
        '<input type="text" id="wbChiR1" value="Groupe_A" aria-label="Ligne 1" /><input type="number" inputmode="numeric" id="wbChiA" value="32" min="0" aria-label="Cellule A" /><input type="number" inputmode="numeric" id="wbChiB" value="18" min="0" aria-label="Cellule B" />' +
        '<input type="text" id="wbChiR2" value="Groupe_B" aria-label="Ligne 2" /><input type="number" inputmode="numeric" id="wbChiC" value="14" min="0" aria-label="Cellule C" /><input type="number" inputmode="numeric" id="wbChiD" value="36" min="0" aria-label="Cellule D" />' +
      '</div>' +
      '<div style="margin-top:8px;display:flex;justify-content:flex-end;">' +
        '<button type="button" class="wb-si-preset-btn" id="wbChiApplyBtn">Appliquer le tableau 2×2</button>' +
      '</div>';
    ta.parentNode.insertBefore(box, ta);
    box.querySelector("#wbChiApplyBtn").addEventListener("click", function () {
      var c1 = (box.querySelector("#wbChiC1").value || "Col_1").trim().replace(/\s+/g, "_");
      var c2 = (box.querySelector("#wbChiC2").value || "Col_2").trim().replace(/\s+/g, "_");
      var r1 = (box.querySelector("#wbChiR1").value || "Fila_1").trim().replace(/\s+/g, "_");
      var r2 = (box.querySelector("#wbChiR2").value || "Fila_2").trim().replace(/\s+/g, "_");
      var a = box.querySelector("#wbChiA").value || "0";
      var b = box.querySelector("#wbChiB").value || "0";
      var c = box.querySelector("#wbChiC").value || "0";
      var d = box.querySelector("#wbChiD").value || "0";
      ta.value = "Grupo\t" + c1 + "\t" + c2 + "\n" + r1 + "\t" + a + "\t" + b + "\n" + r2 + "\t" + c + "\t" + d;
      triggerTextareaUpdate(ta);
      scrollToResultsMobile();
    });
  }

  function enhanceGPowerPresets() {
    var eff = document.getElementById("inEff");
    var cS = document.getElementById("chipS");
    var cM = document.getElementById("chipM");
    var cL = document.getElementById("chipL");
    if (!eff || !cS || !cM || !cL) return;
    var note = document.createElement("div");
    note.className = "wb-si-presets";
    note.innerHTML = '<span class="wb-si-presets-lbl">Vous ne connaissez pas la taille d’effet ? Prenez <strong>Moyenne (recommandée)</strong>, le choix courant dans un mémoire.</span>';
    if (eff.parentNode) eff.parentNode.insertBefore(note, eff);
  }

  function scrollToResultsMobile() {
    if (typeof window === "undefined" || window.innerWidth > 768) return;
    setTimeout(function () {
      var target = document.getElementById("resWrap") || document.getElementById("outWrap") || document.getElementById("resBox") || document.querySelector("main .verdict");
      if (!target) return;
      var style = global.getComputedStyle(target);
      if (style.display === "none" || target.offsetHeight < 10) return;
      var rect = target.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.65 || rect.top < 0) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 95);
  }

  function wireMobileAutoScroll() {
    var main = document.querySelector("main");
    if (!main) return;
    main.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("button") : null;
      if (!btn || !btn.closest(".btn-row")) return;
      var label = (btn.textContent || "").toLowerCase();
      if (/ejemplo|demo|calcular|analizar|generar|convertir|estimar/.test(label)) {
        scrollToResultsMobile();
      }
    });
  }

  function boot() {
    var slug = getSlug();
    var primaryTa = document.getElementById("inData") ||
      document.getElementById("hypInput") ||
      document.getElementById("normInput") ||
      document.getElementById("bScores") ||
      document.getElementById("inMatrix");

    if (slug === "chi-cuadrado-apa7") {
      enhanceChiSquareQuickGrid();
    }
    if (slug === "potencia-estadistica-gpower") {
      enhanceGPowerPresets();
    }
    if (primaryTa) {
      attachSmartTextarea(primaryTa, slug);
    }
    wireMobileAutoScroll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(typeof window !== "undefined" ? window : globalThis);
