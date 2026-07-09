const blank = "________________________";

const fields = [
  "trackTitle",
  "albumEp",
  "releaseDate",
  "effectiveDate",
  "labelName",
  "city",
  "country",
  "genre",
  "isrc",
  "upc",
  "royalty",
  "advance",
  "producer",
  "composer",
  "lyricist",
  "email",
  "address",
];

const checklistItems = [
  { key: "trackTitle", label: "Put the song name" },
  { key: "albumEp", label: "Put the album or EP name" },
  { key: "primaryArtists", label: "Put all primary artists' names" },
  { key: "versions", label: "Put every track version" },
  { key: "releaseDate", label: "Put the release date" },
  { key: "effectiveDate", label: "Put the effective date" },
  { key: "metadata", label: "Put ISRC, UPC, and genre" },
  { key: "credits", label: "Put producer, composer, and lyricist" },
  { key: "artistInfo", label: "Put email and address" },
  { key: "deal", label: "Put royalty and advance information" },
];

const form = document.querySelector("#contractForm");
const primaryArtistList = document.querySelector("#primaryArtistList");
const featuredArtistList = document.querySelector("#featuredArtistList");
const versionList = document.querySelector("#versionList");
const addPrimaryArtistBtn = document.querySelector("#addPrimaryArtistBtn");
const addFeaturedArtistBtn = document.querySelector("#addFeaturedArtistBtn");
const addPrimaryArtistInlineBtn = document.querySelector("#addPrimaryArtistInlineBtn");
const addFeaturedArtistInlineBtn = document.querySelector("#addFeaturedArtistInlineBtn");
const addVersionBtn = document.querySelector("#addVersionBtn");
const checklist = document.querySelector("#checklist");
const preview = document.querySelector("#contractPreview");
const completionStatus = document.querySelector("#completionStatus");
const progressFill = document.querySelector("#progressFill");
const copyBtn = document.querySelector("#copyBtn");
const downloadBtn = document.querySelector("#downloadBtn");
const printBtn = document.querySelector("#printBtn");

const counters = {
  primary: 0,
  featured: 0,
  version: 0,
};

function valueOf(id) {
  const input = document.querySelector(`#${id}`);
  return input && input.value.trim() ? input.value.trim() : blank;
}

function allFilled(ids) {
  return ids.every((id) => valueOf(id) !== blank);
}

function getRepeatableValues(type) {
  return [...document.querySelectorAll(`[data-repeatable-input="${type}"]`)]
    .map((input) => input.value.trim())
    .filter(Boolean);
}

function addRepeatable({ type, list, labelBase, placeholder, value = "", required = false }) {
  counters[type] += 1;
  const id = `${type}-${counters[type]}`;

  const row = document.createElement("div");
  row.className = "artist-row";
  row.dataset.repeatableRow = type;

  const block = document.createElement("div");
  block.className = "field-block";

  const label = document.createElement("label");
  label.setAttribute("for", id);
  label.textContent = `${labelBase} ${counters[type]}`;

  const input = document.createElement("input");
  input.id = id;
  input.dataset.repeatableInput = type;
  input.type = "text";
  input.autocomplete = "off";
  input.placeholder = placeholder;
  input.value = value;

  const remove = document.createElement("button");
  remove.className = "remove-artist";
  remove.type = "button";
  remove.title = `Remove ${labelBase.toLowerCase()}`;
  remove.setAttribute("aria-label", `Remove ${labelBase.toLowerCase()}`);
  remove.textContent = "-";
  remove.addEventListener("click", () => {
    if (!required || list.querySelectorAll(".artist-row").length > 1) {
      row.remove();
      renumberRepeatable(type, list, labelBase, placeholder);
      updateApp();
    }
  });

  input.addEventListener("input", updateApp);
  block.append(label, input);
  row.append(block, remove);
  list.append(row);
  renumberRepeatable(type, list, labelBase, placeholder);
  updateApp();
}

function renumberRepeatable(type, list, labelBase, placeholder) {
  [...list.querySelectorAll(".artist-row")].forEach((row, index) => {
    const label = row.querySelector("label");
    const input = row.querySelector("input");
    const number = index + 1;
    input.id = `${type}-${number}`;
    input.placeholder = placeholder;
    label.setAttribute("for", input.id);
    label.textContent = `${labelBase} ${number}`;
  });
}

function addPrimaryArtist(value = "") {
  addRepeatable({
    type: "primary",
    list: primaryArtistList,
    labelBase: "Primary artist",
    placeholder: "Primary artist name",
    value,
    required: true,
  });
}

function addFeaturedArtist(value = "") {
  addRepeatable({
    type: "featured",
    list: featuredArtistList,
    labelBase: "Featuring artist",
    placeholder: "Featuring artist name",
    value,
  });
}

function addVersion(value = "") {
  addRepeatable({
    type: "version",
    list: versionList,
    labelBase: "Version",
    placeholder: "Original, slowed, sped up, instrumental...",
    value,
    required: true,
  });
}

function listText(values) {
  return values.length ? values.join(", ") : blank;
}

function artistSignatureBlocks(primaryArtists, featuredArtists) {
  const signers = [
    ...primaryArtists.map((name) => ({ name, role: "Primary artist" })),
    ...featuredArtists.map((name) => ({ name, role: "Featuring artist" })),
  ];

  const artistsToSign = signers.length ? signers : [{ name: blank, role: "Artist" }];

  return artistsToSign
    .map((artist, index) => `ARTIST ${index + 1} - ${artist.role.toUpperCase()}

Signature: ____________________
Name: ${artist.name}
Date: ${valueOf("effectiveDate")}`)
    .join("\n\n");
}

