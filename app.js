(function () {
  const toolContent = {
    merge: {
      title: "Merge documents with a calm, focused workflow.",
      description:
        "Arrange file order, review your queue, and create one final document in a few clicks.",
      label: "Merge",
      demo: "Merged export prepared. Your queue has been arranged into one polished PDF package."
    },
    compress: {
      title: "Shrink large PDFs for faster uploads and lighter sharing.",
      description:
        "Dial output intensity based on your quality target and file size constraints.",
      label: "Compress",
      demo: "Compression preview ready. Estimated size has been reduced for lightweight delivery."
    },
    convert: {
      title: "Convert office files and images into dependable PDF output.",
      description:
        "Prepare visual assets, reports, and scans for a standardized portable format.",
      label: "Convert",
      demo: "Conversion pipeline simulated. Your selected files are queued for PDF-ready output."
    },
    protect: {
      title: "Secure documents before they leave your workspace.",
      description:
        "Apply password protection and controlled sharing settings with minimal friction.",
      label: "Protect",
      demo: "Protection mode enabled. Security settings are staged for the final export."
    },
    scan: {
      title: "Turn camera captures into structured searchable pages.",
      description:
        "Use a scan-first workflow for paper forms, receipts, contracts, and portable archives.",
      label: "Scan",
      demo: "Scan workflow prepared. Captured pages are lined up for OCR-friendly export."
    },
    sign: {
      title: "Send documents out with a clean signing workflow.",
      description:
        "Prepare signature-ready files and keep contracts moving with less manual work.",
      label: "Sign",
      demo: "Signing simulation complete. Your document is staged for a signature pass."
    }
  };

  const qualityLabels = {
    1: "Light",
    2: "Balanced",
    3: "Strong"
  };

  let queuedFiles = [];

  function formatBytes(bytes) {
    if (!bytes) {
      return "0 KB";
    }

    const units = ["B", "KB", "MB", "GB"];
    const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const value = bytes / 1024 ** exponent;
    return value.toFixed(value >= 10 || exponent === 0 ? 0 : 1) + " " + units[exponent];
  }

  function updateToolState(toolKey) {
    const content = toolContent[toolKey];
    if (!content) {
      return;
    }

    $("#toolHeadline").text(content.title);
    $("#toolDescription").text(content.description);
    $("#selectedMode").text(content.label);
    $("#toolSelect").val(toolKey);
    $(".tool-card").removeClass("active");
    $('.tool-card[data-tool="' + toolKey + '"]').addClass("active");
    $("#demoMessage").text("Current tool: " + content.label + ". Add files and run the demo.");
  }

  function estimateTime() {
    const seconds = Math.max(queuedFiles.length * 18, 0);
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainder = String(seconds % 60).padStart(2, "0");
    return minutes + ":" + remainder;
  }

  function renderQueue() {
    const $list = $("#fileList");
    $list.empty();

    if (!queuedFiles.length) {
      $("#emptyState").show();
      $("#fileCount").text("0");
      $("#estimatedTime").text("00:00");
      return;
    }

    $("#emptyState").hide();

    queuedFiles.forEach(function (file, index) {
      const item = [
        '<li class="file-item">',
        '<div class="file-meta">',
        '<div class="file-icon"><i class="bi bi-file-earmark-text"></i></div>',
        '<div class="file-text">',
        "<strong>" + file.name + "</strong>",
        "<span>" + formatBytes(file.size) + " • " + (file.type || "Unknown format") + "</span>",
        "</div>",
        "</div>",
        '<button class="file-remove" type="button" data-index="' + index + '" aria-label="Remove file">',
        '<i class="bi bi-x-lg"></i>',
        "</button>",
        "</li>"
      ].join("");

      $list.append(item);
    });

    $("#fileCount").text(String(queuedFiles.length));
    $("#estimatedTime").text(estimateTime());
  }

  function addFiles(fileList) {
    const nextFiles = Array.from(fileList || []).map(function (file) {
      return {
        name: file.name,
        size: file.size,
        type: file.type
      };
    });

    queuedFiles = queuedFiles.concat(nextFiles);
    renderQueue();
  }

  function handleDemo() {
    const toolKey = $("#toolSelect").val();
    const content = toolContent[toolKey];

    if (!queuedFiles.length) {
      $("#demoMessage").text("Add at least one file before running the export simulation.");
      return;
    }

    $("#demoMessage").text(
      content.demo +
        " Queue size: " +
        queuedFiles.length +
        " file(s). Quality mode: " +
        $("#qualityValue").text() +
        "."
    );
  }

  $(function () {
    updateToolState("merge");
    renderQueue();

    $(".tool-card").on("click", function () {
      updateToolState($(this).data("tool"));
    });

    $("#toolSelect").on("change", function () {
      updateToolState($(this).val());
    });

    $("#qualityRange").on("input change", function () {
      $("#qualityValue").text(qualityLabels[$(this).val()]);
    });

    $("#browseBtn").on("click", function () {
      $("#fileInput").trigger("click");
    });

    $("#fileInput").on("change", function () {
      addFiles(this.files);
      this.value = "";
    });

    $("#dropZone")
      .on("click", function (event) {
        if ($(event.target).closest("button").length) {
          return;
        }
        $("#fileInput").trigger("click");
      })
      .on("dragenter dragover", function (event) {
        event.preventDefault();
        event.stopPropagation();
        $(this).addClass("is-over");
      })
      .on("dragleave", function (event) {
        event.preventDefault();
        event.stopPropagation();
        $(this).removeClass("is-over");
      })
      .on("drop", function (event) {
        event.preventDefault();
        event.stopPropagation();
        $(this).removeClass("is-over");
        addFiles(event.originalEvent.dataTransfer.files);
      });

    $("#fileList").on("click", ".file-remove", function () {
      const index = Number($(this).data("index"));
      queuedFiles = queuedFiles.filter(function (_, fileIndex) {
        return fileIndex !== index;
      });
      renderQueue();
    });

    $("#clearQueue").on("click", function () {
      queuedFiles = [];
      renderQueue();
      $("#demoMessage").text("Queue cleared. Add new files to continue.");
    });

    $("#runDemo").on("click", handleDemo);
  });
})();