function contractText() {
  const primaryArtists = getRepeatableValues("primary");
  const featuredArtists = getRepeatableValues("featured");
  const versions = getRepeatableValues("version");
  const primaryArtistText = listText(primaryArtists);
  const featuredArtistText = listText(featuredArtists);
  const labelName = valueOf("labelName");

  return `${labelName}

DISTRIBUTION & RIGHTS AGREEMENT (REVISED)

Important: This is a readability-focused revision and not legal advice.

1. Recording Information

Song Title: ${valueOf("trackTitle")}
Album / EP: ${valueOf("albumEp")}
Primary Artist Name(s): ${primaryArtistText}
Featured Artists (if any): ${featuredArtistText}
Track Version(s): ${listText(versions)}
Release Date: ${valueOf("releaseDate")}
Effective Date: ${valueOf("effectiveDate")}
City: ${valueOf("city")}
Country: ${valueOf("country")}
Genre: ${valueOf("genre")}
ISRC: ${valueOf("isrc")}
UPC: ${valueOf("upc")}
Producer: ${valueOf("producer")}
Composer: ${valueOf("composer")}
Lyricist: ${valueOf("lyricist")}
Artist Email: ${valueOf("email")}
Artist Address: ${valueOf("address")}
Royalty: ${valueOf("royalty")}
Advance: ${valueOf("advance")}

2. Grant of Rights

The Artist grants the Label an exclusive worldwide right during the Term to distribute, stream, monetize, market, advertise and commercially exploit the recording described above.

3. Ownership of Masters

The Artist retains ownership of the master recording and composition unless otherwise agreed in writing.

4. Delivery Requirements

Final WAV master, metadata, artwork, and all required licenses and permissions must be delivered by the Artist.

5. Monetization & Revenue

5.1 The Label retains Net Revenue until documented release-related costs are recouped.

5.2 After achieving the stated performance threshold, the Parties may negotiate a separate revenue split agreement.

5.3 The Label shall maintain reasonable accounting records and provide information upon reasonable request.

6. Content ID & Social Monetization

The Artist authorizes registration in Content ID and similar monetization systems.

7. Artist Warranties

The Artist warrants that all submitted material is original or properly licensed and does not infringe third-party rights.

8. Indemnification

Each Party is responsible for losses caused by its own breach of this Agreement or applicable law.

9. Term

Initial term of three (3) years with automatic one-year renewals unless either Party provides 30 days' written notice before renewal.

10. Termination

The Label may suspend distribution for breach, fraud, platform violations, ownership disputes, or legal risk. Where practical, notice should be provided first.

11. Confidentiality

Commercially sensitive information shall remain confidential except where disclosure is required by law.

12. Limitation of Liability

Nothing in this Agreement limits liability where such limitation is prohibited by applicable law.

13. Governing Law

This Agreement is governed by the laws of Poland.

14. Entire Agreement

This Agreement supersedes prior understandings and may only be amended in writing.

${artistSignatureBlocks(primaryArtists, featuredArtists)}

LABEL REPRESENTATIVE

Signature: ____________________
Name: _________________________
Date: _________________________`;
}

function completionState() {
  const primaryArtists = getRepeatableValues("primary");
  const versions = getRepeatableValues("version");

  return {
    trackTitle: valueOf("trackTitle") !== blank,
    albumEp: valueOf("albumEp") !== blank,
    primaryArtists: primaryArtists.length > 0,
    versions: versions.length > 0,
    releaseDate: valueOf("releaseDate") !== blank,
    effectiveDate: valueOf("effectiveDate") !== blank,
    metadata: allFilled(["isrc", "upc", "genre"]),
    credits: allFilled(["producer", "composer", "lyricist"]),
    artistInfo: allFilled(["email", "address"]),
    deal: allFilled(["royalty", "advance"]),
  };
}

function renderChecklist(state) {
  checklist.innerHTML = "";
  checklistItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = state[item.key] ? "done" : "";

    const dot = document.createElement("span");
    dot.className = "check-dot";
    dot.textContent = state[item.key] ? "✓" : "";

    const label = document.createElement("span");
    label.textContent = item.label;

    li.append(dot, label);
    checklist.append(li);
  });
}

function updateApp() {
  const state = completionState();
  const completed = Object.values(state).filter(Boolean).length;
  const percentage = Math.round((completed / checklistItems.length) * 100);

  completionStatus.textContent = `${percentage}% complete`;
  progressFill.style.width = `${percentage}%`;
  renderChecklist(state);
  preview.textContent = contractText();
}

function downloadContract() {
  const blob = new Blob([contractText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const cleanTitle = valueOf("trackTitle").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "contract";
  link.href = url;
  link.download = `${cleanTitle}-agreement.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

fields.forEach((id) => {
  document.querySelector(`#${id}`).addEventListener("input", updateApp);
});

addPrimaryArtistBtn.addEventListener("click", () => addPrimaryArtist());
addFeaturedArtistBtn.addEventListener("click", () => addFeaturedArtist());
addPrimaryArtistInlineBtn.addEventListener("click", () => addPrimaryArtist());
addFeaturedArtistInlineBtn.addEventListener("click", () => addFeaturedArtist());
addVersionBtn.addEventListener("click", () => addVersion());
copyBtn.addEventListener("click", async () => {
  const text = contractText();
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  copyBtn.textContent = "Copied";
  window.setTimeout(() => {
    copyBtn.textContent = "Copy";
  }, 1200);
});
downloadBtn.addEventListener("click", downloadContract);
printBtn.addEventListener("click", () => window.print());

addPrimaryArtist();
addVersion("Original");
updateApp();
